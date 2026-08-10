from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="APP_")

    database_url: str = "sqlite:///./form_doacao.db"
    cors_origins: list[str] = ["http://localhost:5173"]

    admin_username: str = "admin"
    admin_password: str = "change-me"
    jwt_secret: str = "change-me-too-please-use-a-long-random-secret-in-production"
    jwt_expire_minutes: int = 480

    email_id: str 
    email_password: str


settings = Settings()
