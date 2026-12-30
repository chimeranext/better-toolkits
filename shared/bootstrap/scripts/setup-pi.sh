#!/usr/bin/env bash
# setup-pi.sh — derive Pi auth/settings/models from local SSOT (deterministic, no secret output).
#
# Sources (SSOT):
#   - ~/.agents/llm-providers.toml  (non-secret: provider/model/api_key_env/base_url)
#   - ~/.agents/secrets.env         (secret values, mode 0600; NEVER printed)
#
# Writes (Pi agent dir, default ~/.pi/agent):
#   - auth.json     API key credential for every SSOT provider with a resolvable key
#   - settings.json defaultProvider/defaultModel derived from llm-providers.toml;
#                   enabledModels is removed so model cycling spans all providers
#   - models.json   custom provider baseUrl/api and ranking model ids (no secrets)
#
# Model identity is 3 values: inference provider + model creator/namespace + model id.
# The script fails closed: missing config/secret/key => exit non-zero, no partial auth.json.
# It never prints secret values.
#
# Usage:
#   setup-pi.sh [--dry-run] [--check] [--provider <name>] [--model <id>]
#               [--config <llm-providers.toml>] [--agent-dir <dir>]
#
# Refs:
#   - https://docs.earendil.com/pi/latest/providers  (auth.json API key format)
#   - https://docs.earendil.com/pi/latest/configuration (agent dir, auth.json)
#   - https://docs.earendil.com/pi/latest/settings (enabledModels default)
#   - shared/bootstrap/references/toolkits-initial-setup/adapters/setup-pi.md

set -euo pipefail

DRY_RUN=0
CHECK=0
PROVIDER=""
MODEL=""
CONFIG="${LLM_PROVIDERS_FILE:-$HOME/.agents/llm-providers.toml}"
AGENT_DIR="${PI_CODING_AGENT_DIR:-$HOME/.pi/agent}"

usage() {
  cat <<'USAGE'
Usage: setup-pi.sh [--dry-run] [--check] [--provider <name>] [--model <id>]
                   [--config <path>] [--agent-dir <dir>]

Options:
  --dry-run            Show plan (no secret values), write nothing
  --check              Exit 0 if auth.json/settings.json/models.json match derived SSOT, else 1
  --provider <name>    Provider name from llm-providers.toml ranking (default: first usable)
  --model <id>         Model id from ranking (default: first match for provider)
  --config <path>      llm-providers.toml path (default: $LLM_PROVIDERS_FILE or ~/.agents/llm-providers.toml)
  --agent-dir <dir>    Pi agent dir (default: $PI_CODING_AGENT_DIR or ~/.pi/agent)
  -h, --help           Show this help
USAGE
}

while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) DRY_RUN=1; shift ;;
    --check) CHECK=1; shift ;;
    --provider) PROVIDER="${2:-}"; shift 2 ;;
    --model) MODEL="${2:-}"; shift 2 ;;
    --config) CONFIG="${2:-}"; shift 2 ;;
    --agent-dir) AGENT_DIR="${2:-}"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "setup-pi: unknown argument: $1" >&2; usage >&2; exit 2 ;;
  esac
done

python3 - "$CONFIG" "$AGENT_DIR" "$PROVIDER" "$MODEL" "$DRY_RUN" "$CHECK" <<'PY'
from __future__ import annotations
import json, os, re, stat, sys, tomllib
from pathlib import Path

config_path = Path(os.path.expanduser(sys.argv[1]))
agent_dir = Path(os.path.expanduser(sys.argv[2]))
want_provider = sys.argv[3] or None
want_model = sys.argv[4] or None
dry_run = sys.argv[5] == "1"
check = sys.argv[6] == "1"

ENV_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")
MACRO_KEY_RE = re.compile(r"^[A-Za-z0-9_%.-]+$")
MACRO_REF_RE = re.compile(r"%([A-Za-z_][A-Za-z0-9_]*)%")

def die(msg: str, code: int = 2) -> None:
    print(f"setup-pi: error: {msg}", file=sys.stderr)
    raise SystemExit(code)

def resolve_macros(value: str, ctx: dict[str, str]) -> str:
    # Resolve %NAME% placeholders using file-defined values, then OS env.
    def repl(m: re.Match[str]) -> str:
        name = m.group(1)
        if name in ctx:
            return ctx[name]
        return os.environ.get(name, m.group(0))
    return MACRO_REF_RE.sub(repl, value)

def load_dotenv(path: Path) -> dict[str, str]:
    if not path.exists():
        die(f"secrets file not found: {path}")
    if not path.is_file():
        die(f"secrets path is not a file: {path}")
    st = path.stat()
    if hasattr(os, "geteuid") and st.st_uid != os.geteuid():
        die(f"secrets file not owned by current user: {path}")
    mode = stat.S_IMODE(st.st_mode)
    if mode != 0o600:
        die(f"secrets file must have mode 0600 (found {mode:04o}): {path}")
    data: dict[str, str] = {}
    for i, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[7:].strip()
        if "=" not in line:
            die(f"invalid line {i} in secrets file: expected KEY=VALUE")
        k, v = line.split("=", 1)
        k = k.strip()
        if not (ENV_RE.match(k) or MACRO_KEY_RE.match(k)):
            die(f"invalid env var name at line {i} in secrets file")
        v = v.strip()
        if len(v) >= 2 and v[0] == v[-1] and v[0] in ('"', "'"):
            v = v[1:-1]
        # Resolve %NAME% in values; keys may be literal macro keys.
        v = resolve_macros(v, data)
        data[k] = v
        # Also store a resolved-key alias when key contains macros.
        rk = resolve_macros(k, data)
        if rk != k and ENV_RE.match(rk):
            data.setdefault(rk, v)
    return data

if not config_path.exists():
    die(f"llm-providers config not found: {config_path}")
with config_path.open("rb") as f:
    cfg = tomllib.load(f)

secrets_raw = cfg.get("secrets", {}).get("env_path")
if not secrets_raw:
    die("[secrets].env_path missing in llm-providers.toml")
secrets_path = Path(os.path.expanduser(secrets_raw))
env = load_dotenv(secrets_path)

models = cfg.get("models", {})
ranking = models.get("ranking", [])
providers = models.get("providers", {})
if not ranking:
    die("models.ranking is empty in llm-providers.toml")

selected = None
def lookup_secret(name: str) -> str | None:
    if name in env:
        return env[name]
    # Support literal macro-key secrets like %HOSTNAME%_LLM_... by resolving
    # placeholders against file-defined values and process env.
    target = name
    for k, v in env.items():
        if not MACRO_REF_RE.search(k):
            continue
        rk = resolve_macros(k, env)
        if rk == target:
            return v
    # Convention used by ~/.agents/secrets.env: %HOSTNAME%_LLM_<ENV_NAME>
    for pattern in (f"%HOSTNAME%_LLM_{name}", f"%HOSTNAME%_{name}"):
        if pattern in env:
            return env[pattern]
        rk = resolve_macros(pattern, env)
        if rk in env:
            return env[rk]
    return None

for entry in ranking:
    provider = entry.get("provider")
    model = entry.get("model")
    if not provider or not model:
        continue
    if want_provider and provider != want_provider:
        continue
    if want_model and model != want_model:
        continue
    p = providers.get(provider, {})
    api_key_env = p.get("api_key_env")
    candidates = []
    if api_key_env:
        candidates.append(api_key_env)
    for extra in p.get("api_key_env_fallbacks", []) or []:
        if isinstance(extra, str) and extra:
            candidates.append(extra)
    if not candidates:
        continue
    key = None
    used_env = None
    for name in candidates:
        if not ENV_RE.match(name):
            continue
        val = lookup_secret(name)
        if val:
            key = val
            used_env = name
            break
    if not key:
        continue
    selected = (provider, model, used_env, key)
    break

if selected is None:
    if want_provider or want_model:
        die(f"no ranking entry with resolvable api_key_env matches provider={want_provider!r} model={want_model!r}")
    die("no ranking entry has a resolvable api_key_env value in secrets.env")

provider, model, api_key_env, key = selected
auth_path = agent_dir / "auth.json"
settings_path = agent_dir / "settings.json"

# Merge: preserve other providers in auth.json, set selected provider.
auth = {}
if auth_path.exists():
    try:
        auth = json.loads(auth_path.read_text(encoding="utf-8"))
    except Exception as exc:
        die(f"existing auth.json is not valid JSON: {auth_path} ({exc})")
    if not isinstance(auth, dict):
        die(f"existing auth.json must be a JSON object: {auth_path}")

# Add ALL resolvable providers from SSOT so Ctrl+P/model picker can cycle across
# providers (not only the default provider). This keeps the 3-value identity:
# inference provider + model creator/namespace + model id.
resolvable = {}
for pname, pcfg in providers.items():
    if not isinstance(pcfg, dict):
        continue
    candidates = []
    ak = pcfg.get("api_key_env")
    if isinstance(ak, str) and ak:
        candidates.append(ak)
    for extra in pcfg.get("api_key_env_fallbacks", []) or []:
        if isinstance(extra, str) and extra:
            candidates.append(extra)
    val = None
    used = None
    for name in candidates:
        if not ENV_RE.match(name):
            continue
        v = lookup_secret(name)
        if v:
            val = v
            used = name
            break
    if val:
        auth[pname] = {"type": "api_key", "key": val}
        resolvable[pname] = used

# Ensure selected provider is present (should already be).
auth[provider] = {"type": "api_key", "key": key}
resolvable.setdefault(provider, api_key_env)

# Build models.json for custom (non-builtin) providers with a baseUrl and at
# least one SSOT ranking model. Pi does not auto-discover models for custom
# providers; no secrets are written here (api keys live in auth.json).
models_path = agent_dir / "models.json"
custom_providers = {}
for pname, pcfg in providers.items():
    if not isinstance(pcfg, dict):
        continue
    if pname not in resolvable:
        continue
    if pcfg.get("kind") == "builtin" and not pcfg.get("base_url"):
        continue
    base_url = pcfg.get("base_url")
    if not base_url:
        # nvidia and other built-in providers are known to Pi; do not force custom entries.
        continue
    ranked_ids = []
    for r in ranking:
        if r.get("provider") != pname:
            continue
        mid = r.get("model")
        if isinstance(mid, str) and mid and mid not in ranked_ids:
            ranked_ids.append(mid)
    if not ranked_ids:
        continue
    custom_providers[pname] = {
        "baseUrl": base_url,
        "api": pcfg.get("api") or "openai-completions",
        "models": [{"id": mid, "name": mid} for mid in ranked_ids],
    }

expected_models = {}
if custom_providers:
    expected_models = {
        "$schema": "https://pi.dev/schemas/models.schema.json",
        "providers": custom_providers,
    }

settings = {}
if settings_path.exists():
    try:
        settings = json.loads(settings_path.read_text(encoding="utf-8"))
    except Exception as exc:
        die(f"existing settings.json is not valid JSON: {settings_path} ({exc})")
    if not isinstance(settings, dict):
        die(f"existing settings.json must be a JSON object: {settings_path}")
settings["defaultProvider"] = provider
settings["defaultModel"] = model
# enabledModels controls startup selection + Ctrl+P cycling (Pi settings.md).
# Default (unset) = all available models across all authenticated providers.
# We intentionally DO NOT restrict it: the user expects Ctrl+P to cycle across
# providers (inference provider is a 3rd dimension: provider + creator/model + id).
# Keep defaultProvider/defaultModel as the SSOT-selected default.
settings.pop("enabledModels", None)

plan = {
    "config": str(config_path),
    "secrets": str(secrets_path),
    "agent_dir": str(agent_dir),
    "provider": provider,
    "model": model,
    "api_key_env": api_key_env,
    "auth_path": str(auth_path),
    "settings_path": str(settings_path),
    "models_path": str(models_path),
    "resolvable_providers": ",".join(sorted(resolvable)),
    "custom_models_providers": ",".join(sorted(custom_providers)),
}
print("setup-pi: plan (no secret values):")
for k, v in plan.items():
    print(f"  {k}: {v}")

def read_json(path: Path, label: str) -> dict:
    if not path.exists():
        print(f"setup-pi: check: missing {label}")
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        print(f"setup-pi: check: {label} is not valid JSON")
        return {}
    if not isinstance(data, dict):
        print(f"setup-pi: check: {label} must be a JSON object")
        return {}
    return data

if check:
    ok = True
    cur_auth = read_json(auth_path, "auth.json")
    if cur_auth:
        for pname in sorted(auth):
            entry = cur_auth.get(pname)
            if not isinstance(entry, dict) or entry.get("type") != "api_key" or entry.get("key") != auth[pname]["key"]:
                # Never print the key, only the provider name.
                print(f"setup-pi: check: auth.json api_key drift for provider '{pname}'")
                ok = False
        st = auth_path.stat()
        if st.st_uid != os.geteuid() or stat.S_IMODE(st.st_mode) != 0o600:
            print("setup-pi: check: auth.json must be owned by current user with mode 0600")
            ok = False
    else:
        ok = False

    cur_s = read_json(settings_path, "settings.json")
    if cur_s:
        if cur_s.get("defaultProvider") != provider or cur_s.get("defaultModel") != model:
            print("setup-pi: check: settings.json defaultProvider/defaultModel drift")
            ok = False
        if "enabledModels" in cur_s:
            print("setup-pi: check: settings.json enabledModels restricts provider cycling")
            ok = False
    else:
        ok = False

    if expected_models:
        cur_m = read_json(models_path, "models.json")
        if cur_m:
            if cur_m.get("providers") != custom_providers:
                print("setup-pi: check: models.json custom provider drift")
                ok = False
        else:
            ok = False

    if ok:
        print("setup-pi: check: OK")
        raise SystemExit(0)
    print("setup-pi: check: DRIFT")
    raise SystemExit(1)

if dry_run:
    print("setup-pi: dry-run, no files written")
    raise SystemExit(0)

agent_dir.mkdir(parents=True, exist_ok=True)
auth_path.write_text(json.dumps(auth, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
os.chmod(auth_path, 0o600)
settings_path.write_text(json.dumps(settings, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
if expected_models:
    models_path.write_text(json.dumps(expected_models, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

mode = stat.S_IMODE(auth_path.stat().st_mode)
if mode != 0o600:
    die(f"auth.json mode is {mode:04o} after write (expected 0600)")
print("setup-pi: wrote auth.json (0600) and settings.json" + (" and models.json" if expected_models else ""))
print("setup-pi: verification: auth.json mode 0600 OK; secrets not printed")
PY
