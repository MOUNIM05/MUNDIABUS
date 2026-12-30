"""Crée la base locale si nécessaire, puis applique Alembic et le seed."""
from pathlib import Path
import subprocess
import sys

from sqlalchemy import create_engine, text
from psycopg2 import sql

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'backend'))
from app.core.config import settings
from sqlalchemy.engine import make_url

url = make_url(settings.database_url)
if url.get_backend_name() == 'postgresql':
    admin = create_engine(url.set(database='template1'), isolation_level='AUTOCOMMIT')
    with admin.connect() as connection:
        exists = connection.scalar(text('SELECT 1 FROM pg_database WHERE datname = :name'), {'name': url.database})
        if not exists:
            cursor = connection.connection.cursor()
            cursor.execute(sql.SQL('CREATE DATABASE {}').format(sql.Identifier(url.database)))
            cursor.close()
            print('Base de développement créée.')
    admin.dispose()
subprocess.run([sys.executable, '-m', 'alembic', 'upgrade', 'head'], cwd=root / 'backend', check=True)
subprocess.run([sys.executable, '-m', 'app.database.seed'], cwd=root / 'backend', check=True)
