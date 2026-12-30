from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / '.env', extra='ignore')
    database_url: str = 'postgresql+psycopg2://mundia:mundia@localhost:55432/mundiabus'
    jwt_secret: str = Field(min_length=32)
    token_minutes: int = Field(default=60, ge=5, le=1440)
    cors_origins: str = 'http://localhost:8081,http://localhost:8082'
    demo_mode: bool = True


settings = Settings()
