from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field

class ProcessItem(BaseModel):
    pid: int = Field(..., description="Process Identifier")
    name: str = Field(..., description="Executable name")
    username: Optional[str] = Field(None, description="User running the process (None if restricted)")
    cpu_percent: float = Field(0.0, description="CPU usage percent for this process")
    memory_percent: float = Field(0.0, description="Memory percent for this process")
    memory_bytes: Optional[int] = Field(None, description="Resident memory size in bytes")
    status: str = Field(..., description="Process state e.g. running, sleeping")
    created_at: Optional[datetime] = Field(None, description="Process start time in UTC")

class ProcessListData(BaseModel):
    total_count: int = Field(..., description="Total running processes on the system")
    returned_count: int = Field(..., description="Count of processes returned in this page/filter")
    sort_by: str = Field(..., description="Field sorted by")
    order: str = Field(..., description="asc or desc")
    processes: List[ProcessItem] = Field(default_factory=list, description="List of process items")
    access_restricted_count: int = Field(0, description="Count of processes where full info was restricted by Windows")
