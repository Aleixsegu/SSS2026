# Lab 7 — Keycloak Authentication for the Banking App

[Back to the Keycloak notes](../README.md)

The banking application from
[`mmenapace/SomeBankingApp`](https://github.com/mmenapace/SomeBankingApp) on the
`develop` branch, run with Docker Compose together with a local **Keycloak**
instance. The browser authenticates against Keycloak with the OIDC
authorization-code flow and PKCE, and the FastAPI backend validates the bearer
tokens against Keycloak's public keys.

This folder is self-contained: it does not modify any previous exercise.

## Requirements

- Docker Engine or Docker Desktop installed and running.
- Docker Compose v2.
- Ports `8080` (Keycloak), `8000` (backend) and `4200` (frontend) free on the
  host.
- Internet access during the build (to clone the `develop` branch and install
  dependencies).

## Structure

```text
lab7/
├── .env.example             # template for the Keycloak admin credentials
├── .env                     # local password (ignored by Git)
├── .gitignore               # excludes .env
├── docker-compose.yaml      # keycloak + backend + frontend
├── backend/
│   └── Dockerfile           # python:3.12-slim + cloned develop backend
├── frontend/
│   └── Dockerfile           # node:22-alpine + cloned develop frontend
├── keycloak/
│   └── banking-realm.json   # realm imported by Keycloak at first start
└── README.md
```

## Environment file

Copy the template and choose a local administrator password:

```bash
cp .env.example .env
```

```dotenv
KEYCLOAK_ADMIN_USER=admin
KEYCLOAK_ADMIN_PASSWORD=your-local-password
```

Compose reads `lab7/.env` automatically. The file is listed in `.gitignore`, so
the password is not committed.

> In the current `develop` branch the reference file is `.env.example` at the
> repository root. The PDF's `/keycloak/.env.example` is its earlier location.

## Build

From this folder (`10-keycloak/lab7`):

```bash
docker build -t sss2026-banking-backend:keycloak ./backend
docker build -t sss2026-banking-frontend:keycloak ./frontend
```

Both Dockerfiles clone the upstream repository at build time with
`git clone --depth 1 --branch develop …`; no application source is vendored in
this repository.

## Run

```bash
docker compose up -d
docker compose ps
docker compose logs -f keycloak
```

On the first start Keycloak creates the database, imports
`keycloak/banking-realm.json` and creates the bootstrap administrator from
`.env`. Wait for:

```text
Realm 'banking' imported
Import finished successfully
Keycloak 26.3.5 … started
```

Open:

| Service              | URL                            |
| -------------------- | ------------------------------ |
| Banking frontend     | <http://localhost:4200>        |
| Keycloak admin       | <http://localhost:8080/admin>  |
| Backend API docs     | <http://127.0.0.1:8000/docs>   |
| OIDC discovery       | <http://localhost:8080/realms/banking/.well-known/openid-configuration> |

Log in to the admin console with the `KEYCLOAK_ADMIN_USER` and
`KEYCLOAK_ADMIN_PASSWORD` from `.env`. Keycloak creates this account as a
temporary bootstrap administrator; for a real deployment, create a permanent
administrator and delete the temporary one, as the console itself recommends.

## Add a user to the banking realm

In the admin console switch from the **master** realm to **banking**, open
**Users → Add user**, create a user (for example `lab7user`) and set a password
under **Credentials**. Mark the email as verified so the dashboard can match a
banking customer.

The same operation can be done through the admin REST API. First obtain an
administrator token from the master realm:

```bash
curl -s -X POST http://localhost:8080/realms/master/protocol/openid-connect/token \
  -d grant_type=password -d client_id=admin-cli \
  -d username=admin -d password="$KEYCLOAK_ADMIN_PASSWORD"
```

Then `POST /admin/realms/banking/users` with the user representation and
`PUT /admin/realms/banking/users/{id}/reset-password` to set the password.

## Log in to the services

Open **http://localhost:4200**. The Angular app redirects to the Keycloak login
page for the `banking` realm. Use the user created above. After the redirect
back, the application opens `/dashboard` with the user's session.

The local realm allows self-registration as well, so the **Register** link on
the Keycloak page can create a user without the admin console.

The dashboard identifies the banking customer by the **verified email** of the
signed-in Keycloak user. If no customer exists yet, open **Administration** in
the app and create one with the same email; then reload the dashboard.

## How authentication works

- The frontend (`keycloak-js`) redirects to
  `http://localhost:8080/realms/banking/protocol/openid-connect/auth` with
  `scope=openid` and PKCE.
- Keycloak authenticates the user and redirects back to
  `http://localhost:4200` with an authorization code.
- The browser exchanges the code at the token endpoint and receives the ID,
  access and refresh tokens.
- The frontend calls the API at `http://127.0.0.1:8000` with
  `Authorization: Bearer <access token>`.
- The backend validates the signature, issuer, audience, expiry and token type.

The realm client `banking-frontend` is public, uses PKCE and requests the
`banking-api` audience through a protocol mapper. The backend expects
`KEYCLOAK_ISSUER=http://localhost:8080/realms/banking` and
`KEYCLOAK_AUDIENCE=banking-api`.

### JWKS URL inside Docker

The browser obtains tokens from `http://localhost:8080`, so the issuer claim is
`http://localhost:8080/realms/banking`. The backend container cannot resolve
that host URL to the Keycloak container, so `backend/Dockerfile` patches
`auth.py` to read an optional `KEYCLOAK_JWKS_URL`. Compose sets it to:

```text
http://keycloak:8080/realms/banking/protocol/openid-connect/certs
```

The issuer and audience checks still use the public URL; only the key download
uses the internal service name.

## Verification

Without a token the API must reject the request:

```bash
curl -i http://127.0.0.1:8000/transactions/audit
# HTTP/1.1 401 Unauthorized
```

After login, DevTools → **Network** should show:

- `POST /realms/banking/protocol/openid-connect/token` → **200**;
- `GET http://127.0.0.1:8000/users/me` → **200**;
- `GET http://127.0.0.1:8000/balances/me` → **200**;
- `GET http://127.0.0.1:8000/transactions/audit` → **200**.

Creating a customer from **Administration** sends `POST /users/` and returns
**201 Created**; the new checking account starts with a €1000 balance.

## Persistence and reset

Keycloak stores its database in the `keycloak-data` named volume. The realm is
imported only when that volume is first created; editing
`keycloak/banking-realm.json` does not update an existing realm.

```bash
docker compose down       # keep the Keycloak data
docker compose down -v    # reset Keycloak and re-import the realm
```

The banking SQLite database lives inside the backend container at
`backend/bank.db`, so it is lost when the backend container is recreated.

## Cleanup

```bash
docker compose down
docker rmi sss2026-banking-backend:keycloak sss2026-banking-frontend:keycloak
```

## Rebuild after changes

```bash
docker build -t sss2026-banking-backend:keycloak ./backend
docker build -t sss2026-banking-frontend:keycloak ./frontend
docker compose up -d --force-recreate
```

To recreate Keycloak from the realm file, add `-v` to `docker compose down`
before starting again.
