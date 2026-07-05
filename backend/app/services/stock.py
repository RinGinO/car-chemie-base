from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from fastapi import HTTPException, status
from sqlmodel import Session

from app.models.product import Product
from app.models.stock_operation import OperationType, StockOperation
from app.schemas.stock_operation import StockOperationCreate
from app.services.notifications import check_low_stock


def apply_stock_operation(
    session: Session,
    product: Product,
    payload: StockOperationCreate,
    user_id: Optional[int],
) -> StockOperation:
    if payload.type == OperationType.income:
        delta = abs(payload.amount_ml)
    elif payload.type == OperationType.usage:
        delta = -abs(payload.amount_ml)
    else:  # adjustment: amount_ml задаёт новый абсолютный остаток
        delta = payload.amount_ml - product.current_volume_ml

    new_volume = product.current_volume_ml + delta
    if new_volume < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Недостаточно остатка для списания",
        )

    product.current_volume_ml = new_volume
    product.updated_at = datetime.now(timezone.utc)
    session.add(product)

    operation = StockOperation(
        product_id=product.id,
        user_id=user_id,
        type=payload.type,
        amount_ml=delta,
        comment=payload.comment,
    )
    session.add(operation)
    session.commit()
    session.refresh(product)
    session.refresh(operation)

    check_low_stock(session, product)
    session.commit()

    return operation
