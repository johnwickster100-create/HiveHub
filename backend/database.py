import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "hivehub.db"


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_conn() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS cards (
                id      INTEGER PRIMARY KEY AUTOINCREMENT,
                name    TEXT NOT NULL,
                last4   TEXT NOT NULL CHECK(length(last4) = 4),
                color   TEXT NOT NULL DEFAULT '#6366f1'
            );

            CREATE TABLE IF NOT EXISTS subscriptions (
                id              INTEGER PRIMARY KEY AUTOINCREMENT,
                name            TEXT NOT NULL,
                amount          REAL NOT NULL,
                currency        TEXT NOT NULL DEFAULT 'USD',
                cycle           TEXT NOT NULL CHECK(cycle IN ('weekly','monthly','yearly')),
                next_billing    TEXT NOT NULL,
                card_id         INTEGER NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
                category        TEXT NOT NULL DEFAULT 'Other',
                active          INTEGER NOT NULL DEFAULT 1
            );
        """)
