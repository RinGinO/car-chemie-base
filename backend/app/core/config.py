from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Car Chemistry Inventory"
    api_prefix: str = "/api/v1"

    data_dir: Path = Path("data")
    sqlite_path: Path = Path("data/app.db")
    uploads_dir: Path = Path("data/uploads")

    jwt_secret: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 30

    first_admin_username: str = "admin"
    first_admin_password: str = "admin123"

    low_stock_default_threshold: float = 0.15  # 15% от total_volume_ml
    expiry_warning_days: int = 30

    cors_origins: list[str] = ["*"]

    @property
    def sqlite_url(self) -> str:
        return f"sqlite:///{self.sqlite_path}"


settings = Settings()
settings.data_dir.mkdir(parents=True, exist_ok=True)
settings.uploads_dir.mkdir(parents=True, exist_ok=True)
