from datetime import date, datetime, timezone
from enum import Enum
from typing import Optional

from sqlmodel import Field, SQLModel


class Unit(str, Enum):
    ml = "ml"
    g = "g"
    pcs = "pcs"


class Product(SQLModel, table=True):
    __tablename__ = "products"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    category_id: Optional[int] = Field(default=None, foreign_key="categories.id")
    brand_id: Optional[int] = Field(default=None, foreign_key="brands.id")

    total_volume_ml: float
    current_volume_ml: float
    unit: Unit = Field(default=Unit.ml)

    price: Optional[float] = None
    photo_path: Optional[str] = None

    purchase_date: Optional[date] = None
    expiry_date: Optional[date] = None

    low_stock_threshold: Optional[float] = None  # абсолютное значение остатка

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_by: Optional[int] = Field(default=None, foreign_key="users.id")
