from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError, OperationalError

from app.api import auth, community, network, simulation, students
from app.core.config import settings
from app.dependencies.auth import Db

app = FastAPI(title='MUNDIABUS', version='1.0.0', description='Transport universitaire · réseau fictif de démonstration')
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins.split(','),
                   allow_credentials=False, allow_methods=['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
                   allow_headers=['Authorization', 'Content-Type'])
for router in (auth.router, network.router, community.router, simulation.router, students.router):
    app.include_router(router, prefix='/api')


@app.exception_handler(IntegrityError)
async def integrity_error(request: Request, error: IntegrityError):
    return JSONResponse(status_code=409, content={'detail': 'Conflit : identifiant déjà utilisé ou dépendance existante.'})


@app.exception_handler(OperationalError)
async def service_error(request: Request, error: OperationalError):
    return JSONResponse(status_code=503, content={'detail': 'Service de données momentanément indisponible.'})


@app.middleware('http')
async def privacy_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers['X-Content-Type-Options'] = 'nosniff'
    if request.url.path.startswith('/api'):
        response.headers['Cache-Control'] = 'no-store'
    return response


@app.get('/health', tags=['health'])
def health(db: Db):
    db.execute(text('SELECT 1'))
    return {'status': 'ok', 'database': 'ok', 'demo': settings.demo_mode}
