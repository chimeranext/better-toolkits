#!/usr/bin/env python3
"""Unit tests for search_opencode_db.py on a fixture database.

Run: python3 shared/references/opencode-search-sessions/scripts/test_search_opencode_db.py
"""

import argparse
import contextlib
import hashlib
import importlib.util
import io
import sqlite3
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name("search_opencode_db.py")
spec = importlib.util.spec_from_file_location("search_opencode_db", SCRIPT)
assert spec is not None and spec.loader is not None
sq = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = sq
spec.loader.exec_module(sq)

# Built at runtime so secret scanners do not flag this fake fixture.
TOKEN = "ntn_" + "".join(["abc123", "def456", "ghi789", "jkl"])


def make_db(path: Path) -> None:
    con = sqlite3.connect(path)
    con.executescript(
        """
        create table session_v2 (id text primary key, title text, directory text, time_created text);
        create table session_message (id text, session_id text, type text, seq integer,
                                      time_created text, data text);
        create table session_part (message_id text, session_id text, ordinal integer,
                                   type text, data text);
        """
    )
    con.execute(
        "insert into session_v2 values (?,?,?,?)",
        ("ses_a", "Vertivo bots", "/repo/a", "1797318772933"),
    )
    con.execute(
        "insert into session_v2 values (?,?,?,?)",
        ("ses_b", "Other work", "/repo/b", "1797924382362"),
    )
    con.execute(
        "insert into session_message values (?,?,?,?,?,?)",
        ("m1", "ses_a", "user", 1, "1797318772933",
         '{"text":"convert Vertivo job descriptions into bots"}'),
    )
    con.execute(
        "insert into session_message values (?,?,?,?,?,?)",
        ("m2", "ses_a", "user", 2, "1797318900000",
         '{"text":"token is ' + TOKEN + ' and Vertivo again"}'),
    )
    con.execute(
        "insert into session_message values (?,?,?,?,?,?)",
        ("m3", "ses_b", "user", 1, "1797924382362",
         '{"text":"unrelated Granite note"}'),
    )
    con.execute(
        "insert into session_part values (?,?,?,?,?)",
        ("m1", "ses_a", 0, "tool", '{"command":"fetch_tree Vertivo"}'),
    )
    con.commit()
    con.close()


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


class SearchOpencodeDbTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.db = Path(self._tmp.name) / "fixture.db"
        make_db(self.db)
        self.con = sqlite3.connect(f"file:{self.db}?mode=ro", uri=True)
        self.con.row_factory = sqlite3.Row

    def tearDown(self):
        self.con.close()
        self._tmp.cleanup()

    def _run(self, fn, **kw):
        ns = argparse.Namespace(
            limit=3, window=120, no_redact=False, session=None, since=None, term=None, terms=[],
        )
        for k, v in kw.items():
            setattr(ns, k, v)
        out = io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            rc = fn(self.con, ns)
        return rc, out.getvalue()

    def test_search_groups_by_session_and_reports_title(self):
        rc, out = self._run(sq.cmd_search, term="Vertivo")
        self.assertEqual(rc, 0)
        self.assertIn("ses_a", out)
        self.assertIn("Vertivo bots", out)
        self.assertNotIn("ses_b", out)

    def test_search_redacts_token_like_strings(self):
        _, out = self._run(sq.cmd_search, term="Vertivo")
        self.assertIn("<redacted>", out)
        self.assertNotIn(TOKEN, out)

    def test_no_redact_opt_out_is_explicit(self):
        _, out = self._run(sq.cmd_search, term="Vertivo", no_redact=True)
        self.assertIn(TOKEN, out)

    def test_session_restriction(self):
        _, out = self._run(sq.cmd_search, term="Granite", session="ses_b")
        self.assertIn("ses_b", out)
        _, out = self._run(sq.cmd_search, term="Granite", session="ses_a")
        self.assertNotIn("ses_b", out)

    def test_sessions_since_filter(self):
        _, out = self._run(sq.cmd_sessions, since="2026-12-22")
        self.assertIn("ses_b", out)
        self.assertNotIn("ses_a", out)

    def test_database_is_untouched(self):
        before = sha(self.db)
        self._run(sq.cmd_search, term="Vertivo")
        self._run(sq.cmd_extract, session="ses_a", terms=["Vertivo", "bots"])
        self._run(sq.cmd_sessions)
        self._run(sq.cmd_tables)
        self.assertEqual(before, sha(self.db))

    def test_missing_tables_degrade_gracefully(self):
        empty = Path(self._tmp.name) / "empty.db"
        con = sqlite3.connect(empty)
        con.execute("create table session_v2 (id text, title text, directory text, time_created text)")
        con.commit()
        con.close()
        con = sqlite3.connect(f"file:{empty}?mode=ro", uri=True)
        con.row_factory = sqlite3.Row
        ns = argparse.Namespace(term="x", session=None, limit=3, window=50, no_redact=False)
        out = io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            rc = sq.cmd_search(con, ns)
        con.close()
        self.assertEqual(rc, 1)
        self.assertIn("missing table session_message", out.getvalue())


if __name__ == "__main__":
    unittest.main(verbosity=2)
