#!/usr/bin/env python3
"""Validate the verification-status registry and print its query lists.

Exit 0 when every record is valid and the unrecorded count is at or below the
baseline. Never writes.
"""

from __future__ import annotations

import datetime
import json
import pathlib
import re
import sys

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("PyYAML is required: pip install pyyaml")

ROOT = pathlib.Path(__file__).resolve().parents[4]
REGISTRY = ROOT / "shared/references/verification-status/registry.yaml"
BASELINE = ROOT / "shared/references/verification-status/unknown-baseline.txt"

STATES = {
    "verified", "smoke-pending", "host-blocked", "cred-blocked",
    "data-blocked", "gui-blocked", "unknown",
}
HOSTS = {
    "linux-native", "windows-native", "macos-native", "cross-platform",
    "remote-service", "n/a",
}
RESULTS = {"never", "pass", "fail", "blocked"}
DATE_FIELDS = ("data-last-checked", "smoke-last-ran", "dogfood-last-ran")
REQUIRED = (
    "skill", "state", "host", "reachable_from_linux", "data-last-checked",
    "smoke-last-ran", "smoke-result", "dogfood-last-ran", "dogfood-result",
    "evidence",
)
DATE_RE = re.compile(r"\d{4}-\d{2}-\d{2}")


def catalog_skills(root: pathlib.Path = ROOT) -> dict[str, list[str]]:
    """Map skill name -> every toolkit unit that catalogs it."""
    out: dict[str, list[str]] = {}
    packages = sorted(root.glob("toolkits/*/package.json"))
    shared = root / "shared/package.json"
    if shared.is_file():
        packages.append(shared)
    for pkg in packages:
        try:
            data = json.loads(pkg.read_text(encoding="utf-8"))
        except ValueError:
            continue
        for entry in data.get("skills") or []:
            for name in entry.get("skills") or []:
                out.setdefault(name, []).append(pkg.parent.name)
    return out


def duplicate_names(catalog: dict[str, list[str]]) -> dict[str, list[str]]:
    """Names cataloged by more than one unit (one record per name collapses them)."""
    return {n: u for n, u in catalog.items() if len(u) > 1}


def is_date(value: object) -> bool:
    # YAML turns an unquoted 2026-12-22 into datetime.date, so accept both.
    if value is None:
        return True
    if isinstance(value, datetime.datetime):
        return False
    if isinstance(value, datetime.date):
        return True
    if not isinstance(value, str) or not DATE_RE.fullmatch(value):
        return False
    try:
        datetime.date.fromisoformat(value)
    except ValueError:
        return False
    return True


def validate(
    records: list[dict], catalog: dict[str, list[str]], baseline: int
) -> tuple[list[str], list[str]]:
    """Return (errors, unrecorded skills). Pure: no I/O."""
    errors: list[str] = []
    seen: set[str] = set()
    for i, rec in enumerate(records):
        if not isinstance(rec, dict):
            errors.append(f"record {i}: not a mapping")
            continue
        rid = rec.get("skill") or f"record {i}"
        for field in REQUIRED:
            if field not in rec:
                errors.append(f"{rid}: missing field {field}")
        if rid in seen:
            errors.append(f"{rid}: duplicate record")
        seen.add(rid)
        if rec.get("skill") and rec["skill"] not in catalog:
            errors.append(f"{rid}: not in any skills catalog")
        if rec.get("state") not in STATES:
            errors.append(f"{rid}: bad state {rec.get('state')!r}")
        if rec.get("host") not in HOSTS:
            errors.append(f"{rid}: bad host {rec.get('host')!r}")
        if not isinstance(rec.get("reachable_from_linux"), bool):
            errors.append(f"{rid}: reachable_from_linux must be true or false")
        for field in DATE_FIELDS:
            if field in rec and not is_date(rec[field]):
                errors.append(f"{rid}: {field} is not an ISO date or null: {rec[field]!r}")
        if rec.get("smoke-result") not in RESULTS:
            errors.append(f"{rid}: bad smoke-result {rec.get('smoke-result')!r}")
        if rec.get("dogfood-result") not in RESULTS:
            errors.append(f"{rid}: bad dogfood-result {rec.get('dogfood-result')!r}")
        if rec.get("smoke-last-ran") and rec.get("smoke-result") == "never":
            errors.append(f"{rid}: smoke date present but smoke-result is never")
        if rec.get("dogfood-last-ran") and rec.get("dogfood-result") == "never":
            errors.append(f"{rid}: dogfood date present but dogfood-result is never")
        if rec.get("state") == "verified" and not (
            rec.get("dogfood-last-ran") and rec.get("dogfood-result") == "pass"
        ):
            errors.append(f"{rid}: state verified requires a passing dogfood date")
    unrecorded = sorted(set(catalog) - seen)
    if len(unrecorded) > baseline:
        errors.append(
            f"unrecorded={len(unrecorded)} exceeds baseline={baseline}: {', '.join(unrecorded[:10])}"
        )
    return errors, unrecorded


def query_lists(records: list[dict]) -> dict[str, list[dict]]:
    return {
        "host-blocked": [
            r for r in records
            if r.get("state") == "host-blocked" or r.get("reachable_from_linux") is False
        ],
        "smoke-pending": [
            r for r in records
            if r.get("state") == "smoke-pending" or r.get("smoke-result") in ("never", "fail")
        ],
        "dogfood-pending": [
            r for r in records if r.get("dogfood-result") in ("never", "fail")
        ],
    }


def main() -> int:
    records = yaml.safe_load(REGISTRY.read_text(encoding="utf-8")) or []
    baseline = int(BASELINE.read_text(encoding="utf-8").strip())
    catalog = catalog_skills()
    errors, unrecorded = validate(records, catalog, baseline)
    print(
        f"catalog={len(catalog)} recorded={len(records)} "
        f"unrecorded={len(unrecorded)} baseline={baseline}"
    )
    dups = duplicate_names(catalog)
    print(f"duplicate-names: {len(dups)}")
    for name, units in sorted(dups.items()):
        print(f"  - {name}: {', '.join(units)}")
    lists = query_lists(records)
    for kind, rows in lists.items():
        print(f"{kind}: {len(rows)}")
        for row in rows:
            extra = row.get("host", "") if kind == "host-blocked" else ""
            print(f"  - {row.get('skill')} {extra}".rstrip())
    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        return 1
    print("verification-status: OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
