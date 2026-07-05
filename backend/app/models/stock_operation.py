from datetime import datetime, timezone
from enum import Enum
from typing import Optional

from sqlmodel import Field, SQLModel


class OperationType(str, Enum):
    income = "income"
    usage = "usage"
    adjustment = "adjustment"


class StockOperation(SQLModel, table=True):
    __tablename__ = "stock_operations"

    id: Optional[int] = Field(default=None, primary_key=True)
    product_id: int = Field(foreign_key="products.id", index=True)
    user_id: Optional[int] = Field(default=None, foreign_key="users.id")

    type: OperationType
    amount_ml: float  # знаковое изменение относительно текущего остатка
    comment: Optional[str] = None

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
