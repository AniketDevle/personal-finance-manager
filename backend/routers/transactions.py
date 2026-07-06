from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models import Transaction, Statement
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/transactions", tags=["transactions"])


class TransactionOut(BaseModel):
    id: int
    date: str
    description: str
    amount: float
    category: str
    original_category: Optional[str]
    transaction_type: str

    class Config:
        from_attributes = True


class CategorySummary(BaseModel):
    category: str
    total: float
    count: int
    percentage: float


class StatementSummary(BaseModel):
    transactions: List[TransactionOut]
    category_summary: List[CategorySummary]
    total_spend: float
    total_credits: float
    transaction_count: int


@router.get("/{statement_id}", response_model=StatementSummary)
def get_transactions(
    statement_id: int,
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    statement = db.query(Statement).filter(Statement.id == statement_id).first()
    if not statement:
        raise HTTPException(status_code=404, detail="Statement not found.")

    query = db.query(Transaction).filter(Transaction.statement_id == statement_id)

    if category:
        query = query.filter(Transaction.category == category)
    if search:
        query = query.filter(Transaction.description.ilike(f"%{search}%"))

    transactions = query.order_by(Transaction.date.desc()).all()

    # Category summary (always computed over full statement, not filtered)
    all_debits = (
        db.query(Transaction)
        .filter(
            Transaction.statement_id == statement_id,
            Transaction.transaction_type == "debit",
        )
        .all()
    )
    total_spend = sum(t.amount for t in all_debits)

    cat_rows = (
        db.query(
            Transaction.category,
            func.sum(Transaction.amount).label("total"),
            func.count(Transaction.id).label("count"),
        )
        .filter(
            Transaction.statement_id == statement_id,
            Transaction.transaction_type == "debit",
        )
        .group_by(Transaction.category)
        .order_by(func.sum(Transaction.amount).desc())
        .all()
    )

    category_summary = [
        CategorySummary(
            category=row.category,
            total=round(row.total, 2),
            count=row.count,
            percentage=round((row.total / total_spend * 100) if total_spend else 0, 1),
        )
        for row in cat_rows
    ]

    total_credits = sum(
        t.amount
        for t in db.query(Transaction)
        .filter(
            Transaction.statement_id == statement_id,
            Transaction.transaction_type == "credit",
        )
        .all()
    )

    return StatementSummary(
        transactions=[TransactionOut.model_validate(t) for t in transactions],
        category_summary=category_summary,
        total_spend=round(total_spend, 2),
        total_credits=round(total_credits, 2),
        transaction_count=len(all_debits),
    )
