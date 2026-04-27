from sqlalchemy import Column, Integer, String, Float, DateTime, Enum as SQLEnum
from sqlalchemy.sql import func
from ..database import Base
from enum import Enum


class EventType(str, Enum):
    ACCIDENT = "事故"
    CONGESTION = "拥堵"


class Severity(str, Enum):
    LOW = "低"
    MEDIUM = "中"
    HIGH = "高"


class TrafficEvent(Base):
    __tablename__ = "traffic_events"
    
    id = Column(Integer, primary_key=True, index=True)
    type = Column(SQLEnum(EventType), nullable=False)
    location_lat = Column(Float, nullable=False)
    location_lng = Column(Float, nullable=False)
    location_name = Column(String(255))
    city = Column(String(100), index=True)
    time = Column(DateTime(timezone=True), nullable=False)
    severity = Column(SQLEnum(Severity), nullable=False)
    description = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
