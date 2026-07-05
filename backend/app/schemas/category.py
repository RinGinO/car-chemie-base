from pydantic import BaseModel


class CategoryCreate(BaseModel):
    name: str


class CategoryRead(BaseModel):
    id: int
    name: str


class BrandCreate(BaseModel):
    name: str


class BrandRead(BaseModel):
    id: int
    name: str
