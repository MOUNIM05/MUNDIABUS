from collections import defaultdict, deque
from time import monotonic

from fastapi import APIRouter, HTTPException, Request, Response
from sqlalchemy import select

from app.core.security import DUMMY_HASH, decode_token, issue_token, verify_password
from app.dependencies.auth import CurrentUser, Db
from app.models.entities import AuthSession, User
from app.schemas.contracts import ForgotPassword, Login, TokenOut, UserOut

router = APIRouter(tags=['auth'])
attempts: dict[str, deque] = defaultdict(deque)


@router.post('/auth/login', response_model=TokenOut)
def login(data: Login, db: Db, request: Request, response: Response):
    key = request.client.host if request.client else 'local'
    queue = attempts[key]
    now = monotonic()
    while queue and queue[0] < now - 60:
        queue.popleft()
    if len(queue) >= 10:
        raise HTTPException(429, 'Trop de tentatives. Réessayez dans une minute.')
    queue.append(now)
    user = db.scalar(select(User).where(User.email == str(data.email).lower()))
    valid = verify_password(data.password, user.password_hash if user else DUMMY_HASH)
    if not user or not valid or not user.active:
        raise HTTPException(401, 'Adresse e-mail ou mot de passe incorrect.')
    token, expiry = issue_token(db, user)
    response.headers['Cache-Control'] = 'no-store'
    return {'access_token': token, 'expires_at': expiry, 'user': user}


@router.get('/users/me', response_model=UserOut, tags=['users'])
def me(user: CurrentUser):
    return user


@router.post('/auth/logout', status_code=204)
def logout(db: Db, user: CurrentUser, request: Request):
    payload = decode_token(request.headers['authorization'].split(' ', 1)[1])
    db.get(AuthSession, payload['jti']).revoked = True


@router.post('/auth/forgot-password')
def forgot_password(data: ForgotPassword):
    return {'message': "Demande enregistrée en démonstration. Aucun e-mail réel n'est envoyé.", 'simulated': True}
