from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional, Dict, Any
from datetime import datetime

from ..database import get_db
from ..models.event import TrafficEvent, EventType, Severity
from ..routers.auth import get_current_user
from ..models.user import User
from ..services.ai_service import ai_analysis_service

router = APIRouter(prefix="/api/ai-analysis", tags=["AI分析"])


@router.post("/", response_model=Dict[str, Any])
def analyze_traffic(
    city: Optional[str] = Query(None, description="城市名称"),
    start_time: Optional[datetime] = Query(None, description="开始时间"),
    end_time: Optional[datetime] = Query(None, description="结束时间"),
    event_type: Optional[EventType] = Query(None, alias="type", description="事件类型"),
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
    
    events = query.order_by(TrafficEvent.time.desc()).all()
    
    analysis_result = ai_analysis_service.analyze_events(events)
    
    return analysis_result
