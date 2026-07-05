from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.api.deps import get_current_user
from app.db.session import get_session
from app.models.product import Product
from app.models.stock_operation import StockOperation
from app.models.user import User
from app.schemas.stock_operation import StockOperationCreate, StockOperationRead
from app.services.stock import apply_stock_operation

router = APIRouter(prefix="/products/{product_id}/operations", tags=["stock_operations"])


@router.get("", response_model=list[StockOperationRead])
def list_operations(
    product_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    product = session.get(Product, product_id)
    if not product or product.created_by != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    statement = (
        select(StockOperation)
        .where(StockOperation.product_id == product_id)
        .order_by(StockOperation.created_at.desc())
    )
    return session.exec(statement).all()


@router.post("", response_model=StockOperationRead, status_code=status.HTTP_201_CREATED)
def create_operation(
    product_id: int,
    payload: StockOperationCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    product = session.get(Product, product_id)
    if not product or product.created_by != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    return apply_stock_operation(session, product, payload, current_user.id)
