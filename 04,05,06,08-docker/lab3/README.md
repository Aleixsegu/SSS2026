# Lab 3 — Dockerising the SomeBankingApp Web App

[Back to the Docker notes](../README.md)

Two containers running the sample banking application from
[`mmenapace/SomeBankingApp`](https://github.com/mmenapace/SomeBankingApp):
a FastAPI backend and an Angular frontend.

The Dockerfiles do **not** copy the application source into this repository.
Each image clones the upstream repository at build time, so this folder only
contains the two Dockerfiles and this README.

## Requirements

- Docker Engine or Docker Desktop installed and running.
- Ports `8000` and `4200` free on the host.
- Internet access during the build (to clone the repository and install
  dependencies).

## Structure

```text
lab3/
├── backend/
│   └── Dockerfile      # python:3.12-slim + cloned FastAPI backend
└── frontend/
    └── Dockerfile      # node:22-alpine + cloned Angular frontend
```

## Build

From this folder (`04,05,06,08-docker/lab3`):

```bash
docker build -t sss2026-banking-backend:1.0 ./backend
docker build -t sss2026-banking-frontend:1.0 ./frontend
```

## Docker network

Create a user-defined bridge network so both containers can resolve each other
by name:

```bash
docker network create banking-net
```

## Run

```bash
docker run -d --name banking-backend \
  --network banking-net -p 8000:8000 \
  sss2026-banking-backend:1.0

docker run -d --name banking-frontend \
  --network banking-net -p 4200:4200 \
  sss2026-banking-frontend:1.0
```

Open **http://localhost:4200**.

The frontend is an Angular development server (`npm start`) bound to
`0.0.0.0:4200`. The backend runs
`fastapi run main.py --host 0.0.0.0 --port 8000` and is published on the host.

## How the frontend reaches the backend

The upstream client calls the API at `http://127.0.0.1:8000` (see
`frontend/src/app/core/services/bank.services.ts`). That request is made by the
**browser on the host**, not by the frontend container, so the backend port
`8000` is published to the host and the browser reaches it through
`http://localhost:8000`.

The backend allows the origin `http://localhost:4200` through CORS, so the app
must be opened at `localhost` (not `127.0.0.1`).

The `banking-net` network still provides container-to-container connectivity.
For example, from the frontend container:

```bash
docker exec banking-frontend wget -qO- http://banking-backend:8000/openapi.json
```

## Reference: running without Docker

The slides first run both components directly. Clone the upstream repository
and follow its `README.md`; the commands are:

```bash
git clone https://github.com/mmenapace/SomeBankingApp.git
cd SomeBankingApp/backend
python -m venv .venv
# activate the virtual environment, then:
python -m pip install -r requirements.txt
fastapi dev main.py --host 127.0.0.1 --port 8000

cd ../frontend
npm ci
npm start
```

The Docker setup above reproduces the same two processes on the same ports
(`8000` and `4200`).

## Test the application

- Open **http://localhost:8000/docs** for the interactive FastAPI docs.
- In the web page, create two users, make an IBAN transfer, issue a rechargeable
  card, recharge it and make a card payment.
- Use the browser **DevTools → Network** tab (or Postman) to inspect the
  requests: `POST /users/`, `POST /transfers/iban`, `POST /cards/issue`,
  `POST /cards/recharge`, `POST /cards/pay` and `GET /transactions/audit`.
- The **Transaction Audit Logs** panel lists the recorded operations.

Useful API checks with `curl`:

```bash
curl http://localhost:8000/openapi.json
curl http://localhost:8000/transactions/audit
```

## Data persistence

The backend stores its SQLite database at `backend/bank.db` inside the
container. The data disappears when the container is removed; recreate the
users after recreating the container.

## Stop and clean up

```bash
docker stop banking-frontend banking-backend
docker rm banking-frontend banking-backend
docker network rm banking-net
```

## Rebuild after changes

```bash
docker rm -f banking-frontend banking-backend
docker build -t sss2026-banking-backend:1.0 ./backend
docker build -t sss2026-banking-frontend:1.0 ./frontend
docker run -d --name banking-backend --network banking-net -p 8000:8000 sss2026-banking-backend:1.0
docker run -d --name banking-frontend --network banking-net -p 4200:4200 sss2026-banking-frontend:1.0
```
