from fastapi import APIRouter, HTTPException
from pydantic import EmailStr, Field
from sqlalchemy import delete, select

from app.core.security import hasher
from app.dependencies.auth import AdminUser, Db
from app.models.entities import Favorite, Line, Notification, User
from app.schemas.contracts import Input, UserOut
from app.services.common import require

router = APIRouter(prefix='/students', tags=['students'])

class StudentInput(Input):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    student_number: str = Field(min_length=2, max_length=30)
    program: str = Field(min_length=2, max_length=100)
    line_id: int = Field(gt=0)

class StudentCreate(StudentInput):
    password: str = Field(min_length=10, max_length=128)

def student_record(db, student_id):
    row = require(db, User, student_id)
    if row.role != 'STUDENT':
        raise HTTPException(404, 'Étudiant introuvable.')
    return row

def assigned_line(db, line_id):
    line = require(db, Line, line_id)
    if line.status != 'ACTIVE':
        raise HTTPException(409, 'Choisissez une ligne active.')
    return line

@router.get('', response_model=list[UserOut])
def students(db: Db, user: AdminUser):
    return list(db.scalars(select(User).where(User.role == 'STUDENT').order_by(User.full_name)))

@router.get('/{student_id}', response_model=UserOut)
def student_detail(student_id: int, db: Db, user: AdminUser):
    return student_record(db, student_id)

@router.post('', status_code=201, response_model=UserOut)
def create_student(data: StudentCreate, db: Db, user: AdminUser):
    assigned_line(db, data.line_id)
    values = data.model_dump(exclude={'password'})
    values['email'] = str(data.email).lower()
    row = User(**values, role='STUDENT', password_hash=hasher.hash(data.password))
    db.add(row)
    db.flush()
    return row

@router.put('/{student_id}', response_model=UserOut)
def update_student(student_id: int, data: StudentInput, db: Db, user: AdminUser):
    row = student_record(db, student_id)
    line = assigned_line(db, data.line_id)
    changed = row.line_id != line.id
    for key, value in data.model_dump().items():
        setattr(row, key, str(value).lower() if key == 'email' else value)
    if changed:
        db.execute(delete(Favorite).where(Favorite.user_id == row.id, Favorite.line_id != line.id))
        db.add(Notification(user_id=row.id, title='Votre trajet a changé', message=f'Votre nouvelle ligne : {line.code} · {line.name}.'))
    db.flush()
    return row
