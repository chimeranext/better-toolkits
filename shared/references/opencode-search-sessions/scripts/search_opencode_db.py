#!/usr/bin/env python3
"""Read-only search of the local OpenCode session database.

Subcommands:
  sessions [--since YYYY-MM-DD] [--term T]   list sessions (date, id, title, dir)
  search TERM [--session ID]                 group matches by session with context
  extract SESSION TERM...                    matching rows of one session
  tables                                     print the discovered schema

The database is opened with `mode=ro`; this program never writes to it.
Token-like strings are redacted by default (--no-redact disables).
"""

from __future__ import annotations

import argparse
import datetime
import os
import pathlib
import re
import sqlite3
import sys

DEFAULT_DB = pathlib.Path.home() / ".local" / "share" / "opencode" / "opencode.db"
SEARCH_TABLES = ("session_message", "session_part")

# Token-like strings that must not reach the terminal by default. The DB
# stores tool outputs verbatim, which can include credentials.
SECRET_PATTERNS = [
    re.compile(r"\b(?:ntn|ntn-|secret)_[A-Za-z0-9]{8,}"),
    re.compile(r"\bgh[pousr]_[A-Za-z0-9]{20,}"),
    re.compile(r"\bsk-[A-Za-z0-9_-]{16,}"),
    re.compile(r"\bnvapi-[A-Za-z0-9_-]{16,}"),
    re.compile(r"\bxox[abprs]-[A-Za-z0-9-]{10,}"),
    re.compile(r"\bAIza[0-9A-Za-z_-]{20,}"),
    re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}"),
    re.compile(r"(?i)(bearer\s+)[A-Za-z0-9._-]{12,}"),
]


def redact(text: str, enabled: bool = True) -> str:
    if not enabled:
        return text
    out = text
    for pat in SECRET_PATTERNS:
        def repl(m: re.Match, p=pat) -> str:
            if p.groups >= 2:
                return m.group(1) + "<redacted>"
            return m.group(0)[:4] + "<redacted>"
        out = pat.sub(repl, out)
    return out


def connect(path: pathlib.Path) -> sqlite3.Connection:
    if not path.is_file():
        sys.exit(f"database not found: {path}")
    con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    con.row_factory = sqlite3.Row
    return con


def has_table(con: sqlite3.Connection, name: str) -> bool:
    row = con.execute(
        "select 1 from sqlite_master where type='table' and name=?", (name,)
    ).fetchone()
    return row is not None


def columns(con: sqlite3.Connection, table: str) -> list[str]:
    return [r[1] for r in con.execute(f'pragma table_info("{table}")')]


def fmt_ts(ms: int | str | None) -> str:
    try:
        return datetime.datetime.fromtimestamp(int(ms or 0) / 1000).strftime("%Y-%m-%d %H:%M")
    except (TypeError, ValueError, OSError):
        return "????-??-?? ??:??"


def parse_since(value: str) -> int:
    try:
        d = datetime.datetime.strptime(value, "%Y-%m-%d")
    except ValueError:
        sys.exit(f"--since expects YYYY-MM-DD, got: {value}")
    return int(d.timestamp() * 1000)


def session_index(con: sqlite3.Connection) -> dict[str, sqlite3.Row]:
    if not has_table(con, "session_v2"):
        return {}
    return {r["id"]: r for r in con.execute("select id,title,directory,time_created from session_v2")}


def cmd_tables(con: sqlite3.Connection, _: argparse.Namespace) -> int:
    for (name,) in con.execute(
        "select name from sqlite_master where type='table' order by name"
    ):
        print(f"{name}: {', '.join(columns(con, name))}")
    return 0


def cmd_sessions(con: sqlite3.Connection, ns: argparse.Namespace) -> int:
    if not has_table(con, "session_v2"):
        print("missing table session_v2", file=sys.stderr)
        return 1
    since = parse_since(ns.since) if ns.since else None
    term = ns.term.lower() if ns.term else None
    n = 0
    for sid, title, directory, created in con.execute(
        "select id,title,directory,time_created from session_v2 "
        "order by cast(time_created as integer) desc"
    ):
        if since is not None and int(created or 0) < since:
            continue
        if term and term not in (title or "").lower():
            continue
        print(f"{fmt_ts(created)}  {sid}  {title or '(untitled)'}  [{directory}]")
        n += 1
    if not n:
        print("no sessions matched", file=sys.stderr)
    return 0


def contexts(text: str, term: str, window: int, limit: int) -> list[str]:
    low = text.lower()
    needle = term.lower()
    out: list[str] = []
    start = 0
    while len(out) < limit:
        i = low.find(needle, start)
        if i < 0:
            break
        snippet = text[max(0, i - window): i + window]
        out.append(snippet.replace("\n", " "))
        start = i + len(needle)
    return out


def iter_matches(
    con: sqlite3.Connection, term: str, session: str | None, limit: int, window: int,
    do_redact: bool,
):
    """Yield (table, session_id, rowid, meta, snippets) for every matching row."""
    for table in SEARCH_TABLES:
        if not has_table(con, table):
            print(f"(missing table {table}; skipped)", file=sys.stderr)
            continue
        cols = columns(con, table)
        if "session_id" not in cols or "data" not in cols:
            continue
        order = "seq" if "seq" in cols else ("ordinal" if "ordinal" in cols else "rowid")
        meta_col = "type" if "type" in cols else "rowid"
        q = (
            # B608: only schema-derived identifiers are interpolated; the user
            # term goes through the `?` parameter below.
            f'select rowid as rid, session_id, {meta_col} as meta, data from "{table}" '  # nosec B608
            f"where data like ?"
        )
        params: list[str] = [f"%{term}%"]
        if session:
            q += " and session_id = ?"
            params.append(session)
        q += f' order by "{order}"'
        for row in con.execute(q, params):
            data = row["data"] or ""
            snippets = contexts(data, term, window, limit)
            if not snippets:
                continue
            yield (
                table,
                row["session_id"],
                row["rid"],
                row["meta"],
                [redact(s, do_redact) for s in snippets],
            )


def print_matches(con: sqlite3.Connection, ns: argparse.Namespace, term: str, session: str | None) -> int:
    index = session_index(con)
    grouped: dict[str, list] = {}
    for match in iter_matches(con, term, session, ns.limit, ns.window, not ns.no_redact):
        grouped.setdefault(match[1], []).append(match)
    if not grouped:
        print(f"no matches for {term!r}", file=sys.stderr)
        return 1
    for sid, matches in grouped.items():
        s = index.get(sid)
        title = (s["title"] if s else None) or "(unknown session)"
        created = s["time_created"] if s else 0
        print(f"\n## {fmt_ts(created)}  {sid}  {title}  ({len(matches)} rows)")
        for table, _sid, rid, meta, snippets in matches:
            print(f"--- {table} rowid={rid} type={meta}")
            for sn in snippets:
                print(f"    {sn}")
    return 0


def cmd_search(con: sqlite3.Connection, ns: argparse.Namespace) -> int:
    return print_matches(con, ns, ns.term, ns.session)


def cmd_extract(con: sqlite3.Connection, ns: argparse.Namespace) -> int:
    rc = 0
    for term in ns.terms:
        rc |= print_matches(con, ns, term, ns.session)
    return rc


def build_parser() -> argparse.ArgumentParser:
    doc_line = (__doc__ or "").strip().splitlines()
    p = argparse.ArgumentParser(description=doc_line[0] if doc_line else None)
    p.add_argument("--db", default=os.environ.get("OPENCODE_DB", str(DEFAULT_DB)))
    p.add_argument("--no-redact", action="store_true", help="print token-like strings verbatim")
    sub = p.add_subparsers(dest="cmd", required=True)

    s = sub.add_parser("sessions", help="list sessions by date")
    s.add_argument("--since", help="only sessions created on/after YYYY-MM-DD")
    s.add_argument("--term", help="only titles containing this term")
    s.set_defaults(func=cmd_sessions)

    q = sub.add_parser("search", help="group matches by session with context")
    q.add_argument("term")
    q.add_argument("--session", help="restrict to one session id")
    q.add_argument("--limit", type=int, default=3, help="context snippets per row")
    q.add_argument("--window", type=int, default=300, help="chars around each match")
    q.set_defaults(func=cmd_search)

    e = sub.add_parser("extract", help="matching rows of one session")
    e.add_argument("session")
    e.add_argument("terms", nargs="+")
    e.add_argument("--limit", type=int, default=5)
    e.add_argument("--window", type=int, default=800)
    e.set_defaults(func=cmd_extract)

    t = sub.add_parser("tables", help="print the discovered schema")
    t.set_defaults(func=cmd_tables)
    return p


def main(argv: list[str] | None = None) -> int:
    ns = build_parser().parse_args(argv)
    con = connect(pathlib.Path(ns.db))
    try:
        return ns.func(con, ns)
    finally:
        con.close()


if __name__ == "__main__":
    sys.exit(main())
