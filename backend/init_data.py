from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models.user import User
from app.models.event import TrafficEvent, EventType, Severity
from app.utils.security import get_password_hash


def init_sample_data():
    db: Session = SessionLocal()
    
    try:
        print("开始初始化示例数据...")
        
        existing_user = db.query(User).filter(User.username == "admin").first()
        if not existing_user:
            print("创建示例用户...")
            sample_user = User(
                username="admin",
                email="admin@example.com",
                full_name="管理员",
                hashed_password=get_password_hash("admin123")
            )
            db.add(sample_user)
            db.commit()
            db.refresh(sample_user)
            print(f"用户创建成功: {sample_user.username}")
        else:
            sample_user = existing_user
            print(f"用户已存在: {sample_user.username}")
        
        event_count = db.query(TrafficEvent).count()
        if event_count == 0:
            print("创建示例交通事件数据...")
            
            base_date = datetime.now()
            sample_events = [
                {"type": EventType.ACCIDENT, "lat": 39.9042, "lng": 116.4074, "name": "天安门广场", "city": "北京", "hours": -2, "severity": Severity.HIGH, "desc": "多车追尾事故，造成2人受伤"},
                {"type": EventType.CONGESTION, "lat": 39.9142, "lng": 116.4174, "name": "王府井大街", "city": "北京", "hours": -1, "severity": Severity.MEDIUM, "desc": "节假日人流量大，交通拥堵"},
                {"type": EventType.ACCIDENT, "lat": 39.9242, "lng": 116.3974, "name": "西单商业街", "city": "北京", "hours": -3, "severity": Severity.LOW, "desc": "轻微剐蹭事故，已协商处理"},
                {"type": EventType.CONGESTION, "lat": 39.9092, "lng": 116.4274, "name": "东单路口", "city": "北京", "hours": -4, "severity": Severity.HIGH, "desc": "早晚高峰，严重拥堵"},
                {"type": EventType.ACCIDENT, "lat": 39.8942, "lng": 116.4024, "name": "前门大街", "city": "北京", "hours": -5, "severity": Severity.MEDIUM, "desc": "电动车与汽车碰撞"},
                
                {"type": EventType.ACCIDENT, "lat": 31.2304, "lng": 121.4737, "name": "人民广场", "city": "上海", "hours": -1, "severity": Severity.HIGH, "desc": "重大交通事故，多人受伤"},
                {"type": EventType.CONGESTION, "lat": 31.2404, "lng": 121.4837, "name": "南京路步行街", "city": "上海", "hours": -2, "severity": Severity.MEDIUM, "desc": "游客众多，交通拥堵"},
                {"type": EventType.ACCIDENT, "lat": 31.2204, "lng": 121.4637, "name": "外滩", "city": "上海", "hours": -3, "severity": Severity.LOW, "desc": "轻微追尾事故"},
                {"type": EventType.CONGESTION, "lat": 31.2504, "lng": 121.4937, "name": "陆家嘴金融区", "city": "上海", "hours": -4, "severity": Severity.HIGH, "desc": "早高峰，严重拥堵"},
                
                {"type": EventType.ACCIDENT, "lat": 23.1291, "lng": 113.2644, "name": "天河体育中心", "city": "广州", "hours": -1, "severity": Severity.MEDIUM, "desc": "两车相撞，无人受伤"},
                {"type": EventType.CONGESTION, "lat": 23.1391, "lng": 113.2744, "name": "珠江新城", "city": "广州", "hours": -2, "severity": Severity.HIGH, "desc": "晚高峰，交通瘫痪"},
                {"type": EventType.ACCIDENT, "lat": 23.1191, "lng": 113.2544, "name": "北京路步行街", "city": "广州", "hours": -3, "severity": Severity.LOW, "desc": "行人与电动车刮擦"},
                
                {"type": EventType.CONGESTION, "lat": 22.5431, "lng": 114.0579, "name": "福田CBD", "city": "深圳", "hours": -1, "severity": Severity.HIGH, "desc": "早高峰，严重拥堵"},
                {"type": EventType.ACCIDENT, "lat": 22.5531, "lng": 114.0679, "name": "华强北", "city": "深圳", "hours": -2, "severity": Severity.MEDIUM, "desc": "多车连环追尾"},
                {"type": EventType.CONGESTION, "lat": 22.5331, "lng": 114.0479, "name": "南山科技园", "city": "深圳", "hours": -3, "severity": Severity.MEDIUM, "desc": "上下班高峰，交通拥堵"},
            ]
            
            for i, event_data in enumerate(sample_events):
                event_time = base_date + timedelta(hours=event_data["hours"])
                
                if i % 3 == 0:
                    event_time = event_time - timedelta(days=1)
                elif i % 5 == 0:
                    event_time = event_time - timedelta(days=2)
                
                event = TrafficEvent(
                    type=event_data["type"],
                    location_lat=event_data["lat"],
                    location_lng=event_data["lng"],
                    location_name=event_data["name"],
                    city=event_data["city"],
                    time=event_time,
                    severity=event_data["severity"],
                    description=event_data["desc"]
                )
                db.add(event)
            
            db.commit()
            print(f"成功创建 {len(sample_events)} 条示例事件数据")
        else:
            print(f"数据库中已有 {event_count} 条事件数据")
        
        print("\n示例数据初始化完成！")
        print("\n测试账号:")
        print("  用户名: admin")
        print("  密码: admin123")
        
    except Exception as e:
        print(f"初始化数据时出错: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    from app.models import user, event
    from app.database import Base
    
    Base.metadata.create_all(bind=engine)
    init_sample_data()
