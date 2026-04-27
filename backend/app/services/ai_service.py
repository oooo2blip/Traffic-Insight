from typing import List, Dict, Any
from collections import defaultdict
from datetime import datetime
from ..models.event import TrafficEvent, EventType, Severity


class AIAnalysisService:
    
    @staticmethod
    def analyze_events(events: List[TrafficEvent]) -> Dict[str, Any]:
        if not events:
            return {
                "summary": "暂无交通事件数据可供分析。",
                "peak_hours": [],
                "high_risk_areas": [],
                "recommendations": []
            }
        
        hour_counts = defaultdict(int)
        area_counts = defaultdict(int)
        type_counts = defaultdict(int)
        severity_counts = defaultdict(int)
        
        for event in events:
            hour = event.time.hour
            hour_counts[hour] += 1
            
            area_key = f"{event.location_lat:.2f},{event.location_lng:.2f}"
            if event.location_name:
                area_key = event.location_name
            elif event.city:
                area_key = event.city
            area_counts[area_key] += 1
            
            type_counts[event.type.value] += 1
            severity_counts[event.severity.value] += 1
        
        peak_hours = AIAnalysisService._identify_peak_hours(hour_counts)
        high_risk_areas = AIAnalysisService._identify_high_risk_areas(area_counts)
        summary = AIAnalysisService._generate_summary(events, hour_counts, type_counts, severity_counts)
        recommendations = AIAnalysisService._generate_recommendations(peak_hours, high_risk_areas, type_counts, severity_counts)
        
        return {
            "summary": summary,
            "peak_hours": peak_hours,
            "high_risk_areas": high_risk_areas,
            "recommendations": recommendations,
            "statistics": {
                "total_events": len(events),
                "by_type": dict(type_counts),
                "by_severity": dict(severity_counts),
                "by_hour": dict(hour_counts)
            }
        }
    
    @staticmethod
    def _identify_peak_hours(hour_counts: Dict[int, int]) -> List[Dict[str, Any]]:
        if not hour_counts:
            return []
        
        max_count = max(hour_counts.values()) if hour_counts else 0
        threshold = max_count * 0.6 if max_count > 0 else 1
        
        peak_hours = []
        for hour, count in sorted(hour_counts.items()):
            if count >= threshold:
                hour_range = AIAnalysisService._get_hour_range(hour)
                peak_hours.append({
                    "hour": hour,
                    "hour_range": hour_range,
                    "count": count,
                    "percentage": round(count / sum(hour_counts.values()) * 100, 1) if sum(hour_counts.values()) > 0 else 0
                })
        
        return peak_hours
    
    @staticmethod
    def _get_hour_range(hour: int) -> str:
        next_hour = (hour + 1) % 24
        return f"{hour:02d}:00 - {next_hour:02d}:00"
    
    @staticmethod
    def _identify_high_risk_areas(area_counts: Dict[str, int]) -> List[Dict[str, Any]]:
        if not area_counts:
            return []
        
        sorted_areas = sorted(area_counts.items(), key=lambda x: x[1], reverse=True)
        total = sum(area_counts.values())
        
        high_risk_areas = []
        for area, count in sorted_areas[:5]:
            high_risk_areas.append({
                "area": area,
                "count": count,
                "percentage": round(count / total * 100, 1) if total > 0 else 0
            })
        
        return high_risk_areas
    
    @staticmethod
    def _generate_summary(
        events: List[TrafficEvent],
        hour_counts: Dict[int, int],
        type_counts: Dict[str, int],
        severity_counts: Dict[str, int]
    ) -> str:
        total_events = len(events)
        
        if total_events == 0:
            return "暂无交通事件数据可供分析。"
        
        earliest = min(e.time for e in events)
        latest = max(e.time for e in events)
        
        summary_parts = [
            f"## 交通事件分析报告\n",
            f"### 总体概况\n",
            f"- **分析时段**: {earliest.strftime('%Y-%m-%d %H:%M')} 至 {latest.strftime('%Y-%m-%d %H:%M')}\n",
            f"- **总事件数**: {total_events} 起\n",
            f"- **事件类型分布**: "
        ]
        
        type_parts = []
        for event_type, count in type_counts.items():
            percentage = round(count / total_events * 100, 1)
            type_parts.append(f"{event_type} {count} 起 ({percentage}%)")
        summary_parts.append("、".join(type_parts) + "\n")
        
        summary_parts.append(f"- **严重程度分布**: ")
        severity_parts = []
        for severity, count in severity_counts.items():
            percentage = round(count / total_events * 100, 1)
            severity_parts.append(f"{severity} {count} 起 ({percentage}%)")
        summary_parts.append("、".join(severity_parts) + "\n\n")
        
        if hour_counts:
            max_hour = max(hour_counts.items(), key=lambda x: x[1])[0]
            summary_parts.append(f"### 时间特征\n")
            summary_parts.append(f"- **高峰时段**: {AIAnalysisService._get_hour_range(max_hour)}\n")
            summary_parts.append(f"- **事件最多时段**: {max_hour:02d}:00 - {(max_hour + 1) % 24:02d}:00，共发生 {hour_counts[max_hour]} 起事件\n\n")
        
        return "".join(summary_parts)
    
    @staticmethod
    def _generate_recommendations(
        peak_hours: List[Dict[str, Any]],
        high_risk_areas: List[Dict[str, Any]],
        type_counts: Dict[str, int],
        severity_counts: Dict[str, int]
    ) -> List[str]:
        recommendations = []
        
        if peak_hours:
            hour_ranges = [ph["hour_range"] for ph in peak_hours[:3]]
            recommendations.append(
                f"**高峰时段建议**: 在 {', '.join(hour_ranges)} 等高峰时段，建议增加交通警力部署，加强交通疏导，提前发布交通预警信息。"
            )
        
        if high_risk_areas:
            areas = [ara["area"] for ara in high_risk_areas[:3]]
            recommendations.append(
                f"**高风险区域建议**: {', '.join(areas)} 等区域事件发生率较高，建议加强巡逻，完善交通标识，优化交通组织。"
            )
        
        accident_count = type_counts.get("事故", 0)
        congestion_count = type_counts.get("拥堵", 0)
        
        if accident_count > congestion_count:
            recommendations.append(
                "**事故预防建议**: 当前事故发生率较高，建议加强交通安全宣传教育，严查交通违法行为，提高道路安全设施标准。"
            )
        elif congestion_count > accident_count:
            recommendations.append(
                "**拥堵缓解建议**: 当前拥堵问题较为突出，建议优化信号配时，实施错峰出行政策，发展公共交通，鼓励绿色出行。"
            )
        
        high_severity = severity_counts.get("高", 0)
        if high_severity > 0:
            recommendations.append(
                "**应急响应建议**: 存在高严重程度事件，建议完善应急预案，加强应急救援力量配置，提高快速处置能力。"
            )
        
        if not recommendations:
            recommendations.append(
                "**综合建议**: 持续监控交通状况，定期分析交通数据，根据实际情况动态调整交通管理策略。"
            )
        
        return recommendations


ai_analysis_service = AIAnalysisService()
