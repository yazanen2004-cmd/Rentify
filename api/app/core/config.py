from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # ── Database ─────────────────────────────────────────────────────
    database_url: str

    # ── JWT ───────────────────────────────────────────────────────────
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # ── Redis / Celery ───────────────────────────────────────────────
    redis_url: str = "redis://localhost:6379/0"

    # ── S3 (presigned uploads) ───────────────────────────────────────
    s3_bucket_name: str = "rentify-uploads"
    aws_region: str = "me-south-1"

    # ── Google Vision AI ─────────────────────────────────────────────
    google_vision_api_key: str = ""

    # ── OpenAI (RAG / description gen) ───────────────────────────────
    openai_api_key: str = ""

    # ── Stripe ───────────────────────────────────────────────────────
    stripe_secret_key: str = ""
    stripe_webhook_secret: str = ""

    # ── CORS ─────────────────────────────────────────────────────
    cors_origins: str = "http://localhost:3000,http://localhost:3001"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
