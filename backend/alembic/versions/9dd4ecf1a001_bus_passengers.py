from alembic import op
import sqlalchemy as sa

revision = '9dd4ecf1a001'
down_revision = '53e8ee73a71e'
branch_labels = None
depends_on = None

def upgrade():
    with op.batch_alter_table('buses') as batch:
        batch.add_column(sa.Column('passengers', sa.Integer(), nullable=True))
        batch.create_check_constraint('bus_passengers_capacity', 'passengers IS NULL OR (passengers >= 0 AND passengers <= capacity)')

def downgrade():
    with op.batch_alter_table('buses') as batch:
        batch.drop_constraint('bus_passengers_capacity', type_='check')
        batch.drop_column('passengers')
