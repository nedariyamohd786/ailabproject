from enum import Enum
from typing import Generic, TypeVar, Optional, Any
from datetime import datetime, timezone
from pydantic import BaseModel, Field

class DataStatus(str, Enum):
    AVAILABLE = "available"
    UNAVAILABLE = "unavailable"
    PERMISSION_DENIED = "permission_denied"
    UNSUPPORTED = "unsupported"
    ERROR = "error"

T = TypeVar("T")

class ResponseEnvelope(BaseModel, Generic[T]):
    """
    Standardized API envelope for truthful data reporting.
    Every response identifies whether its data is real, unavailable,
    unsupported, or restricted by permissions.
    """
    status: DataStatus = Field(..., description="Availability status of the data")
    data: Optional[T] = Field(None, description="Actual data payload if available")
    source: str = Field(..., description="Source of the data, e.g. 'psutil', 'powershell:Get-NetAdapter'")
    last_updated: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        description="UTC timestamp when data was retrieved"
    )
    error: Optional[str] = Field(None, description="Error or reason if data is not fully available")

    @classmethod
    def success(cls, data: T, source: str) -> "ResponseEnvelope[T]":
        return cls(
            status=DataStatus.AVAILABLE,
            data=data,
            source=source,
            last_updated=datetime.now(timezone.utc),
            error=None
        )

    @classmethod
    def unavailable(cls, source: str, reason: str, fallback_data: Optional[T] = None) -> "ResponseEnvelope[T]":
        return cls(
            status=DataStatus.UNAVAILABLE,
            data=fallback_data,
            source=source,
            last_updated=datetime.now(timezone.utc),
            error=reason
        )

    @classmethod
    def permission_denied(cls, source: str, reason: str, fallback_data: Optional[T] = None) -> "ResponseEnvelope[T]":
        return cls(
            status=DataStatus.PERMISSION_DENIED,
            data=fallback_data,
            source=source,
            last_updated=datetime.now(timezone.utc),
            error=reason
        )

    @classmethod
    def unsupported(cls, source: str, reason: str) -> "ResponseEnvelope[T]":
        return cls(
            status=DataStatus.UNSUPPORTED,
            data=None,
            source=source,
            last_updated=datetime.now(timezone.utc),
            error=reason
        )

    @classmethod
    def error_response(cls, source: str, error_message: str, fallback_data: Optional[T] = None) -> "ResponseEnvelope[T]":
        return cls(
            status=DataStatus.ERROR,
            data=fallback_data,
            source=source,
            last_updated=datetime.now(timezone.utc),
            error=error_message
        )
