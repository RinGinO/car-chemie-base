from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel

from app.models.product import Unit


class ProductCreate(BaseModel):
    name: str
    category_id: Optional[int] = None
    brand_id: Optional[int] = None
    total_volume_ml: float
    current_volume_ml: Optional[float] = None  # если не задан - равен total_volume_ml
    unit: Unit = Unit.ml
    price: Optional[float] = None
    purchase_date: Optional[date] = None
    expiry_date: Optional[date] = None
    low_stock_threshold: Optional[float] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category_id: Optional[int] = None
    brand_id: Optional[int] = None
    total_volume_ml: Optional[float] = None
    unit: Optional[Unit] = None
    price: Optional[float] = None
    purchase_date: Optional[date] = None
    expiry_date: Optional[date] = None
    low_stock_threshold: Optional[float] = None


class ProductRead(BaseModel):
    id: int
    name: str
    category_id: Optional[int]
    brand_id: Optional[int]
    total_volume_ml: float
    current_volume_ml: float
    unit: Unit
    price: Optional[float]
    photo_path: Optional[str]
    purchase_date: Optional[date]
    expiry_date: Optional[date]
    low_stock_threshold: Optional[float]
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int]

    class Config:
        from_attributes = True
