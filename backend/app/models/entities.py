from datetime import date, datetime, time, timezone

from sqlalchemy import Boolean, CheckConstraint, Date, DateTime, ForeignKey, Integer, JSON, String, Text, Time, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database.session import Base


def utcnow():
    return datetime.now(timezone.utc)


class Record:
    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class User(Record, Base):
    __tablename__ = 'users'
    __table_args__ = (CheckConstraint("role IN ('STUDENT','ADMIN')", name='user_role'),)
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    full_name: Mapped[str] = mapped_column(String(100))
    role: Mapped[str] = mapped_column(String(12))
    student_number: Mapped[str | None] = mapped_column(String(30), unique=True)
    program: Mapped[str] = mapped_column(String(100), default='Génie informatique')
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    line_id: Mapped[int | None] = mapped_column(ForeignKey('lines.id', ondelete='SET NULL'))


class AuthSession(Base):
    __tablename__ = 'auth_sessions'
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'), index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    revoked: Mapped[bool] = mapped_column(Boolean, default=False)


class Line(Record, Base):
    __tablename__ = 'lines'
    __table_args__ = (CheckConstraint("status IN ('ACTIVE','DRAFT')", name='line_status'),)
    code: Mapped[str] = mapped_column(String(12), unique=True)
    name: Mapped[str] = mapped_column(String(100))
    terminus: Mapped[str] = mapped_column(String(100), default='Campus Mundiapolis')
    status: Mapped[str] = mapped_column(String(12), default='ACTIVE')


class Stop(Record, Base):
    __tablename__ = 'stops'
    __table_args__ = (
        UniqueConstraint('line_id', 'position', name='stop_order_unique'),
        CheckConstraint('position > 0', name='stop_position_positive'),
        CheckConstraint('latitude BETWEEN -90 AND 90', name='stop_latitude'),
        CheckConstraint('longitude BETWEEN -180 AND 180', name='stop_longitude'),
    )
    name: Mapped[str] = mapped_column(String(100))
    line_id: Mapped[int] = mapped_column(ForeignKey('lines.id', ondelete='CASCADE'), index=True)
    position: Mapped[int] = mapped_column(Integer)
    latitude: Mapped[float]
    longitude: Mapped[float]


class Bus(Record, Base):
    __tablename__ = 'buses'
    __table_args__ = (CheckConstraint('capacity > 0', name='bus_positive_capacity'),
                      CheckConstraint('passengers IS NULL OR (passengers >= 0 AND passengers <= capacity)', name='bus_passengers_capacity'),
                      CheckConstraint("status IN ('AVAILABLE','MAINTENANCE')", name='bus_status'),
                      CheckConstraint("status != 'MAINTENANCE' OR line_id IS NULL", name='maintenance_unassigned'))
    code: Mapped[str] = mapped_column(String(20), unique=True)
    plate: Mapped[str] = mapped_column(String(30), unique=True)
    capacity: Mapped[int] = mapped_column(Integer)
    passengers: Mapped[int | None] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(String(16), default='AVAILABLE')
    line_id: Mapped[int | None] = mapped_column(ForeignKey('lines.id', ondelete='SET NULL'), index=True)


class Schedule(Record, Base):
    __tablename__ = 'schedules'
    __table_args__ = (CheckConstraint('arrival > departure', name='schedule_time_order'),
                      CheckConstraint("direction IN ('OUTBOUND','RETURN')", name='schedule_direction'))
    line_id: Mapped[int] = mapped_column(ForeignKey('lines.id', ondelete='CASCADE'), index=True)
    bus_id: Mapped[int] = mapped_column(ForeignKey('buses.id', ondelete='RESTRICT'), index=True)
    departure: Mapped[time] = mapped_column(Time)
    arrival: Mapped[time] = mapped_column(Time)
    days: Mapped[list[int]] = mapped_column(JSON)
    direction: Mapped[str] = mapped_column(String(12), default='OUTBOUND')


class Complaint(Record, Base):
    __tablename__ = 'complaints'
    __table_args__ = (CheckConstraint("status IN ('NEW','IN_PROGRESS','RESOLVED')", name='complaint_status'),)
    reference: Mapped[str] = mapped_column(String(30), unique=True)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id', ondelete='RESTRICT'), index=True)
    line_id: Mapped[int | None] = mapped_column(ForeignKey('lines.id', ondelete='SET NULL'), index=True)
    category: Mapped[str] = mapped_column(String(40))
    incident_date: Mapped[date] = mapped_column(Date)
    subject: Mapped[str] = mapped_column(String(120))
    description: Mapped[str] = mapped_column(String(1000))
    status: Mapped[str] = mapped_column(String(16), default='NEW')
    response: Mapped[str | None] = mapped_column(Text)
    responded_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Announcement(Record, Base):
    __tablename__ = 'announcements'
    __table_args__ = (CheckConstraint("status IN ('DRAFT','PUBLISHED')", name='announcement_status'),
                      CheckConstraint("level IN ('INFO','IMPORTANT')", name='announcement_level'))
    title: Mapped[str] = mapped_column(String(120))
    message: Mapped[str] = mapped_column(String(2000))
    line_id: Mapped[int | None] = mapped_column(ForeignKey('lines.id', ondelete='SET NULL'), index=True)
    level: Mapped[str] = mapped_column(String(16), default='INFO')
    status: Mapped[str] = mapped_column(String(16), default='DRAFT')
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Notification(Record, Base):
    __tablename__ = 'notifications'
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'), index=True)
    title: Mapped[str] = mapped_column(String(120))
    message: Mapped[str] = mapped_column(Text)
    read: Mapped[bool] = mapped_column(Boolean, default=False)
    announcement_id: Mapped[int | None] = mapped_column(ForeignKey('announcements.id', ondelete='CASCADE'))
    complaint_id: Mapped[int | None] = mapped_column(ForeignKey('complaints.id', ondelete='CASCADE'))


class Favorite(Base):
    __tablename__ = 'favorites'
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'), primary_key=True)
    line_id: Mapped[int] = mapped_column(ForeignKey('lines.id', ondelete='CASCADE'), primary_key=True)


class Simulation(Record, Base):
    __tablename__ = 'simulations'
    __table_args__ = (UniqueConstraint('line_id', name='simulation_line_unique'),
                      CheckConstraint('duration_seconds > 0', name='simulation_duration'))
    line_id: Mapped[int] = mapped_column(ForeignKey('lines.id', ondelete='CASCADE'))
    bus_id: Mapped[int] = mapped_column(ForeignKey('buses.id', ondelete='RESTRICT'))
    active: Mapped[bool] = mapped_column(Boolean, default=False)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    duration_seconds: Mapped[int] = mapped_column(Integer, default=120)
