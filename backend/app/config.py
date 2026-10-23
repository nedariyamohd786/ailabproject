from pydantic import BaseModel

class Settings(BaseModel):
    app_name: str = "IANT AI Network Monitor Dashboard API"
    version: str = "1.0.0"
    host: str = "0.0.0.0"
    port: int = 8000
    allowed_origins: list[str] = ["*"]

settings = Settings()
