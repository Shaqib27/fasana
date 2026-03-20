from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    APP_NAME: str = "Anonymous Thought Platform"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    MONGODB_URL: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "anonymous_thoughts"

    JWT_SECRET_KEY: str = "your-super-secret-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_DAYS: int = 30

    RATE_LIMIT_POSTS_PER_HOUR: int = 10
    RATE_LIMIT_COMMENTS_PER_HOUR: int = 30

    REPORT_FLAG_THRESHOLD: int = 5

    CORS_ORIGINS: list = ["http://localhost:3000", "https://your-vercel-app.vercel.app"]

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
