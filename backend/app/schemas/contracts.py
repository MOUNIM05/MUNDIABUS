from datetime import date, datetime, time
from typing import Literal
from zoneinfo import ZoneInfo

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator


class Input(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)


class Login(Input):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=False)
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class ForgotPassword(Input):
    email: EmailStr


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: str
    full_name: str
    role: Literal['STUDENT', 'ADMIN']
    student_number: str | None
    program: str
    line_id: int | None


class TokenOut(BaseModel):
    access_token: str
    token_type: str = 'bearer'
    expires_at: datetime
    user: UserOut


class LineIn(Input):
    code: str = Field(min_length=2, max_length=12, pattern=r'^[A-Z0-9-]+$')
    name: str = Field(min_length=2, max_length=100)
    terminus: str = Field(default='Campus Mundiapolis', min_length=2, max_length=100)
    status: Literal['ACTIVE', 'DRAFT'] = 'ACTIVE'
    bus_id: int | None = Field(default=None, gt=0)


class StopIn(Input):
    name: str = Field(min_length=2, max_length=100)
    line_id: int = Field(gt=0)
    position: int = Field(gt=0)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class BusIn(Input):
    code: str = Field(min_length=2, max_length=20)
    plate: str = Field(min_length=2, max_length=30)
    capacity: int = Field(gt=0, le=100)
    passengers: int | None = Field(default=None, ge=0, le=100)
    line_id: int | None = Field(default=None, gt=0)
    status: Literal['AVAILABLE', 'MAINTENANCE'] = 'AVAILABLE'

    @model_validator(mode='after')
    def maintenance(self):
        if self.passengers is not None and self.passengers > self.capacity:
            raise ValueError('Le nombre de passagers ne peut pas dépasser la capacité.')
        if self.status == 'MAINTENANCE' and self.passengers not in (None, 0):
            raise ValueError('Un bus en maintenance ne transporte pas de passagers.')
        if self.status == 'MAINTENANCE' and self.line_id:
            raise ValueError('Un bus en maintenance ne peut pas être affecté.')
        return self


class ScheduleIn(Input):
    line_id: int = Field(gt=0)
    bus_id: int = Field(gt=0)
    departure: time
    arrival: time
    days: list[int] = Field(min_length=1, max_length=7)
    direction: Literal['OUTBOUND', 'RETURN'] = 'OUTBOUND'

    @field_validator('days')
    @classmethod
    def valid_days(cls, value):
        if len(set(value)) != len(value) or any(day < 0 or day > 6 for day in value):
            raise ValueError('Jours uniques entre 0 (lundi) et 6 (dimanche).')
        return sorted(value)

    @model_validator(mode='after')
    def coherent_times(self):
        if self.arrival <= self.departure:
            raise ValueError("L'arrivée doit suivre le départ le même jour.")
        if self.departure.second or self.arrival.second or self.departure.microsecond or self.arrival.microsecond or self.departure.tzinfo or self.arrival.tzinfo:
            raise ValueError('Heures locales HH:MM sans secondes ni fuseau.')
        return self


class ComplaintIn(Input):
    line_id: int = Field(gt=0)
    category: Literal['Retard au départ', 'Information sur un arrêt', 'Confort', 'Autre']
    incident_date: date
    subject: str = Field(min_length=3, max_length=120)
    description: str = Field(min_length=10, max_length=1000)

    @field_validator('incident_date')
    @classmethod
    def past_date(cls, value):
        if value > datetime.now(ZoneInfo('Africa/Casablanca')).date():
            raise ValueError("La date de l'incident ne peut pas être future.")
        return value


class ComplaintUpdate(Input):
    status: Literal['IN_PROGRESS', 'RESOLVED']
    response: str = Field(min_length=5, max_length=2000)


class AnnouncementIn(Input):
    title: str = Field(min_length=3, max_length=120)
    message: str = Field(min_length=10, max_length=2000)
    line_id: int | None = Field(default=None, gt=0)
    level: Literal['INFO', 'IMPORTANT'] = 'INFO'
    status: Literal['DRAFT', 'PUBLISHED'] = 'DRAFT'


class SimulationIn(Input):
    line_id: int = Field(gt=0)
    bus_id: int = Field(gt=0)
    duration_seconds: int = Field(default=120, ge=30, le=3600)


class ReadUpdate(Input):
    read: bool = True
