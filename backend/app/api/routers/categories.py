from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.api.deps import get_current_user, require_admin
from app.db.session import get_session
from app.models.category import Brand, Category
from app.schemas.category import BrandCreate, BrandRead, CategoryCreate, CategoryRead

router = APIRouter(tags=["categories"])


@router.get("/categories", response_model=list[CategoryRead])
def list_categories(
    session: Session = Depends(get_session),
    _current_user=Depends(get_current_user),
):
    return session.exec(select(Category).order_by(Category.name)).all()


@router.post("/categories", response_model=CategoryRead, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate,
    session: Session = Depends(get_session),
    _admin=Depends(require_admin),
):
    existing = session.exec(select(Category).where(Category.name == payload.name)).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Category already exists")

    category = Category(name=payload.name)
    session.add(category)
    session.commit()
    session.refresh(category)
    return category


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: int,
    session: Session = Depends(get_session),
    _admin=Depends(require_admin),
):
    category = session.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    session.delete(category)
    session.commit()


@router.get("/brands", response_model=list[BrandRead])
def list_brands(
    session: Session = Depends(get_session),
    _current_user=Depends(get_current_user),
):
    return session.exec(select(Brand).order_by(Brand.name)).all()


@router.post("/brands", response_model=BrandRead, status_code=status.HTTP_201_CREATED)
def create_brand(
    payload: BrandCreate,
    session: Session = Depends(get_session),
    _admin=Depends(require_admin),
):
    existing = session.exec(select(Brand).where(Brand.name == payload.name)).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Brand already exists")

    brand = Brand(name=payload.name)
    session.add(brand)
    session.commit()
    session.refresh(brand)
    return brand
