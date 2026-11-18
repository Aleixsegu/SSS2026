# Lab 5 — Multi-Service Banking App with Docker Compose

[Back to the Docker notes](../README.md)

The banking application from
[`mmenapace/SomeBankingApp`](https://github.com/mmenapace/SomeBankingApp) run
as a multi-container stack orchestrated by Docker Compose, with an **nginx
reverse proxy** in front of the FastAPI backend and the Angular frontend.

This folder is self-contained: it re-creates the two images from Lab 3 and adds
a third one for the proxy. Nothing outside `lab5/` is modified.

## Requirements

- Docker Engine or Docker Desktop installed and running.
- Docker Compose v2 (`docker compose`, bundled with Docker Desktop).
- Port `8081` free on the host.
- Internet access during the build (to clone the repository and install
  dependencies).

## Structure

```text
lab5/
├── backend/
│   └── Dockerfile        # python:3.12-slim + cloned FastAPI backend
├── frontend/
│   └── Dockerfile        # node:22-alpine + cloned Angular frontend
├── proxy/
│   ├── Dockerfile        # nginx:alpine + routing rules
│   └── nginx.conf        # /api/ → backend, / → frontend
└── docker-compose.yaml   # the three services + shared network
```

## Images and how they are built

The upstream source is **not** copied into this repository. Each application
image clones the repository at build time (`git clone --depth 1 …`), and `git`
is installed in the corresponding base image.

### Backend

`backend/Dockerfile` starts from `python:3.12-slim`, clones the repository,
installs `requirements.txt` plus `fastapi[standard]`, exposes `8000` and runs
`fastapi run main.py --host 0.0.0.0 --port 8000`.

### Frontend

`frontend/Dockerfile` starts from `node:22-alpine`, clones the repository and
patches the API base URL in `src/app/core/services/bank.services.ts` from
`http://127.0.0.1:8000` to `/api`:

```bash
RUN sed -i 's|http://127.0.0.1:8000|/api|' src/app/core/services/bank.services.ts
```

The client then calls the API on the **same origin** it was served from, so the
browser reaches the backend through the proxy and no CORS configuration is
involved. Dependencies are installed with `npm ci`, the server exposes `4200`
and runs `npm start -- --host 0.0.0.0 --port 4200`.

### Reverse proxy

`proxy/Dockerfile` starts from `nginx:alpine` and replaces the default virtual
host with `proxy/nginx.conf`. The configuration listens on port `80`:

- `location /api/` → `proxy_pass http://backend:8000/;` (the trailing slash
  removes the `/api/` prefix);
- `location /` → `proxy_pass http://frontend:4200/;`, forwarding the
  `Upgrade`/`Connection` headers so the Angular dev-server WebSocket works.

### Build and tag

From this folder (`04,05,06,08-docker/lab5`):

```bash
docker build -t sss2026-banking-backend:lab5 ./backend
docker build -t sss2026-banking-frontend:lab5 ./frontend
docker build -t sss2026-banking-proxy:lab5 ./proxy
```

## Docker Compose

`docker-compose.yaml` declares the three services and uses the tags built
above via `image:` (it does not rebuild them). Only the proxy publishes a host
port:

| Service  | Image                              | Ports            |
| -------- | ---------------------------------- | ---------------- |
| backend  | `sss2026-banking-backend:lab5`     | `expose: 8000`   |
| frontend | `sss2026-banking-frontend:lab5`    | `expose: 4200`   |
| proxy    | `sss2026-banking-proxy:lab5`       | `8081:80`        |

All three join the `banking-net` bridge network, where Compose registers each
service name as a hostname (`backend`, `frontend`, `proxy`). `depends_on`
starts the proxy after the two application services.

Start the stack in detached mode:

```bash
docker compose up -d
```

Check the state:

```bash
docker compose ps
docker compose logs -f
```

## Open the application

Open **http://localhost:8081**. Everything is served through the proxy on a
single origin:

- `http://localhost:8081/` → Angular frontend;
- `http://localhost:8081/api/...` → FastAPI backend;
- `http://localhost:8081/api/docs` → interactive FastAPI docs.

The backend and frontend are **not** published directly on the host; they are
reachable only inside the `banking-net` network.

## Test the application

In the web page, create two users, make an IBAN transfer, issue a rechargeable
card, recharge it and make a card payment. Open DevTools → **Network** and
confirm that the requests go to the proxy, e.g.
`GET http://localhost:8081/api/transactions/audit` (**200**), instead of calling
the backend port directly. The **Transaction Audit Logs** panel lists the
recorded operations.

Equivalent API checks with `curl`:

```bash
curl http://localhost:8081/api/openapi.json
curl http://localhost:8081/api/transactions/audit
```

## Logs and debugging

```bash
docker compose logs --tail 50 proxy
docker compose logs --tail 50 backend
docker compose logs --tail 50 frontend
docker compose exec backend sh
```

## Data persistence

The backend stores its SQLite database at `backend/bank.db` inside the backend
container. The stack uses no volume, so the data disappears when the container
is removed and the demo users must be recreated. Adding a volume would be the
next step to persist the database.

## Stop and clean up

```bash
docker compose down
```

This stops and removes the containers and the `lab5_banking-net` network. Add
`--rmi local` to also remove the images built above.

## Rebuild after changes

```bash
docker build -t sss2026-banking-backend:lab5 ./backend
docker build -t sss2026-banking-frontend:lab5 ./frontend
docker build -t sss2026-banking-proxy:lab5 ./proxy
docker compose up -d --force-recreate
```
