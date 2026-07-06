import pandas as pd
import io
from typing import Optional, Tuple
from categorizer import categorize

# Known bank CSV column mappings: (date, description, amount, debit, credit, category)
BANK_SCHEMAS = {
    "Chase": {
        "detect": {"transaction date", "description", "amount"},
        "date": "transaction date",
        "description": "description",
        "amount": "amount",
        "category": "category",
    },
    "American Express": {
        "detect": {"date", "description", "amount"},
        "date": "date",
        "description": "description",
        "amount": "amount",
        "category": "category",
    },
    "Citi": {
        "detect": {"status", "date", "description", "debit", "credit"},
        "date": "date",
        "description": "description",
        "debit": "debit",
        "credit": "credit",
    },
    "Bank of America": {
        "detect": {"posted date", "payee", "amount"},
        "date": "posted date",
        "description": "payee",
        "amount": "amount",
    },
    "Capital One": {
        "detect": {"transaction date", "posted date", "description", "debit", "credit"},
        "date": "transaction date",
        "description": "description",
        "debit": "debit",
        "credit": "credit",
        "category": "category",
    },
    "Discover": {
        "detect": {"trans. date", "description", "amount", "category"},
        "date": "trans. date",
        "description": "description",
        "amount": "amount",
        "category": "category",
    },
}


def detect_bank(columns: set) -> Tuple[str, dict]:
    cols_lower = {c.lower().strip() for c in columns}

    for bank, schema in BANK_SCHEMAS.items():
        required = schema["detect"]
        if required.issubset(cols_lower):
            return bank, schema

    # Fallback: generic detection
    if "amount" in cols_lower and "description" in cols_lower:
        date_col = next((c for c in cols_lower if "date" in c), None)
        if date_col:
            return "Generic", {
                "date": date_col,
                "description": "description",
                "amount": "amount",
            }

    raise ValueError(
        f"Could not detect bank format. Found columns: {', '.join(columns)}. "
        "Supported banks: Chase, American Express, Citi, Bank of America, Capital One, Discover."
    )


def parse_csv(file_bytes: bytes) -> dict:
    try:
        df = pd.read_csv(io.BytesIO(file_bytes), skipinitialspace=True)
    except Exception as e:
        raise ValueError(f"Failed to read CSV: {e}")

    # Normalize column names
    col_map = {c: c.lower().strip() for c in df.columns}
    df.rename(columns=col_map, inplace=True)

    bank_name, schema = detect_bank(set(df.columns))

    transactions = []
    for _, row in df.iterrows():
        try:
            date = str(row[schema["date"]]).strip()
            description = str(row[schema["description"]]).strip()

            # Resolve amount from either a single amount column or debit/credit columns
            if "amount" in schema:
                raw = row[schema["amount"]]
                amount = float(str(raw).replace("$", "").replace(",", "").strip())
                # Credit card CSVs: negative = charge/purchase, positive = payment/credit
                tx_type = "credit" if amount > 0 else "debit"
                amount = abs(amount)
            else:
                debit_raw = row.get(schema.get("debit", ""), None)
                credit_raw = row.get(schema.get("credit", ""), None)
                debit = _to_float(debit_raw)
                credit = _to_float(credit_raw)
                if debit and debit > 0:
                    amount = debit
                    tx_type = "debit"
                elif credit and credit > 0:
                    amount = credit
                    tx_type = "credit"
                else:
                    continue

            original_category = None
            if "category" in schema:
                cat_col = schema["category"]
                if cat_col in row.index:
                    original_category = str(row[cat_col]).strip() if pd.notna(row[cat_col]) else None

            category = categorize(description, original_category)

            if not description or description in ("nan", ""):
                continue

            transactions.append({
                "date": date,
                "description": description,
                "amount": round(amount, 2),
                "category": category,
                "original_category": original_category,
                "transaction_type": tx_type,
            })
        except Exception:
            continue

    if not transactions:
        raise ValueError("No valid transactions found in the CSV file.")

    dates = [t["date"] for t in transactions]
    debits = [t["amount"] for t in transactions if t["transaction_type"] == "debit"]

    return {
        "bank_name": bank_name,
        "transactions": transactions,
        "total_transactions": len(transactions),
        "total_spend": round(sum(debits), 2),
        "date_range_start": min(dates),
        "date_range_end": max(dates),
    }


def _to_float(value) -> Optional[float]:
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return None
    try:
        return float(str(value).replace("$", "").replace(",", "").strip())
    except ValueError:
        return None
