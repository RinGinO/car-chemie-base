from apscheduler.schedulers.background import BackgroundScheduler
from sqlmodel import Session

from app.db.session import engine
from app.services.notifications import check_all_products

scheduler = BackgroundScheduler()


def _run_notifications_check() -> None:
    with Session(engine) as session:
        check_all_products(session)


def start_scheduler() -> None:
    scheduler.add_job(
        _run_notifications_check,
        "interval",
        hours=24,
        id="notifications_check",
        replace_existing=True,
    )
    scheduler.start()


def shutdown_scheduler() -> None:
    if scheduler.running:
        scheduler.shutdown()
