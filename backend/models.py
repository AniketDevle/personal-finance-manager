from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class Statement(Base):
    __tablename__ = "statements"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    bank_name = Column(String, nullable=False)
    upload_date = Column(DateTime, server_default=func.now())
    total_transactions = Column(Integer, default=0)
    total_spend = Column(Float, default=0.0)
    date_range_start = Column(String, nullable=True)
    date_range_end = Column(String, nullable=True)

    transactions = relationship("Transaction", back_populates="statement", cascade="all, delete-orphan")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    statement_id = Column(Integer, ForeignKey("statements.id"), nullable=False)
    date = Column(String, nullable=False)
    description = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    category = Column(String, default="Other")
    original_category = Column(String, nullable=True)
    transaction_type = Column(String, default="debit")

    statement = relationship("Statement", back_populates="transactions")
