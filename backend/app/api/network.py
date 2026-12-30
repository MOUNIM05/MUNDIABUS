from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Query
from sqlalchemy import exists, func, or_, select

from app.dependencies.auth import AdminUser, CurrentUser, Db
from app.models.entities import Bus, Complaint, Favorite, Line, Schedule, Stop
from app.schemas.contracts import BusIn, LineIn, ScheduleIn, StopIn
from app.services.common import line_access, public, require
from app.services.network import delete_resource, save_bus, save_line, save_schedule, save_stop

router = APIRouter(tags=['network'])


def line_view(db, line, user):
    result = public(line)
    result['stop_count'] = db.scalar(select(func.count()).select_from(Stop).where(Stop.line_id == line.id))
    result['favorite'] = db.get(Favorite, (user.id, line.id)) is not None
    result['bus_id'] = db.scalar(select(Bus.id).where(Bus.line_id == line.id).order_by(Bus.id).limit(1))
    result['buses'] = [{'id': bus.id, 'code': bus.code, 'capacity': bus.capacity, 'passengers': bus.passengers} for bus in db.scalars(select(Bus).where(Bus.line_id == line.id, Bus.status == 'AVAILABLE').order_by(Bus.id))]
    result['next_schedule'] = next_schedule(db, line.id)
    return result


def next_schedule(db, line_id):
    now = datetime.now(ZoneInfo('Africa/Casablanca'))
    schedules = list(db.scalars(select(Schedule).where(Schedule.line_id == line_id, Schedule.direction == 'OUTBOUND')))
    for offset in range(8):
        day = now.date() + timedelta(days=offset)
        for item in sorted(schedules, key=lambda value: value.departure):
            departure = datetime.combine(day, item.departure, tzinfo=now.tzinfo)
            if day.weekday() in item.days and departure >= now:
                return {**public(item), 'departure_at': departure,
                        'arrival_at': datetime.combine(day, item.arrival, tzinfo=now.tzinfo)}
    return None


@router.get('/lines')
def lines(db: Db, user: CurrentUser, search: str = Query('', max_length=100), favorite: bool = False,
          active: bool = False, offset: int = Query(0, ge=0), limit: int = Query(200, ge=1, le=200)):
    query = select(Line).order_by(Line.code)
    if user.role != 'ADMIN' or active:
        query = query.where(Line.status == 'ACTIVE')
    if user.role != 'ADMIN':
        query = query.where(Line.id == user.line_id)
    if search:
        matches_stop = exists(select(Stop.id).where(Stop.line_id == Line.id, Stop.name.ilike(f'%{search}%')))
        query = query.where(or_(Line.name.ilike(f'%{search}%'), Line.code.ilike(f'%{search}%'), matches_stop))
    if favorite:
        query = query.where(Line.id.in_(select(Favorite.line_id).where(Favorite.user_id == user.id)))
    return [line_view(db, line, user) for line in db.scalars(query.offset(offset).limit(limit))]


@router.get('/lines/{line_id}')
def line_detail(line_id: int, db: Db, user: CurrentUser):
    line = line_access(db, line_id, user)
    return {**line_view(db, line, user), 'stops': [public(row) for row in db.scalars(
        select(Stop).where(Stop.line_id == line_id).order_by(Stop.position))]}


@router.post('/lines', status_code=201)
def create_line(data: LineIn, db: Db, user: AdminUser):
    return line_view(db, save_line(db, data), user)


@router.put('/lines/{line_id}')
def update_line(line_id: int, data: LineIn, db: Db, user: AdminUser):
    return line_view(db, save_line(db, data, require(db, Line, line_id)), user)


@router.delete('/lines/{line_id}', status_code=204)
def remove_line(line_id: int, db: Db, user: AdminUser, confirmed: bool = False):
    delete_resource(db, Line, line_id, confirmed)


@router.put('/lines/{line_id}/favorite', status_code=204)
def add_favorite(line_id: int, db: Db, user: CurrentUser):
    line_access(db, line_id, user)
    if not db.get(Favorite, (user.id, line_id)):
        db.add(Favorite(user_id=user.id, line_id=line_id))


@router.delete('/lines/{line_id}/favorite', status_code=204)
def remove_favorite(line_id: int, db: Db, user: CurrentUser):
    line_access(db, line_id, user)
    record = db.get(Favorite, (user.id, line_id))
    if record:
        db.delete(record)


@router.get('/stops')
def stops(db: Db, user: CurrentUser, line_id: int | None = None, search: str = '',
          offset: int = Query(0, ge=0), limit: int = Query(200, ge=1, le=200)):
    query = select(Stop).join(Line).order_by(Stop.line_id, Stop.position)
    if user.role != 'ADMIN':
        query = query.where(Line.status == 'ACTIVE', Line.id == user.line_id)
    if line_id:
        line_access(db, line_id, user)
        query = query.where(Stop.line_id == line_id)
    if search:
        query = query.where(Stop.name.ilike(f'%{search}%'))
    return [public(row) for row in db.scalars(query.offset(offset).limit(limit))]


@router.post('/stops', status_code=201)
def create_stop(data: StopIn, db: Db, user: AdminUser):
    return public(save_stop(db, data))


@router.get('/stops/{stop_id}')
def stop_detail(stop_id: int, db: Db, user: CurrentUser):
    record = require(db, Stop, stop_id)
    line_access(db, record.line_id, user)
    return public(record)


@router.put('/stops/{stop_id}')
def update_stop(stop_id: int, data: StopIn, db: Db, user: AdminUser):
    return public(save_stop(db, data, require(db, Stop, stop_id)))


@router.delete('/stops/{stop_id}', status_code=204)
def remove_stop(stop_id: int, db: Db, user: AdminUser, confirmed: bool = False):
    delete_resource(db, Stop, stop_id, confirmed)


@router.get('/buses')
def buses(db: Db, user: AdminUser, search: str = '', offset: int = Query(0, ge=0), limit: int = Query(200, ge=1, le=200)):
    query = select(Bus).where(or_(Bus.code.ilike(f'%{search}%'), Bus.plate.ilike(f'%{search}%'))).order_by(Bus.code)
    return [public(row) for row in db.scalars(query.offset(offset).limit(limit))]


@router.post('/buses', status_code=201)
def create_bus(data: BusIn, db: Db, user: AdminUser):
    return public(save_bus(db, data))


@router.get('/buses/{bus_id}')
def bus_detail(bus_id: int, db: Db, user: AdminUser):
    return public(require(db, Bus, bus_id))


@router.put('/buses/{bus_id}')
def update_bus(bus_id: int, data: BusIn, db: Db, user: AdminUser):
    return public(save_bus(db, data, require(db, Bus, bus_id)))


@router.delete('/buses/{bus_id}', status_code=204)
def remove_bus(bus_id: int, db: Db, user: AdminUser, confirmed: bool = False):
    delete_resource(db, Bus, bus_id, confirmed)


@router.get('/schedules')
def schedules(db: Db, user: CurrentUser, line_id: int | None = None,
              day: int | None = Query(None, ge=0, le=6), direction: str | None = Query(None, pattern='^(OUTBOUND|RETURN)$'),
              offset: int = Query(0, ge=0), limit: int = Query(200, ge=1, le=200)):
    query = select(Schedule).join(Line).order_by(Schedule.departure)
    if user.role != 'ADMIN':
        query = query.where(Line.status == 'ACTIVE', Line.id == user.line_id)
    if line_id:
        line_access(db, line_id, user)
        query = query.where(Schedule.line_id == line_id)
    if direction:
        query = query.where(Schedule.direction == direction)
    rows = list(db.scalars(query))
    rows = [row for row in rows if day is None or day in row.days]
    return [public(row) for row in rows[offset:offset + limit]]


@router.post('/schedules', status_code=201)
def create_schedule(data: ScheduleIn, db: Db, user: AdminUser):
    return public(save_schedule(db, data))


@router.get('/schedules/{schedule_id}')
def schedule_detail(schedule_id: int, db: Db, user: CurrentUser):
    record = require(db, Schedule, schedule_id)
    line_access(db, record.line_id, user)
    return public(record)


@router.put('/schedules/{schedule_id}')
def update_schedule(schedule_id: int, data: ScheduleIn, db: Db, user: AdminUser):
    return public(save_schedule(db, data, require(db, Schedule, schedule_id)))


@router.delete('/schedules/{schedule_id}', status_code=204)
def remove_schedule(schedule_id: int, db: Db, user: AdminUser, confirmed: bool = False):
    delete_resource(db, Schedule, schedule_id, confirmed)


@router.get('/dashboard', tags=['dashboard'])
def dashboard(db: Db, user: AdminUser):
    def count(model, *criteria):
        return db.scalar(select(func.count()).select_from(model).where(*criteria))
    return {'active_lines': count(Line, Line.status == 'ACTIVE'), 'stops': count(Stop),
            'available_buses': count(Bus, Bus.status == 'AVAILABLE'),
            'maintenance_buses': count(Bus, Bus.status == 'MAINTENANCE'),
            'schedules': count(Schedule), 'open_complaints': count(Complaint, Complaint.status != 'RESOLVED')}
