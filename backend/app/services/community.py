from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy import or_, select

from app.models.entities import Announcement, Complaint, Favorite, Notification, User
from app.services.common import require


def audience(db, announcement, user):
    return (user.role == 'ADMIN' or (announcement.status == 'PUBLISHED' and
            (announcement.line_id is None or user.line_id == announcement.line_id)))


def save_announcement(db, data, record=None):
    if data.line_id:
        from app.models.entities import Line
        require(db, Line, data.line_id)
    record = record or Announcement()
    old = (record.status, record.title, record.message, record.line_id, record.level) if record.id else None
    for key, value in data.model_dump().items():
        setattr(record, key, value)
    changed = old != (record.status, record.title, record.message, record.line_id, record.level)
    db.add(record)
    db.flush()
    if changed:
        # Une modification d'audience retire les anciennes notifications pour éviter une fuite.
        from sqlalchemy import delete
        db.execute(delete(Notification).where(Notification.announcement_id == record.id))
    if record.status == 'PUBLISHED' and changed:
        record.published_at = datetime.now(timezone.utc)
        query = select(User).where(User.active.is_(True), User.role == 'STUDENT')
        if record.line_id:
            query = query.where(User.line_id == record.line_id)
        for student in db.scalars(query):
            db.add(Notification(user_id=student.id, title=record.title, message=record.message, announcement_id=record.id))
    db.flush()
    return record


def complaint_access(db, complaint_id, user):
    record = require(db, Complaint, complaint_id)
    if user.role != 'ADMIN' and record.user_id != user.id:
        raise HTTPException(404, 'Dossier introuvable.')
    return record
