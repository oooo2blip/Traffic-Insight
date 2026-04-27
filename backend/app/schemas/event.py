from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from enum import Enum


class EventType(str, Enum):
    ACCIDENT = "事故"
    CONGESTION = "拥堵"


class Severity(str, Enum):
    LOW = "低"
    MEDIUM = "中"
    HIGH = "高"


class EventBase(BaseModel):
    type: EventType
    location_lat: float
    location_lng: float
    location_name: Optional[str] = None
    city: Optional[str] = None
    time: datetime
    severity: Severity
    description: Optional[str] = None


class EventCreate(EventBase):
    pass


class EventUpdate(BaseModel):
    type: Optional[EventType] = None
    location_lat: Optional[float] = None
    location_lng: Optional[float] = None
    location_name: Optional[str] = None
    city: Optional[str] = None
    time: Optional[datetime] = None
    severity: Optional[Severity] = None
    description: Optional[str] = None


class EventResponse(EventBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class EventFilter(BaseModel):
    city: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    type: Optional[EventType] = None
    severity: Optional[Severity] = None
