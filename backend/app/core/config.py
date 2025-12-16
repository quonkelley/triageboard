from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    MONGO_URI: str = "mongodb://mongo:27017"
    MONGO_DB: str = "incident_triage"
    JWT_SECRET: str = "dev_secret_change_me"
    JWT_EXPIRE_MINUTES: int = 240


settings = Settings()

