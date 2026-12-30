from logging.config import fileConfig

from alembic import context

from app.database.session import Base, engine
from app.models import entities  # noqa: F401

if context.config.config_file_name:
    fileConfig(context.config.config_file_name)


def run_migrations():
    with engine.connect() as connection:
        context.configure(connection=connection, target_metadata=Base.metadata, compare_type=True)
        with context.begin_transaction():
            context.run_migrations()


run_migrations()
