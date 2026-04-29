from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/fitmirror"

    jwt_secret: str = "dev-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 10080  # 7 days

    weights_dir: str = "../fitmirror-engine/weights"
    upload_dir: str = "./uploads"
    tryon_default_timesteps: int = 12
    tryon_cpu_max_timesteps: int = 12
    tryon_cpu_default_timesteps: int = 8


settings = Settings()
