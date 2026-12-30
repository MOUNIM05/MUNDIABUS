from datetime import datetime, timedelta, timezone
from uuid import uuid4

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from fastapi import HTTPException

from app.core.config import settings
from app.models.entities import AuthSession

hasher = PasswordHasher(time_cost=2, memory_cost=19456, parallelism=1)
DUMMY_HASH = hasher.hash('uncompte-inexistant')


def verify_password(password: str, hashed: str) -> bool:
    try:
        return hasher.verify(hashed, password)
    except (VerificationError, InvalidHashError):
        return False


def issue_token(db, user):
    now = datetime.now(timezone.utc)
    expiry = now + timedelta(minutes=settings.token_minutes)
    session_id = uuid4().hex
    db.add(AuthSession(id=session_id, user_id=user.id, expires_at=expiry))
    token = jwt.encode({'sub': str(user.id), 'jti': session_id, 'iat': now, 'exp': expiry,
                        'iss': 'mundiabus', 'aud': 'mundiabus-mobile'}, settings.jwt_secret, algorithm='HS256')
    return token, expiry


def decode_token(token: str):
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=['HS256'], audience='mundiabus-mobile',
                          issuer='mundiabus', options={'require': ['sub', 'jti', 'exp', 'iat']})
    except jwt.InvalidTokenError:
        raise HTTPException(401, 'Session expirée ou invalide.', headers={'WWW-Authenticate': 'Bearer'})
