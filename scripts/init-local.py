"""Génère une configuration locale ; ne remplace jamais un .env existant."""
from pathlib import Path
import secrets

root = Path(__file__).resolve().parents[1]
local = root / '.local' / 'postgres'
local.mkdir(parents=True, exist_ok=True)
env_file = root / '.env'
if not env_file.exists():
    password = secrets.token_hex(20)
    env_file.write_text(
        f'DATABASE_URL=postgresql+psycopg2://mundia:{password}@localhost:55432/mundiabus\n'
        f'POSTGRES_USER=mundia\nPOSTGRES_PASSWORD={password}\nPOSTGRES_DB=mundiabus\n'
        f'JWT_SECRET={secrets.token_hex(32)}\nTOKEN_MINUTES=60\nDEMO_MODE=true\n', encoding='utf-8')
    (local / 'password.txt').write_text(password, encoding='utf-8')
    print('Configuration locale créée sur F: (secrets non affichés).')
else:
    print('.env existant conservé.')
