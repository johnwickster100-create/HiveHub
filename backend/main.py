from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from pathlib import Path
from typing import Optional
from database import get_conn, init_db

app = FastAPI(title="HiveHub")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND = Path(__file__).parent.parent / "frontend"
app.mount("/static", StaticFiles(directory=FRONTEND), name="static")


@app.on_event("startup")
def startup():
    init_db()


@app.get("/")
def index():
    return FileResponse(FRONTEND / "index.html")


# ── Cards ─────────────────────────────────────────────────────────────────────

class CardIn(BaseModel):
    name: str
    last4: str
    color: Optional[str] = "#6366f1"


@app.get("/api/cards")
def list_cards():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM cards ORDER BY id").fetchall()
    return [dict(r) for r in rows]


@app.post("/api/cards", status_code=201)
def create_card(card: CardIn):
    if len(card.last4) != 4 or not card.last4.isdigit():
        raise HTTPException(400, "last4 must be exactly 4 digits")
    with get_conn() as conn:
        cur = conn.execute(
            "INSERT INTO cards (name, last4, color) VALUES (?,?,?)",
            (card.name, card.last4, card.color),
        )
        row = conn.execute("SELECT * FROM cards WHERE id=?", (cur.lastrowid,)).fetchone()
    return dict(row)


@app.delete("/api/cards/{card_id}", status_code=204)
def delete_card(card_id: int):
    with get_conn() as conn:
        conn.execute("DELETE FROM cards WHERE id=?", (card_id,))


# ── Subscriptions ─────────────────────────────────────────────────────────────

class SubIn(BaseModel):
    name: str
    amount: float
    currency: Optional[str] = "USD"
    cycle: str
    next_billing: str   # ISO date YYYY-MM-DD
    card_id: int
    category: Optional[str] = "Other"


class SubPatch(BaseModel):
    name: Optional[str] = None
    amount: Optional[float] = None
    currency: Optional[str] = None
    cycle: Optional[str] = None
    next_billing: Optional[str] = None
    card_id: Optional[int] = None
    category: Optional[str] = None
    active: Optional[int] = None


@app.get("/api/subscriptions")
def list_subs(card_id: Optional[int] = None):
    query = """
        SELECT s.*, c.name as card_name, c.last4, c.color
        FROM subscriptions s
        JOIN cards c ON s.card_id = c.id
    """
    params: list = []
    if card_id is not None:
        query += " WHERE s.card_id = ?"
        params.append(card_id)
    query += " ORDER BY s.next_billing"
    with get_conn() as conn:
        rows = conn.execute(query, params).fetchall()
    return [dict(r) for r in rows]


@app.post("/api/subscriptions", status_code=201)
def create_sub(sub: SubIn):
    if sub.cycle not in ("weekly", "monthly", "yearly"):
        raise HTTPException(400, "cycle must be weekly, monthly or yearly")
    with get_conn() as conn:
        cur = conn.execute(
            """INSERT INTO subscriptions
               (name, amount, currency, cycle, next_billing, card_id, category)
               VALUES (?,?,?,?,?,?,?)""",
            (sub.name, sub.amount, sub.currency, sub.cycle,
             sub.next_billing, sub.card_id, sub.category),
        )
        row = conn.execute(
            """SELECT s.*, c.name as card_name, c.last4, c.color
               FROM subscriptions s JOIN cards c ON s.card_id=c.id
               WHERE s.id=?""",
            (cur.lastrowid,),
        ).fetchone()
    return dict(row)


@app.patch("/api/subscriptions/{sub_id}")
def update_sub(sub_id: int, patch: SubPatch):
    fields = {k: v for k, v in patch.model_dump().items() if v is not None}
    if not fields:
        raise HTTPException(400, "Nothing to update")
    set_clause = ", ".join(f"{k}=?" for k in fields)
    with get_conn() as conn:
        conn.execute(
            f"UPDATE subscriptions SET {set_clause} WHERE id=?",
            [*fields.values(), sub_id],
        )
        row = conn.execute(
            """SELECT s.*, c.name as card_name, c.last4, c.color
               FROM subscriptions s JOIN cards c ON s.card_id=c.id
               WHERE s.id=?""",
            (sub_id,),
        ).fetchone()
    if not row:
        raise HTTPException(404, "Subscription not found")
    return dict(row)


@app.delete("/api/subscriptions/{sub_id}", status_code=204)
def delete_sub(sub_id: int):
    with get_conn() as conn:
        conn.execute("DELETE FROM subscriptions WHERE id=?", (sub_id,))


# ── Summary ───────────────────────────────────────────────────────────────────

@app.get("/api/summary")
def summary():
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM subscriptions WHERE active=1"
        ).fetchall()

    monthly_total = 0.0
    for r in rows:
        r = dict(r)
        if r["cycle"] == "monthly":
            monthly_total += r["amount"]
        elif r["cycle"] == "yearly":
            monthly_total += r["amount"] / 12
        elif r["cycle"] == "weekly":
            monthly_total += r["amount"] * 4.33

    return {
        "total_subscriptions": len(rows),
        "monthly_cost": round(monthly_total, 2),
        "yearly_cost": round(monthly_total * 12, 2),
    }
