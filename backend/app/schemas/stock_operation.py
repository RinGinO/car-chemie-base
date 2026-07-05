from datetime import datetime
from typing import Optional

from pydantic import BaseModel

from app.models.stock_operation import OperationType


class StockOperationCreate(BaseModel):
    type: OperationType
    amount_ml: float  # для income - положительное; для usage - положительное количество расхода
    comment: Optional[str] = None


class StockOperationRead(BaseModel):
    id: int
    product_id: int
    user_id: Optional[int]
    type: OperationType
    amount_ml: float
    comment: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
