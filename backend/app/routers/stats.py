from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from typing import List, Optional
from datetime import datetime
from collections import defaultdict

from ..database import get_db
from ..models.event import TrafficEvent, EventType, Severity
from ..routers.auth import get_current_user
from ..models.user import User

router = APIRouter(prefix="/api/stats", tags=["统计分析"])


@router.get("/monthly")
def get_monthly_stats(
    city: Optional[str] = Query(None, description="城市名称"),
    start_time: Optional[datetime] = Query(None, description="开始时间"),
    end_time: Optional[datetime] = Query(None, description="结束时间"),
    event_type: Optional[EventType] = Query(None, alias="type", description="事件类型"),
    severity: Optional[Severity] = Query(None, description="严重程度"),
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
    
    events = query.order_by(TrafficEvent.time).all()
    
    monthly_stats = defaultdict(lambda: {'accidents': 0, 'congestions': 0, 'total': 0})
    
    for event in events:
        month_key = event.time.strftime("%Y-%m")
        monthly_stats[month_key]['total'] += 1
        if event.type == EventType.ACCIDENT:
            monthly_stats[month_key]['accidents'] += 1
        else:
            monthly_stats[month_key]['congestions'] += 1
    
    result = []
    for month in sorted(monthly_stats.keys()):
        result.append({
            'month': month,
            'total': monthly_stats[month]['total'],
            'accidents': monthly_stats[month]['accidents'],
            'congestions': monthly_stats[month]['congestions']
        })
    
    return result


@router.get("/time-periods")
def get_time_period_stats(
    city: Optional[str] = Query(None, description="城市名称"),
    start_time: Optional[datetime] = Query(None, description="开始时间"),
    end_time: Optional[datetime] = Query(None, description="结束时间"),
    event_type: Optional[EventType] = Query(None, alias="type", description="事件类型"),
    severity: Optional[Severity] = Query(None, description="严重程度"),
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
    
    events = query.all()
    
    morning_peak = {'start': 7, 'end': 9}
    evening_peak = {'start': 17, 'end': 19}
    
    stats = {
        'morning_peak': {'total': 0, 'accidents': 0, 'congestions': 0},
        'evening_peak': {'total': 0, 'accidents': 0, 'congestions': 0},
        'off_peak': {'total': 0, 'accidents': 0, 'congestions': 0}
    }
    
    for event in events:
        hour = event.time.hour
        category = 'off_peak'
        
        if morning_peak['start'] <= hour < morning_peak['end']:
            category = 'morning_peak'
        elif evening_peak['start'] <= hour < evening_peak['end']:
            category = 'evening_peak'
        
        stats[category]['total'] += 1
        if event.type == EventType.ACCIDENT:
            stats[category]['accidents'] += 1
        else:
            stats[category]['congestions'] += 1
    
    return [
        {
            'period': '早高峰 (7:00-9:00)',
            'period_key': 'morning_peak',
            **stats['morning_peak']
        },
        {
            'period': '晚高峰 (17:00-19:00)',
            'period_key': 'evening_peak',
            **stats['evening_peak']
        },
        {
            'period': '非高峰时段',
            'period_key': 'off_peak',
            **stats['off_peak']
        }
    ]


@router.get("/regions")
def get_region_stats(
    city: Optional[str] = Query(None, description="城市名称"),
    start_time: Optional[datetime] = Query(None, description="开始时间"),
    end_time: Optional[datetime] = Query(None, description="结束时间"),
    event_type: Optional[EventType] = Query(None, alias="type", description="事件类型"),
    severity: Optional[Severity] = Query(None, description="严重程度"),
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
    
    events = query.all()
    
    region_stats = defaultdict(lambda: {
        'total': 0, 'accidents': 0, 'congestions': 0,
        'low_severity': 0, 'medium_severity': 0, 'high_severity': 0,
        'locations': []
    })
    
    for event in events:
        city_key = event.city or '未知区域'
        region_stats[city_key]['total'] += 1
        
        if event.type == EventType.ACCIDENT:
            region_stats[city_key]['accidents'] += 1
        else:
            region_stats[city_key]['congestions'] += 1
        
        if event.severity == Severity.LOW:
            region_stats[city_key]['low_severity'] += 1
        elif event.severity == Severity.MEDIUM:
            region_stats[city_key]['medium_severity'] += 1
        else:
            region_stats[city_key]['high_severity'] += 1
        
        if event.location_name:
            region_stats[city_key]['locations'].append(event.location_name)
    
    result = []
    for region in sorted(region_stats.keys(), key=lambda x: region_stats[x]['total'], reverse=True):
        stats = region_stats[region]
        result.append({
            'region': region,
            'total': stats['total'],
            'accidents': stats['accidents'],
            'congestions': stats['congestions'],
            'low_severity': stats['low_severity'],
            'medium_severity': stats['medium_severity'],
            'high_severity': stats['high_severity'],
            'accident_rate': round(stats['accidents'] / stats['total'] * 100, 1) if stats['total'] > 0 else 0
        })
    
    return result


@router.get("/hourly-distribution")
def get_hourly_distribution(
    city: Optional[str] = Query(None, description="城市名称"),
    start_time: Optional[datetime] = Query(None, description="开始时间"),
    end_time: Optional[datetime] = Query(None, description="结束时间"),
    event_type: Optional[EventType] = Query(None, alias="type", description="事件类型"),
    severity: Optional[Severity] = Query(None, description="严重程度"),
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
    
    events = query.all()
    
    hourly_stats = defaultdict(lambda: {'total': 0, 'accidents': 0, 'congestions': 0})
    
    for event in events:
        hour = event.time.hour
        hourly_stats[hour]['total'] += 1
        if event.type == EventType.ACCIDENT:
            hourly_stats[hour]['accidents'] += 1
        else:
            hourly_stats[hour]['congestions'] += 1
    
    result = []
    for hour in range(24):
        result.append({
            'hour': hour,
            'hour_label': f'{hour}:00',
            **hourly_stats.get(hour, {'total': 0, 'accidents': 0, 'congestions': 0})
        })
    
    return result