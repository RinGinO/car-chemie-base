from datetime import date, timedelta

from sqlmodel import Session, select

from app.core.config import settings
from app.models.notification import Notification, NotificationType
from app.models.product import Product


def _has_active_notification(session: Session, product_id: int, ntype: NotificationType) -> bool:
    existing = session.exec(
        select(Notification).where(
            Notification.product_id == product_id,
            Notification.type == ntype,
            Notification.is_read == False,  # noqa: E712
        )
    ).first()
    return existing is not None


def check_low_stock(session: Session, product: Product) -> None:
    threshold = product.low_stock_threshold
    if threshold is None:
        threshold = product.total_volume_ml * settings.low_stock_default_threshold

    if product.current_volume_ml <= threshold and not _has_active_notification(
        session, product.id, NotificationType.low_stock
    ):
        session.add(
            Notification(
                product_id=product.id,
                type=NotificationType.low_stock,
                message=f"Остаток «{product.name}» опустился до {product.current_volume_ml} {product.unit.value}",
            )
        )


def check_expiry(session: Session, product: Product) -> None:
    if not product.expiry_date:
        return

    today = date.today()
    if product.expiry_date < today:
        if not _has_active_notification(session, product.id, NotificationType.expired):
            session.add(
                Notification(
                    product_id=product.id,
                    type=NotificationType.expired,
                    message=f"Срок годности «{product.name}» истёк {product.expiry_date}",
                )
            )
    elif product.expiry_date <= today + timedelta(days=settings.expiry_warning_days):
        if not _has_active_notification(session, product.id, NotificationType.expiring_soon):
            session.add(
                Notification(
                    product_id=product.id,
                    type=NotificationType.expiring_soon,
                    message=f"Срок годности «{product.name}» истекает {product.expiry_date}",
                )
            )


def check_all_products(session: Session) -> None:
    products = session.exec(select(Product)).all()
    for product in products:
        check_low_stock(session, product)
        check_expiry(session, product)
    session.commit()
