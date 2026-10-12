from pydantic import BaseModel

class Settings(BaseModel):
    app_name: str = "Smart Laptop Monitor API"
    version: str = "1.0.0"
    host: str = "127.0.0.1"
    port: int = 8000
    allowed_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

settings = Settings()
