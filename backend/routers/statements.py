from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from database import get_db
from models import Statement, Transaction
from parser import parse_csv
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

router = APIRouter(prefix="/statements", tags=["statements"])


class StatementOut(BaseModel):
    id: int
    filename: str
    bank_name: str
    upload_date: Optional[datetime]
    total_transactions: int
    total_spend: float
    date_range_start: Optional[str]
    date_range_end: Optional[str]

    class Config:
        from_attributes = True


@router.post("/upload", response_model=StatementOut)
async def upload_statement(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")

    content = await file.read()
    try:
        parsed = parse_csv(content)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    statement = Statement(
        filename=file.filename,
        bank_name=parsed["bank_name"],
        total_transactions=parsed["total_transactions"],
        total_spend=parsed["total_spend"],
        date_range_start=parsed["date_range_start"],
        date_range_end=parsed["date_range_end"],
    )
    db.add(statement)
    db.flush()

    for tx in parsed["transactions"]:
        db.add(Transaction(
            statement_id=statement.id,
            date=tx["date"],
            description=tx["description"],
            amount=tx["amount"],
            category=tx["category"],
            original_category=tx["original_category"],
            transaction_type=tx["transaction_type"],
        ))

    db.commit()
    db.refresh(statement)
    return statement


@router.get("/", response_model=List[StatementOut])
def list_statements(db: Session = Depends(get_db)):
    return db.query(Statement).order_by(Statement.upload_date.desc()).all()


@router.delete("/{statement_id}")
def delete_statement(statement_id: int, db: Session = Depends(get_db)):
    statement = db.query(Statement).filter(Statement.id == statement_id).first()
    if not statement:
        raise HTTPException(status_code=404, detail="Statement not found.")
    db.delete(statement)
    db.commit()
    return {"message": "Statement deleted."}
