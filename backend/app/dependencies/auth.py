from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import decode_token
from app.database.session import get_db
from app.models.entities import AuthSession, User

Db = Annotated[Session, Depends(get_db)]
bearer = HTTPBearer(auto_error=False)


def current_user(db: Db, credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]):
    if credentials is None:
        raise HTTPException(401, 'Authentification requise.', headers={'WWW-Authenticate': 'Bearer'})
    payload = decode_token(credentials.credentials)
    session = db.get(AuthSession, payload['jti'])
    user = db.get(User, int(payload['sub'])) if str(payload['sub']).isdigit() else None
    if not session or session.revoked or not user or not user.active or session.user_id != user.id:
        raise HTTPException(401, 'Session révoquée ou compte inactif.')
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def admin_user(user: CurrentUser):
    if user.role != 'ADMIN':
        raise HTTPException(403, "Cet espace est réservé à l'administration.")
    return user


AdminUser = Annotated[User, Depends(admin_user)]
