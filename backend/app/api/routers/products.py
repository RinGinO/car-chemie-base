import shutil
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlmodel import Session, select

from app.api.deps import get_current_user
from app.core.config import settings
from app.db.session import get_session
from app.models.product import Product
from app.models.user import User
from app.schemas.product import ProductCreate, ProductRead, ProductUpdate

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=list[ProductRead])
def list_products(
    q: Optional[str] = None,
    category_id: Optional[int] = None,
    brand_id: Optional[int] = None,
    low_stock: bool = False,
    sort_by: str = Query("name", pattern="^(name|expiry_date|current_volume_ml|price|created_at)$"),
    order: str = Query("asc", pattern="^(asc|desc)$"),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    statement = select(Product).where(Product.created_by == current_user.id)

    if q:
        statement = statement.where(Product.name.ilike(f"%{q}%"))
    if category_id:
        statement = statement.where(Product.category_id == category_id)
    if brand_id:
        statement = statement.where(Product.brand_id == brand_id)

    sort_column = getattr(Product, sort_by)
    statement = statement.order_by(sort_column.desc() if order == "desc" else sort_column.asc())

    products = session.exec(statement).all()

    if low_stock:
        products = [
            p
            for p in products
            if p.current_volume_ml
            <= (p.low_stock_threshold or p.total_volume_ml * settings.low_stock_default_threshold)
        ]

    return products


@router.get("/{product_id}", response_model=ProductRead)
def get_product(
    product_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    product = session.get(Product, product_id)
    if not product or product.created_by != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return product


@router.post("", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    current_volume = (
        payload.current_volume_ml
        if payload.current_volume_ml is not None
        else payload.total_volume_ml
    )

    product = Product(
        name=payload.name,
        category_id=payload.category_id,
        brand_id=payload.brand_id,
        total_volume_ml=payload.total_volume_ml,
        current_volume_ml=current_volume,
        unit=payload.unit,
        price=payload.price,
        purchase_date=payload.purchase_date,
        expiry_date=payload.expiry_date,
        low_stock_threshold=payload.low_stock_threshold,
        created_by=current_user.id,
    )
    session.add(product)
    session.commit()
    session.refresh(product)
    return product


@router.patch("/{product_id}", response_model=ProductRead)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    product = session.get(Product, product_id)
    if not product or product.created_by != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(product, field, value)
    product.updated_at = datetime.now(timezone.utc)

    session.add(product)
    session.commit()
    session.refresh(product)
    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    product = session.get(Product, product_id)
    if not product or product.created_by != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    if product.photo_path:
        photo_file = Path(product.photo_path)
        if photo_file.exists():
            photo_file.unlink()

    session.delete(product)
    session.commit()


@router.post("/{product_id}/photo", response_model=ProductRead)
def upload_product_photo(
    product_id: int,
    file: UploadFile = File(...),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    product = session.get(Product, product_id)
    if not product or product.created_by != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    allowed_extensions = {".jpg", ".jpeg", ".png", ".webp"}
    extension = Path(file.filename).suffix.lower()
    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type",
        )

    filename = f"{uuid.uuid4().hex}{extension}"
    destination = settings.uploads_dir / filename

    with destination.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    if product.photo_path:
        old_file = Path(product.photo_path)
        if old_file.exists():
            old_file.unlink()

    product.photo_path = f"/uploads/{filename}"
    product.updated_at = datetime.now(timezone.utc)
    session.add(product)
    session.commit()
    session.refresh(product)
    return product
