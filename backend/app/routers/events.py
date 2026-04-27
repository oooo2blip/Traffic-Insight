from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from datetime import datetime

from ..database import get_db
from ..models.event import TrafficEvent, EventType, Severity
from ..schemas.event import EventCreate, EventUpdate, EventResponse, EventFilter
from ..routers.auth import get_current_user
from ..models.user import User

router = APIRouter(prefix="/api/events", tags=["交通事件"])


@router.post("/", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_event = TrafficEvent(**event_data.model_dump())
    
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    
    return new_event


@router.get("/", response_model=List[EventResponse])
def get_events(
    city: Optional[str] = Query(None, description="城市名称"),
    start_time: Optional[datetime] = Query(None, description="开始时间"),
    end_time: Optional[datetime] = Query(None, description="结束时间"),
    event_type: Optional[EventType] = Query(None, alias="type", description="事件类型"),
    severity: Optional[Severity] = Query(None, description="严重程度"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(TrafficEvent)
    
    if city:
        query = query.filter(TrafficEvent.city == city)
    
    if start_time:
        query = query.filter(TrafficEvent.time >= start_time)
    
    if end_time:
        query = query.filter(TrafficEvent.time <= end_time)
    
    if event_type:
        query = query.filter(TrafficEvent.type == event_type)
    
    if severity:
        query = query.filter(TrafficEvent.severity == severity)
    
    events = query.order_by(TrafficEvent.time.desc()).offset(skip).limit(limit).all()
    
    return events


@router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    event = db.query(TrafficEvent).filter(TrafficEvent.id == event_id).first()
    
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="事件不存在"
        )
    
    return event


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    event = db.query(TrafficEvent).filter(TrafficEvent.id == event_id).first()
    
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="事件不存在"
        )
    
    update_data = event_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(event, key, value)
    
    db.commit()
    db.refresh(event)
    
    return event


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    event = db.query(TrafficEvent).filter(TrafficEvent.id == event_id).first()
    
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="事件不存在"
        )
    
    db.delete(event)
    db.commit()
