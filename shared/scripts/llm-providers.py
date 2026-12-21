#!/usr/bin/env python3
"""Load the non-secret LLM provider registry and the agent secret store.

Config file: ``~/.agents/llm-providers.toml`` (override: ``LLM_PROVIDERS_FILE``).
Secret file: ``[secrets].env_path`` (for example ``~/.agents/secrets.env``).

The loader fails closed and never prints secret values.

Subcommands:
  show      non-secret view of providers and ranking
  env       print only non-secret exports (provider base_urls)
  run --    load secrets + non-secret values and execute a command
  selftest  run temporary-fixture checks (exit 0 only when all pass)
"""

from __future__ import annotations

import os
import re
import shlex
import stat
import subprocess
import sys
import tempfile
import tomllib
from dataclasses import dataclass
from pathlib import Path
from typing import Any

ENV_OVERRIDE = "LLM_PROVIDERS_FILE"
DEFAULT_REL_PATH = Path(".agents") / "llm-providers.toml"
ENV_VAR_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
METRIC_KEYS = ("throughput_last_30m", "tokens_per_second", "latency_ms", "metrics")

USAGE = """Usage: llm-providers.py <command> [args]

Commands:
  show                 Show providers and ranking (no secret values).
  env                  Print non-secret exports (base_urls only).
  run -- <cmd...>      Export secrets and non-secret values, then run <cmd>.
  selftest             Run temporary fixture checks.
  -h, --help           Show this help.

Config path: $LLM_PROVIDERS_FILE or ~/.agents/llm-providers.toml
"""


class ConfigError(Exception):
    """Validation or runtime error with a user-facing message."""


@dataclass
class Provider:
    alias: str
    base_url: str | None
    api_key_env: str | None


@dataclass
class RankingEntry:
    provider: str
    model: str
    measured_at: str | None = None


@dataclass
class Config:
    path: Path
    env_path_raw: str
    env_path: Path
    providers: dict[str, Provider]
    ranking: list[RankingEntry]


def default_config_path() -> Path:
    override = os.environ.get(ENV_OVERRIDE, "").strip()
    if override:
        return Path(os.path.expanduser(override))
    return Path.home() / DEFAULT_REL_PATH


def _expand_path(raw: str) -> Path:
    return Path(os.path.expanduser(raw))


def _validate_metrics(entry: dict[str, Any], provider: str, index: int) -> str | None:
    measured_at = entry.get("measured_at")
    if measured_at is not None:
        if not isinstance(measured_at, str) or not DATE_RE.match(measured_at.strip()):
            raise ConfigError(
                f"models.ranking[{index}].measured_at must be a YYYY-MM-DD date"
            )
        measured_at = measured_at.strip()
    has_metric = any(key in entry for key in METRIC_KEYS)
    if has_metric and provider != "openrouter" and measured_at is None:
        raise ConfigError(
            f"models.ranking[{index}]: provider '{provider}' publishes no measured "
            "throughput; add measured_at with your own dated measurement "
            "(only OpenRouter exposes throughput_last_30m)"
        )
    return measured_at


def _validate_env_file(raw_env_path: str) -> Path:
    env_path = _expand_path(raw_env_path)
    if not env_path.exists():
        raise ConfigError(f"[secrets] env_path does not exist: {env_path}")
    if not env_path.is_file():
        raise ConfigError(f"[secrets] env_path is not a file: {env_path}")
    st = env_path.stat()
    if hasattr(os, "geteuid") and st.st_uid != os.geteuid():
        raise ConfigError(
            f"[secrets] env_path is not owned by the current user: {env_path}"
        )
    mode = stat.S_IMODE(st.st_mode)
    if mode != 0o600:
        raise ConfigError(
            f"[secrets] env_path must have mode 0600 (found {mode:04o}): "
            f"run chmod 600 {env_path}"
        )
    return env_path


def load_config(path: Path | str | None = None) -> Config:
    config_path = Path(path) if path is not None else default_config_path()
    config_path = _expand_path(str(config_path))
    if not config_path.is_file():
        raise ConfigError(f"config file not found: {config_path}")
    try:
        raw = config_path.read_bytes()
        doc = tomllib.loads(raw.decode("utf-8"))
    except (OSError, UnicodeDecodeError, tomllib.TOMLDecodeError) as exc:
        raise ConfigError(f"cannot parse config {config_path}: {exc}") from exc
    if not isinstance(doc, dict):
        raise ConfigError(f"config root must be a TOML table: {config_path}")

    secrets = doc.get("secrets")
    if not isinstance(secrets, dict):
        raise ConfigError("[secrets] table is required (with env_path)")
    env_path_raw = secrets.get("env_path")
    if not isinstance(env_path_raw, str) or not env_path_raw.strip():
        raise ConfigError("[secrets].env_path is required (fail-closed)")
    env_path_raw = env_path_raw.strip()
    env_path = _validate_env_file(env_path_raw)

    models = doc.get("models", {})
    if not isinstance(models, dict):
        raise ConfigError("[models] must be a TOML table")

    providers_raw = models.get("providers", {})
    if not isinstance(providers_raw, dict):
        raise ConfigError("[models.providers] must be a TOML table")
    providers: dict[str, Provider] = {}
    for alias, table in providers_raw.items():
        if not isinstance(alias, str) or not alias.strip():
            raise ConfigError("provider alias must be a non-empty string")
        if not isinstance(table, dict):
            raise ConfigError(f"provider '{alias}' must be a TOML table")
        if "api_key" in table:
            raise ConfigError(
                f"provider '{alias}': literal 'api_key' is forbidden; "
                "declare 'api_key_env' with the environment variable name"
            )
        needs_credential = bool(
            table.get("credential")
            or table.get("requires_credential")
            or table.get("requires_api_key")
            or table.get("auth") == "api_key"
        )
        api_key_env = table.get("api_key_env")
        if api_key_env is not None:
            if not isinstance(api_key_env, str) or not api_key_env.strip():
                raise ConfigError(
                    f"provider '{alias}': api_key_env must be a non-empty env name"
                )
            api_key_env = api_key_env.strip()
            if not ENV_VAR_RE.match(api_key_env):
                raise ConfigError(
                    f"provider '{alias}': api_key_env must be an environment "
                    f"variable name, not a value: {api_key_env!r}"
                )
        elif needs_credential:
            raise ConfigError(
                f"provider '{alias}' declares a credential but has no api_key_env"
            )
        base_url = table.get("base_url")
        if base_url is not None:
            if not isinstance(base_url, str) or not base_url.strip():
                raise ConfigError(f"provider '{alias}': base_url must be a string")
            base_url = base_url.strip()
            if not (base_url.startswith("http://") or base_url.startswith("https://")):
                raise ConfigError(
                    f"provider '{alias}': base_url must start with http:// or https://"
                )
        providers[alias] = Provider(
            alias=alias, base_url=base_url, api_key_env=api_key_env
        )

    ranking_raw = models.get("ranking", [])
    if not isinstance(ranking_raw, list):
        raise ConfigError(
            "[models].ranking must be an array of tables [[models.ranking]] "
            "with provider and model"
        )
    ranking: list[RankingEntry] = []
    for idx, entry in enumerate(ranking_raw):
        if not isinstance(entry, dict):
            raise ConfigError(
                f"models.ranking[{idx}] must be a table [[models.ranking]] "
                "with provider and model (not a string)"
            )
        provider = entry.get("provider")
        model = entry.get("model")
        if not isinstance(provider, str) or not provider.strip():
            raise ConfigError(f"models.ranking[{idx}].provider is required")
        if not isinstance(model, str) or not model.strip():
            raise ConfigError(f"models.ranking[{idx}].model is required")
        provider = provider.strip()
        model = model.strip()
        if provider not in providers:
            raise ConfigError(
                f"models.ranking[{idx}] references unknown provider '{provider}' "
                "(not declared in [models.providers.*])"
            )
        measured_at = _validate_metrics(entry, provider, idx)
        ranking.append(
            RankingEntry(provider=provider, model=model, measured_at=measured_at)
        )

    return Config(
        path=config_path,
        env_path_raw=env_path_raw,
        env_path=env_path,
        providers=providers,
        ranking=ranking,
    )


def _unquote(value: str) -> str:
    if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
        if value[0] == '"':
            try:
                parts = shlex.split(value)
                if len(parts) == 1:
                    return parts[0]
            except ValueError:
                pass
        return value[1:-1]
    return value


def parse_secrets_env(path: Path) -> dict[str, str]:
    """Parse KEY=value / export KEY=value lines without executing shell."""
    try:
        content = path.read_text(encoding="utf-8")
    except OSError as exc:
        raise ConfigError(f"cannot read secret env file {path}: {exc}") from exc
    out: dict[str, str] = {}
    for lineno, raw_line in enumerate(content.splitlines(), 1):
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line.removeprefix("export ").lstrip()
        if "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        if not ENV_VAR_RE.match(key):
            raise ConfigError(f"{path}:{lineno}: invalid variable name")
        out[key] = _unquote(value.strip())
    return out


def base_url_env_name(alias: str) -> str:
    stem = re.sub(r"[^A-Za-z0-9]+", "_", alias).strip("_").upper()
    return f"{stem}_BASE_URL"


def non_secret_env(config: Config) -> dict[str, str]:
    env: dict[str, str] = {}
    for provider in config.providers.values():
        if provider.base_url:
            env[base_url_env_name(provider.alias)] = provider.base_url
    return env


def render_show(config: Config) -> str:
    lines = [
        f"config: {config.path}",
        f"secrets env_path: {config.env_path_raw} -> {config.env_path}",
        "providers:",
    ]
    if not config.providers:
        lines.append("  (none)")
    for provider in config.providers.values():
        parts = [f"alias={provider.alias}"]
        if provider.base_url:
            parts.append(f"base_url={provider.base_url}")
        if provider.api_key_env:
            parts.append(f"api_key_env={provider.api_key_env}")
        else:
            parts.append("api_key_env=(none)")
        lines.append("  " + " ".join(parts))
    lines.append("ranking:")
    if not config.ranking:
        lines.append("  (empty)")
    for idx, entry in enumerate(config.ranking, 1):
        suffix = f" measured_at={entry.measured_at}" if entry.measured_at else ""
        lines.append(f"  {idx}. provider={entry.provider} model={entry.model}{suffix}")
    return "\n".join(lines)


def render_env(config: Config) -> str:
    lines = []
    for name, value in non_secret_env(config).items():
        lines.append(f"export {name}={shlex.quote(value)}")
    return "\n".join(lines)


def cmd_show(config: Config) -> None:
    print(render_show(config))


def cmd_env(config: Config) -> None:
    out = render_env(config)
    if out:
        print(out)


def cmd_run(config: Config, argv: list[str]) -> int:
    secrets = parse_secrets_env(config.env_path)
    env = os.environ.copy()
    env.update(non_secret_env(config))
    env.update(secrets)
    try:
        proc = subprocess.run(argv, env=env)
    except FileNotFoundError as exc:
        raise ConfigError(f"command not found: {argv[0]}") from exc
    return proc.returncode


def _fixture_valid(env_path: Path) -> str:
    quoted = str(env_path).replace("\\", "\\\\").replace('"', '\\"')
    return f"""[secrets]
env_path = "{quoted}"

[models]

[[models.ranking]]
provider = "openrouter"
model = "test/model-a"

[[models.ranking]]
provider = "nim"
model = "test/model-a"

[models.providers.openrouter]
base_url = "https://openrouter.example/v1"
api_key_env = "OPENROUTER_API_KEY"

[models.providers.nim]
base_url = "https://nim.example/v1"
api_key_env = "NVIDIA_API_KEY"
"""


def _expect_error(fn, needle: str) -> None:
    try:
        fn()
    except ConfigError as exc:
        if needle not in str(exc):
            raise AssertionError(f"error missing {needle!r}: {exc}") from exc
        return
    raise AssertionError(f"expected ConfigError containing {needle!r}")


def run_selftest() -> int:
    results: list[tuple[str, bool, str]] = []
    with tempfile.TemporaryDirectory(prefix="llm-providers-selftest-") as tmp:
        root = Path(tmp)
        env_path = root / "secrets.env"
        env_path.write_text(
            "export OPENROUTER_API_KEY=selftest-secret\n", encoding="utf-8"
        )
        os.chmod(env_path, 0o600)

        def write_cfg(name: str, text: str) -> Path:
            cfg = root / f"{name}.toml"
            cfg.write_text(text, encoding="utf-8")
            return cfg

        valid_cfg = write_cfg("valid", _fixture_valid(env_path))
        try:
            cfg = load_config(valid_cfg)
            assert len(cfg.providers) == 2
            assert len(cfg.ranking) == 2
            assert cfg.env_path == env_path
            env_values = non_secret_env(cfg)
            assert "OPENROUTER_API_KEY" not in env_values
            assert "selftest-secret" not in render_show(cfg)
            assert "selftest-secret" not in render_env(cfg)
            results.append(("valid config", True, "providers + ranking loaded"))
        except Exception as exc:  # noqa: BLE001 - selftest reports all failures
            results.append(("valid config", False, str(exc)))

        missing_cfg = write_cfg(
            "missing-env-path",
            '[secrets]\n\n[models]\n\n[models.providers.a]\nbase_url = "https://a.example/v1"\n',
        )
        try:
            _expect_error(lambda: load_config(missing_cfg), "env_path")
            results.append(("missing env_path", True, "fail-closed error"))
        except Exception as exc:  # noqa: BLE001
            results.append(("missing env_path", False, str(exc)))

        bad_mode_env = root / "bad-mode.env"
        bad_mode_env.write_text(
            "export OPENROUTER_API_KEY=selftest-secret\n", encoding="utf-8"
        )
        os.chmod(bad_mode_env, 0o644)
        bad_mode_cfg = write_cfg("bad-mode", _fixture_valid(bad_mode_env))
        try:
            _expect_error(lambda: load_config(bad_mode_cfg), "0600")
            results.append(("bad permissions", True, "mode 0600 enforced"))
        except Exception as exc:  # noqa: BLE001
            results.append(("bad permissions", False, str(exc)))

        unknown_provider_cfg = write_cfg(
            "unknown-provider",
            _fixture_valid(env_path).replace(
                'provider = "nim"', 'provider = "not-declared"'
            ),
        )
        try:
            _expect_error(lambda: load_config(unknown_provider_cfg), "unknown provider")
            results.append(("unknown ranking provider", True, "fail-closed error"))
        except Exception as exc:  # noqa: BLE001
            results.append(("unknown ranking provider", False, str(exc)))

    failed = 0
    for name, ok, detail in results:
        print(f"selftest: {name}: {'PASS' if ok else 'FAIL'} ({detail})")
        if not ok:
            failed += 1
    print(f"selftest: {len(results) - failed}/{len(results)} passed")
    return 0 if failed == 0 else 1


def main(argv: list[str] | None = None) -> int:
    args = list(sys.argv[1:] if argv is None else argv)
    if not args or args[0] in ("-h", "--help"):
        print(USAGE, end="")
        return 0
    command = args[0]
    try:
        if command == "selftest":
            return run_selftest()
        if command == "show":
            if len(args) != 1:
                raise ConfigError("show takes no arguments")
            cmd_show(load_config())
            return 0
        if command == "env":
            if len(args) != 1:
                raise ConfigError("env takes no arguments")
            cmd_env(load_config())
            return 0
        if command == "run":
            rest = args[1:]
            if not rest or rest[0] != "--":
                raise ConfigError("run requires -- <cmd...>")
            cmd_args = rest[1:]
            if not cmd_args:
                raise ConfigError("run requires a command after --")
            return cmd_run(load_config(), cmd_args)
        raise ConfigError(f"unknown subcommand: {command}")
    except ConfigError as exc:
        print(f"llm-providers: error: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
