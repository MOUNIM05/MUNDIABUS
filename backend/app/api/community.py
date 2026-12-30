from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import select

from app.dependencies.auth import AdminUser, CurrentUser, Db
from app.models.entities import Announcement, Complaint, Notification, User
from app.schemas.contracts import AnnouncementIn, ComplaintIn, ComplaintUpdate, ReadUpdate
from app.services.common import line_access, public, require
from app.services.community import audience, complaint_access, save_announcement

router = APIRouter(tags=['community'])


def complaint_view(db, record, user):
    result = public(record)
    if user.role == 'ADMIN':
        result['student_name'] = require(db, User, record.user_id).full_name
    return result


@router.get('/complaints')
def complaints(db: Db, user: CurrentUser, status: str | None = Query(None, pattern='^(NEW|IN_PROGRESS|RESOLVED)$'),
               search: str = '', offset: int = Query(0, ge=0), limit: int = Query(200, ge=1, le=200)):
    query = select(Complaint).order_by(Complaint.created_at.desc())
    if user.role != 'ADMIN':
        query = query.where(Complaint.user_id == user.id)
    if status:
        query = query.where(Complaint.status == status)
    if search:
        query = query.where(Complaint.subject.ilike(f'%{search}%') | Complaint.reference.ilike(f'%{search}%'))
    return [complaint_view(db, row, user) for row in db.scalars(query.offset(offset).limit(limit))]


@router.post('/complaints', status_code=201)
def create_complaint(data: ComplaintIn, db: Db, user: CurrentUser):
    if user.role != 'STUDENT':
        raise HTTPException(403, 'La création de réclamation est réservée aux étudiants.')
    line_access(db, data.line_id, user)
    record = Complaint(**data.model_dump(), user_id=user.id, reference='REC-' + uuid4().hex[:12].upper())
    db.add(record)
    db.flush()
    return public(record)


@router.get('/complaints/{complaint_id}')
def complaint_detail(complaint_id: int, db: Db, user: CurrentUser):
    return complaint_view(db, complaint_access(db, complaint_id, user), user)


@router.put('/complaints/{complaint_id}')
def answer_complaint(complaint_id: int, data: ComplaintUpdate, db: Db, user: AdminUser):
    record = complaint_access(db, complaint_id, user)
    if record.status == 'RESOLVED':
        raise HTTPException(409, 'Ce dossier est déjà traité.')
    record.status, record.response = data.status, data.response
    record.responded_at = datetime.now(timezone.utc)
    db.add(Notification(user_id=record.user_id, title='Votre réclamation a une réponse',
                        message=f'{record.reference} · {data.response}', complaint_id=record.id))
    db.flush()
    return public(record)


@router.get('/announcements')
def announcements(db: Db, user: CurrentUser, offset: int = Query(0, ge=0), limit: int = Query(200, ge=1, le=200)):
    rows = db.scalars(select(Announcement).order_by(Announcement.created_at.desc()))
    visible = [public(row) for row in rows if audience(db, row, user)]
    return visible[offset:offset + limit]


@router.get('/announcements/{announcement_id}')
def announcement_detail(announcement_id: int, db: Db, user: CurrentUser):
    record = require(db, Announcement, announcement_id)
    if not audience(db, record, user):
        raise HTTPException(404, 'Annonce introuvable.')
    return public(record)


@router.post('/announcements', status_code=201)
def create_announcement(data: AnnouncementIn, db: Db, user: AdminUser):
    return public(save_announcement(db, data))


@router.put('/announcements/{announcement_id}')
def edit_announcement(announcement_id: int, data: AnnouncementIn, db: Db, user: AdminUser):
    return public(save_announcement(db, data, require(db, Announcement, announcement_id)))


@router.delete('/announcements/{announcement_id}', status_code=204)
def remove_announcement(announcement_id: int, db: Db, user: AdminUser, confirmed: bool = False):
    if not confirmed:
        raise HTTPException(409, 'Confirmation de suppression requise.')
    db.delete(require(db, Announcement, announcement_id))


@router.get('/notifications')
def notifications(db: Db, user: CurrentUser, unread: bool = False,
                  offset: int = Query(0, ge=0), limit: int = Query(200, ge=1, le=200)):
    query = select(Notification).where(Notification.user_id == user.id).order_by(Notification.created_at.desc())
    if unread:
        query = query.where(Notification.read.is_(False))
    rows = []
    for row in db.scalars(query):
        announcement = db.get(Announcement, row.announcement_id) if row.announcement_id else None
        if announcement is None or audience(db, announcement, user):
            rows.append(public(row))
    return rows[offset:offset + limit]


@router.patch('/notifications/{notification_id}')
def read_notification(notification_id: int, data: ReadUpdate, db: Db, user: CurrentUser):
    record = require(db, Notification, notification_id)
    announcement = db.get(Announcement, record.announcement_id) if record.announcement_id else None
    if record.user_id != user.id or (announcement is not None and not audience(db, announcement, user)):
        raise HTTPException(404, 'Notification introuvable.')
    record.read = data.read
    return public(record)
