# Backend image for the Keycloak-enabled develop branch.
FROM python:3.12-slim

# git is needed to clone the upstream repository at build time.
RUN apt-get update \
    && apt-get install -y --no-install-recommends git \
    && rm -rf /var/lib/apt/lists/*

# Clone the develop branch, which contains the Keycloak integration.
WORKDIR /app
RUN git clone --depth 1 --branch develop https://github.com/mmenapace/SomeBankingApp.git repo

WORKDIR /app/repo/backend

# The browser obtains tokens from http://localhost:8080, so the issuer must stay
# that public URL. Inside the Compose network the backend reaches Keycloak as
# http://keycloak:8080, so allow the JWKS location to be overridden separately.
RUN python - <<'PY'
from pathlib import Path

path = Path("auth.py")
source = path.read_text()
old = 'jwks = PyJWKClient(f"{issuer}/protocol/openid-connect/certs")'
new = (
    'jwks_url = os.environ.get("KEYCLOAK_JWKS_URL", f"{issuer}/protocol/openid-connect/certs")\n'
    'jwks = PyJWKClient(jwks_url)'
)
if old not in source:
    raise SystemExit("expected JWKS line not found in auth.py")
path.write_text(source.replace(old, new, 1))
PY

# Install the pinned requirements plus the FastAPI CLI.
RUN pip install --no-cache-dir -r requirements.txt "fastapi[standard]"

EXPOSE 8000

CMD ["fastapi", "run", "main.py", "--host", "0.0.0.0", "--port", "8000"]
