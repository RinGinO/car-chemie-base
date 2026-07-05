from collections import defaultdict

from fastapi import APIRouter, Depends, Query
from sqlmodel import Session, select

from app.api.deps import get_current_user
from app.db.session import get_session
from app.models.category import Category
from app.models.product import Product
from app.models.stock_operation import OperationType, StockOperation
from app.models.user import User

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/overview")
def overview(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    products = session.exec(select(Product).where(Product.created_by == current_user.id)).all()

    total_products = len(products)
    total_value = sum((p.price or 0) for p in products)
    low_stock_count = sum(
        1
        for p in products
        if p.current_volume_ml <= (p.low_stock_threshold or p.total_volume_ml * 0.15)
    )

    return {
        "total_products": total_products,
        "total_value": round(total_value, 2),
        "low_stock_count": low_stock_count,
    }


@router.get("/consumption")
def consumption(
    period: str = Query("month", pattern="^(day|week|month)$"),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    operations = session.exec(
        select(StockOperation)
        .join(Product, Product.id == StockOperation.product_id)
        .where(StockOperation.type == OperationType.usage, Product.created_by == current_user.id)
    ).all()

    buckets: dict[str, float] = defaultdict(float)
    for op in operations:
        if period == "day":
            key = op.created_at.strftime("%Y-%m-%d")
        elif period == "week":
            key = op.created_at.strftime("%Y-W%W")
        else:
            key = op.created_at.strftime("%Y-%m")
        buckets[key] += abs(op.amount_ml)

    return [
        {"period": key, "amount_ml": round(value, 2)}
        for key, value in sorted(buckets.items())
    ]


@router.get("/top-used")
def top_used(
    limit: int = Query(10, ge=1, le=100),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    operations = session.exec(
        select(StockOperation)
        .join(Product, Product.id == StockOperation.product_id)
        .where(StockOperation.type == OperationType.usage, Product.created_by == current_user.id)
    ).all()

    usage_by_product: dict[int, float] = defaultdict(float)
    for op in operations:
        usage_by_product[op.product_id] += abs(op.amount_ml)

    sorted_ids = sorted(usage_by_product.items(), key=lambda x: x[1], reverse=True)[:limit]

    result = []
    for product_id, amount in sorted_ids:
        product = session.get(Product, product_id)
        if product:
            result.append(
                {
                    "product_id": product_id,
                    "product_name": product.name,
                    "total_used_ml": round(amount, 2),
                }
            )

    return result


@router.get("/by-category")
def by_category(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    products = session.exec(select(Product).where(Product.created_by == current_user.id)).all()
    categories = {c.id: c.name for c in session.exec(select(Category)).all()}

    counts: dict[str, int] = defaultdict(int)
    for product in products:
        category_name = categories.get(product.category_id, "Без категории")
        counts[category_name] += 1

    return [{"category": name, "count": count} for name, count in counts.items()]
