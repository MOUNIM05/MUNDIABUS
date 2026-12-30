import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.schema import CreateSchema, DropSchema
from sqlalchemy.pool import StaticPool

os.environ.setdefault('JWT_SECRET', 'mundiabus-tests-only-key-with-at-least-32-characters')
from app.core.config import settings
from app.api.auth import attempts
from app.database.session import Base, get_db
from app.database.seed import seed
from app.main import app


@pytest.fixture
def database():
    postgres = os.environ.get('MUNDIABUS_TEST_POSTGRES') == '1'
    schema = 'test_' + uuid4().hex
    if postgres:
        root_engine = create_engine(settings.database_url)
        with root_engine.begin() as connection:
            connection.execute(CreateSchema(schema))
        engine = root_engine.execution_options(schema_translate_map={None: schema})
    else:
        root_engine = engine = create_engine('sqlite://', connect_args={'check_same_thread': False}, poolclass=StaticPool)
        @event.listens_for(engine, 'connect')
        def foreign_keys(connection, _):
            connection.execute('PRAGMA foreign_keys=ON')
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    with factory.begin() as db:
        seed(db)
    try:
        yield factory
    finally:
        if postgres:
            with root_engine.begin() as connection:
                connection.execute(DropSchema(schema, cascade=True))
        root_engine.dispose()


@pytest.fixture
def client(database):
    def override():
        with database() as db:
            try:
                yield db
                db.commit()
            except Exception:
                db.rollback()
                raise
    attempts.clear()
    app.dependency_overrides[get_db] = override
    with TestClient(app) as result:
        yield result
    app.dependency_overrides.clear()


@pytest.fixture
def headers(client):
    result = {}
    for key, email in [('admin', 'admin@transport.demo.ma'), ('sara', 'sara.bennani@etudiant.demo.ma'), ('yassine', 'yassine.amrani@etudiant.demo.ma')]:
        response = client.post('/api/auth/login', json={'email': email, 'password': 'Campus2026!'})
        assert response.status_code == 200, response.text
        result[key] = {'Authorization': 'Bearer ' + response.json()['access_token']}
    return result
