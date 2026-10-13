from pydantic import BaseModel

class Settings(BaseModel):
    app_name: str = "Smart Laptop Monitor API"
    version: str = "1.0.0"
    host: str = "0.0.0.0"
    port: int = 8000
    allowed_origins: list[str] = ["*"]

settings = Settings()
