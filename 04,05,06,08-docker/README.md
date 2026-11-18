# Docker: Containerization, CLI, Dockerfile, Web APIs and Docker Compose

[Back to the general README](../README.md)

Concise notes on topics 04, 05, 06 and 08. Lab 2 (topics 04–05) follows the
topic 05 notes, Lab 3 (topic 06) follows the topic 06 notes and Lab 5 (topic
08) follows the topic 08 notes. The exercises live in [`lab2/`](./lab2),
[`lab3/`](./lab3) and [`lab5/`](./lab5); see their READMEs for the build and run
instructions.

---

## 04 — Containerization of Applications

**The production problem**
- **Environment drift** and **dependency hell:** mismatched libraries and
  conflicting runtime versions break releases.
- **"Works on my machine":** non-reproducible environments cause production
  failures; **snowflake servers** cannot be replicated automatically.
- **Bare metal:** one monolith per physical host, tightly coupled to the OS,
  overprovisioned for peaks, with 10–15% CPU usage, 4–12 weeks to provision and
  high power/cooling costs.

**Hardware virtualization**
- A hypervisor splits the host into isolated VMs, each with a **full guest OS**.
- **Type-1** (ESXi, KVM) runs on bare metal; **Type-2** (VirtualBox) runs on a
  host OS.
- Benefits: strong fault isolation and higher density.
- Costs: hardware emulation, static CPU/RAM, redundant kernels, gigabyte images,
  minute-long boots and I/O overhead.

**The container model**
- Microservices and elastic cloud platforms demanded fast, disposable workloads.
- Like the 1956 shipping container, software is packaged into **standardized
  units** that run on any host.
- **Docker** (dotCloud, Solomon Hykes, 2013, Apache 2.0) popularized containers
  with a simple CLI, **layered images**, a plain-text `Dockerfile` and the
  **Docker Hub** registry.

**Docker Engine and isolation**
- Flow: **CLI → `dockerd` → `containerd` → `runc`**, which calls Linux syscalls.
- Containers share the host kernel: they start in **milliseconds**, need
  **megabytes** instead of gigabytes and allow hundreds per host, while VMs only
  fit dozens.

**Images and the Dockerfile**
- Each instruction creates an **immutable read-only layer**; unchanged layers
  are cached and reused, accelerating CI/CD.
- Layers are content-addressed with **SHA-256**; minimal bases such as Alpine
  keep images small.
- Key instructions: `FROM` (base), `COPY` (code), `RUN` (build/dependencies) and
  `ENTRYPOINT`/`CMD` (runtime command).

**Distribution, networking and storage**
- **Registries:** public Docker Hub, private enterprise registries, image
  signing and chunked parallel downloads.
- **Networks:** `bridge` (default NAT), `host` (share host stack), `overlay`
  (multi-host VXLAN) and `macvlan` (unique MAC on the LAN).
- **Storage:** ephemeral root filesystem, persistent **volumes**, host **bind
  mounts** for live reload and in-memory **tmpfs** for secrets.

**OCI and impact**
- In 2015 Docker donated the **OCI** image and runtime specifications, enabling
  vendor-neutral tools (Podman, Buildah, `containerd`, Apptainer).
- Docker provides dev-to-prod parity, efficient isolation via namespaces and
  cgroups, reproducible builds and the foundation of cloud-native deployment.

---

## 05 — Docker CLI and Dockerfile

**Core CLI commands**
- `docker run` starts a container from an image: `-d` detaches, `-p
  host:container` publishes ports, `--rm` removes it on exit.
- `docker ps` lists active containers; `-a` includes stopped ones and `-q`
  returns only their IDs.
- `docker build -t name:tag .` builds an image from the build context, reusing
  cached layers; `-f` selects an alternative Dockerfile.
- `docker pull` downloads image layers from a registry (Docker Hub by default),
  verifies SHA-256 digests and reuses identical local layers.
- `docker images` lists local images; `-q` shows IDs and `-f dangling=true`
  isolates untagged layers.
- `docker exec` runs a process inside a running container: `-it` opens an
  interactive shell, `-u 0` overrides the user, and PID 1 keeps running.
- `docker logs` streams stdout/stderr from PID 1: `-f` follows, `--tail N`
  limits the buffer and `-t` adds timestamps.
- `docker stop -t 30` sends SIGTERM and waits; `docker kill` sends an immediate
  SIGKILL.
- `docker start` restarts a stopped container without losing its writable layer;
  `-a` attaches and `-i` connects stdin.
- `docker rm` removes a stopped container (`-f` forces it); `docker container
  prune -f` removes all stopped containers.
- `docker inspect` returns JSON metadata and supports Go templates for the
  container IP, health status or volume paths.
- `docker volume create|ls` and `-v name:/path` manage storage that survives
  container lifecycles.
- `docker tag` assigns a semantic version or registry alias; `docker push`
  uploads layers to a remote registry.
- `docker system prune` removes stopped containers, orphan networks and dangling
  images (`-a --volumes` is the aggressive variant).

**Dockerfile directives**
- `FROM` starts a build stage and sets the base image; it must be the first
  non-comment instruction and supports pinned digests and `AS` for multi-stage
  builds.
- `RUN` executes commands at build time and commits the resulting layer; chain
  updates, installs and cache cleanup in one layer.
- `WORKDIR` sets the active directory for the following instructions.
- `COPY` copies files from the build context deterministically; `--chown` sets
  ownership and `--from=builder` extracts artefacts from another stage.
- `ADD` extends `COPY` with remote URL downloads and automatic archive
  extraction.
- `ENV` defines persistent environment variables for both build and runtime.
- `ARG` defines build-time parameters passed with `--build-arg`; they are not
  available at runtime.
- `USER` sets the UID/GID for subsequent build steps and runtime; running as
  non-root limits container-escape impact.
- `EXPOSE` documents the listening port but does not publish it; actual
  publishing requires `-p` or `-P` on `docker run`.
- `CMD` sets the default runtime command; only the last one counts and arguments
  passed to `docker run` replace it.
- `ENTRYPOINT` fixes the main executable; arguments from `docker run` are
  appended instead of replacing it.

**Multi-stage builds**
- A builder stage (e.g. `node:20-alpine`) compiles the application, and a slim
  runtime stage (e.g. `nginx:alpine-slim`) copies only the resulting artefacts.
- The final image stays small, runs as a non-root user and exposes only the
  required port.

### Lab 2 — Full Exercise Statement

> Create a Dockerfile that, starting from the nginx web server image
> (`nginx:alpine`), copies and serves some HTML files.
> Build it, tag it and run a container with the newly created image.
> Try all the Docker CLI commands presented above (except `system prune`!).
> Commit & push to a GitHub repository.
> **Plus** — Make the page dynamic (e.g. a login form).
> **Plus Plus** — Register, push to docker.io and make your neighbour run your
> image.

### What Was Done in This Folder

The exercise lives in [`lab2/`](./lab2), which contains the `Dockerfile`, the
`html/` directory with `index.html`, `styles.css` and `app.js`, and its own
[`README.md`](./lab2/README.md) with the execution instructions.

1. **Dockerfile.** It builds `FROM nginx:alpine`, runs
   `COPY html/ /usr/share/nginx/html/`, documents `EXPOSE 80` and keeps nginx in
   the foreground with
   `CMD ["nginx", "-g", "daemon off;"]`.
2. **Build and tag.** `docker build -t sss2026-web:1.0 .` produced image
   `2083cdd8b2db`, and `docker tag sss2026-web:1.0 sss2026-web:latest` added the
   `latest` alias.
3. **Run and verify.** `docker run -d --name sss2026-web -p 8080:80
   sss2026-web:1.0` started container `9281bc7aa8e2`. A request to
   `http://localhost:8080` returned **HTTP 200** and the custom page.
4. **Dynamic page (Plus).** `index.html` contains a login form; `app.js`
   validates the username (3+ characters) and password (6+ characters), toggles
   password visibility and shows a welcome panel with the session start time.
   `styles.css` provides a simple flat theme without gradients.
5. **CLI commands exercised.** `docker ps` and `ps -a -q`; `docker pull
   nginx:alpine`; `docker images`, `images -q` and `images -f dangling=true`;
   `docker exec sss2026-web ls -l /usr/share/nginx/html`; `docker logs --tail 50
   -t sss2026-web`; `docker inspect`; `docker volume create sss2026_data`,
   `volume ls` and a volume mounted in an `alpine` container; `docker stop -t
   30` followed by `docker start`; `docker kill` and `docker rm -f` on a
   throwaway container; `docker start -a -i` on an exited container; `docker rm`
   to clean it up; and `docker tag` for the final image. `docker system prune`
   was intentionally not executed.
6. **Inspect adaptation.** In Docker 29 the IP address is exposed at
   `{{.NetworkSettings.Networks.bridge.IPAddress}}` (the PDF's
   `{{.NetworkSettings.IPAddress}}` path no longer exists), and the container
   reports no health status because the image has no `HEALTHCHECK`. The adapted
   commands returned IP `172.17.0.2` and `none (no HEALTHCHECK)`.
7. **Commit and push.** The source code, Dockerfile and notes are ready to be
   committed and pushed to the GitHub repository. Pushing the image to Docker
   Hub (**Plus Plus**) was not performed because the environment has no Docker
   Hub credentials: it requires `docker login` and then
   `docker push <user>/sss2026-web:1.0`.

The container `sss2026-web` is left running on port **8080**; it can be stopped
and removed with `docker stop sss2026-web` and `docker rm sss2026-web`.

---

## 06 — Web Applications and Web APIs

**Web application**
- Software executed inside a **browser**; nothing is installed on the device.
- Traditional monolith: HTML templates rendered on the server, full-page
  roundtrips on every interaction and one unified release for UI and backend.
- Decoupled services: stateless endpoints that exchange **JSON**, one API for
  web, mobile and IoT, and autonomous teams with independent release cycles.

**Layered architecture**
- **Presentation layer:** user interface and interactive feedback.
- **Application layer:** domain rules, business logic and workflows.
- **Data storage layer:** ACID persistence and analytical storage.
- The guiding principle is **separation of responsibilities**.

**Frontend vs backend**
- Frontend: DOM orchestration (React, Vue, native Web APIs), ephemeral state
  (form inputs, animations, navigation flags), client-side validation and asset
  optimisation (hydration, bundle splitting, edge caching).
- Backend: canonical business rules and invariants, security and authorisation
  (identity, RBAC, tokens), persistence and transactions (SQL/NoSQL), and
  integrations with payment gateways, email and message queues.

**Rendering strategies**
- **CSR** (e.g. Angular): the server returns a minimal HTML shell plus a large
  JS bundle; the browser fetches JSON and builds the DOM. Smooth transitions
  and no server rendering load, but slower FCP and weaker SEO.
- **SSR** (e.g. Next.js): the server renders HTML on every request. Immediate
  FCP and good SEO, but more server CPU and a later TTI.
- **SSG:** HTML is pre-generated during the CI/CD build, distributed through
  CDN edge nodes and hydrated on the client.

**Deployment topologies**
- **Monolith:** UI, business logic and data access in one deployable unit;
  simple releases, centralized debugging and in-memory calls, but the whole app
  scales together, the codebase couples over time and releases conflict.
- **Microservices:** small services (auth, orders, inventory, …) with a
  **database per service**, API encapsulation and boundaries aligned with
  Conway's law and autonomous teams.

**Web API fundamentals**
- A **digital contract** defines request structure, validation rules and
  response schemas, so clients need not know the backend language.
- Essential parts: **endpoint URI**, **HTTP method** and **headers**
  (authentication tokens, content types).
- Request lifecycle: **DNS resolution → TLS handshake → server routing →
  JSON payload streaming**.

**REST**
- Roy Fielding (2000): an **architectural style**, not a protocol. It reuses
  HTTP methods, caching semantics and status codes, and keeps client and server
  loosely coupled.
- Constraints: **client-server separation**, **statelessness**, explicit
  caching and a **layered system** (proxies, load balancers, CDNs).
- Resource URIs use **nouns, not verbs** (`/api/v1/orders`), support hierarchical
  nesting (`/users/42/invoices`) and query-string filters
  (`?status=paid&limit=20`).

**HTTP semantics**
- `GET` is safe and idempotent; `POST` is neither; `PUT` is idempotent but not
  safe; `PATCH` is neither; `DELETE` is idempotent but not safe.
- Status codes: **2xx** success (200, 201, 204), **3xx** redirection (301, 304),
  **4xx** client error (400, 401, 404, 422), **5xx** server error (500, 502,
  503).
- Headers: `Accept` and `Content-Type` negotiate the representation,
  `Authorization: Bearer <token>` carries credentials and `Cache-Control`
  instructs intermediate proxies.

**API security**
- **Authentication** answers *who are you?* (API keys, Basic credentials, JWT
  signatures).
- **Authorization** answers *what are you allowed to do?* (RBAC roles, OAuth2
  scopes).

---

### Lab 3 — Full Exercise Statement

> At **https://github.com/mmenapace/SomeBankingApp** you will find a web app.
> The application is organised in two folders:
> - **Backend** contains a FastAPI application.
> - **Frontend** contains an Angular application.
>
> Run details are in its `README.md`.
>
> Using DevTools, Postman, etc., verify the exchanges between frontend and
> backend.
>
> **Backend:** create and activate a venv, install the requirements and run
> FastAPI.
>
> **Frontend:** install Node and launch the application with `npm start`.
>
> Test the application features (transfer, credit cards, …).
>
> **Docker:** create a Dockerfile for each of the two components (frontend and
> backend), run two containers and execute both applications, and configure
> Docker networking.

### What Was Done in This Folder

The exercise is implemented in [`lab3/`](./lab3), with one Dockerfile per
component: [`lab3/backend/Dockerfile`](./lab3/backend/Dockerfile) and
[`lab3/frontend/Dockerfile`](./lab3/frontend/Dockerfile). The build instructions
are in [`lab3/README.md`](./lab3/README.md).

1. **No vendored source.** Instead of copying the upstream project into this
   repository, each Dockerfile runs
   `git clone --depth 1 https://github.com/mmenapace/SomeBankingApp.git repo`
   during the build. `git` is installed in both base images.
2. **Backend image.** `python:3.12-slim` clones the repository, sets
   `/app/repo/backend` as the working directory, installs
   `pip install -r requirements.txt "fastapi[standard]"`, exposes `8000` and
   starts the API with
   `fastapi run main.py --host 0.0.0.0 --port 8000` (the deployment command
   documented upstream).
3. **Frontend image.** `node:22-alpine` clones the repository, sets
   `/app/repo/frontend` as the working directory, installs dependencies with
   `npm ci` from the committed lockfile, exposes `4200` and runs
   `npm start -- --host 0.0.0.0 --port 4200` so the Angular dev server is
   reachable outside the container.
4. **Build.** `docker build -t sss2026-banking-backend:1.0 ./backend` produced
   image `35b06bc613e1`, and
   `docker build -t sss2026-banking-frontend:1.0 ./frontend` produced image
   `d784d53b3bc4`.
5. **Docker networking.** `docker network create banking-net` created a
   user-defined bridge network. The backend joined it as
   `banking-backend` (`172.18.0.2`) and the frontend as `banking-frontend`
   (`172.18.0.3`). Name resolution was verified from the frontend container:
   `docker exec banking-frontend wget -qO- http://banking-backend:8000/openapi.json`
   returned the OpenAPI document.
6. **Two containers.** `docker run -d --name banking-backend --network
   banking-net -p 8000:8000 sss2026-banking-backend:1.0` started container
   `c65e1c5bf001`, and `docker run -d --name banking-frontend --network
   banking-net -p 4200:4200 sss2026-banking-frontend:1.0` started container
   `eeb0dc0e173c`. `http://localhost:8000/docs` and
   `http://localhost:4200` both returned **HTTP 200**.
7. **API tests (Postman/curl equivalent).** Two users were created through
   `POST /users/` (IDs `2` and `3`, initial balance €1000 each; ID `1` is the
   demo user already present in the `bank.db` bundled with the upstream clone).
   An IBAN transfer of €100 left the sender with €900 and the receiver with
   €1100. A card was issued (`4000523909727000`), recharged with €50 (sender
   €850, card €50) and
   charged €20 at “Docker Coffee” (card €30). `GET /transactions/audit` returned
   the `IBAN_TRANSFER`, `CARD_RECHARGE` and `CARD_PAYMENT` entries.
8. **DevTools verification.** The Angular app was opened at
   `http://localhost:4200`. The Network tab showed
   `GET http://127.0.0.1:8000/transactions/audit` (**200**), the CORS preflight
   `OPTIONS /users/` (**200**) and `POST /users/` (**201**) after creating a
   user from the form. The browser, not the frontend container, calls the API:
   the hardcoded `http://127.0.0.1:8000` reaches the host-published backend, and
   CORS accepts the `http://localhost:4200` origin.
9. **Persistence.** The SQLite database lives at `backend/bank.db` inside the
   backend container, so the data is lost when the container is removed. No
   volume was added because the exercise does not require it.
10. **Cleanup.** The stack can be stopped with `docker stop banking-frontend
    banking-backend`, removed with `docker rm banking-frontend banking-backend`
    and the network deleted with `docker network rm banking-net`.

The three containers (`sss2026-web`, `banking-backend` and `banking-frontend`)
are left running on ports **8080**, **8000** and **4200**.

---

## 08 — Microservices and Docker Compose

**The monolith**
- A single codebase bundles UI, business logic and data access, and all
  components share one technology stack and one database.
- Easy to start and to test end-to-end, but hard to maintain as it grows.
- **Scalability:** only the whole application can be scaled, not the parts under
  load.
- **Deployment:** every small change requires redeploying the entire system.

**The microservices model**
- An architectural approach that splits an application into small, independent
  services, each running a single process and built around one business
  capability.
- Services communicate through lightweight mechanisms, usually **HTTP/REST** or
  **gRPC**; an **API gateway** or **reverse proxy** manages the traffic.
- **Advantages:** targeted scaling, technological agility (each service picks
  its own language and database), resilience (a failure stays contained) and
  autonomous teams with independent releases.
- **Challenges:** distributed complexity (monitoring, log tracing, debugging),
  network latency and data integrity across services (e.g. the Saga pattern).

**Service communication and data**
- **Synchronous:** REST (JSON over HTTP) or gRPC, waiting for an immediate
  response.
- **Asynchronous:** message queues (RabbitMQ, Kafka); the service publishes an
  event and keeps working.
- **Database-per-service:** microservices should never share a database;
  keeping full isolation requires synchronising data through events (event-driven
  architecture).
- **Resilience:** the **circuit breaker** pattern stops calls to a failing
  service to avoid a cascading collapse, combined with timeouts and fallbacks.
- CI/CD is essential: releasing dozens of services by hand is impossible, so
  tests, image builds and deployments are automated.

**Monolith vs. microservices**

| Monolith                          | Microservices                                  |
| --------------------------------- | ---------------------------------------------- |
| One executable, one codebase      | Small autonomous processes per domain          |
| Global scaling only               | Dedicated replicas for hot services            |
| One failure affects everything    | Errors confined to a single container          |
| Redeploy everything per change    | Rolling updates, canary and A/B testing        |

**Docker Compose**
- A microservice architecture needs many containers running together
  (frontend, backend, database, proxy); starting them one by one with
  `docker run` is inefficient and error-prone.
- **Docker Compose** defines and orchestrates multi-container applications with
  a YAML file, usually `docker-compose.yaml`; a single `docker compose up`
  creates and starts the whole stack.
- **Structure:** `services` (the containers), `networks` (virtual networks) and
  `volumes` (data persistence); the `version` field selected the old syntax and
  is obsolete in Compose v2.
- **Service keys:** `build` points to a Dockerfile, `image` selects a
  pre-existing or tagged image, `environment` injects variables.
- **Networking:** by default Compose creates one network for the application;
  each container is reachable by its **service name** as hostname, e.g. the
  frontend calls `http://backend:8000`.
- **Persistence:** containers are ephemeral, so volumes map host directories
  into containers for databases or hot reloading.
- **Ports vs. expose:** `ports: "HOST:CONTAINER"` publishes a service outside
  Docker; `expose` opens a port only to services on the same internal network,
  ideal for databases and internal backends.
- **Configuration:** `depends_on` controls startup order, and Compose reads
  `.env` files automatically to inject credentials without hardcoding them.
- **CLI:** `docker compose up -d` starts in the background, `docker compose down`
  stops and removes containers, networks and volumes, `docker compose logs -f`
  streams the logs and `docker compose build` rebuilds the images.

**The reverse proxy (nginx)**
- A server placed in front of one or more backend servers; instead of clients
  talking to the backend directly, it intercepts HTTP requests, forwards them to
  the right server and returns the response.
- **Why:** hides the internal infrastructure (backends are not exposed to the
  internet), balances load across instances, centralises SSL/TLS certificates
  and serves static files such as the Angular application.
- **nginx** is an event-driven, asynchronous web server and reverse proxy that
  handles thousands of concurrent connections with low RAM usage; it is the
  market standard for routing in microservice architectures.
- **Role in the stack:** it receives HTTP on port 80, forwards `/api/...` to the
  FastAPI container with `proxy_pass` and everything else (`/`) to the Angular
  container.
- **`nginx.conf` structure:** directives and blocks delimited by braces —
  `events` (connection limits, `worker_connections`), `http` (global HTTP
  settings, MIME types, logs and `server` blocks), `server` (a virtual host:
  listening port and domain) and `location` (maps URL paths to resources or
  proxies).
- **Backend example:**

  ```nginx
  location /api/ {
      proxy_pass http://backend:8000/;
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
  ```

  The trailing slash in `proxy_pass` removes the `/api/` prefix before
  forwarding the request.

### Lab 5 — Full Exercise Statement

> **Putting a multi-service architecture into production**
>
> 0 — Modify the FE and BE Dockerfiles so that they clone the repository at
> build time.
> 1 — Prepare a third Dockerfile to configure the reverse proxy.
> 2 — Tag the images with `docker build -t`.
> 3 — Create a `docker-compose.yaml` file that exposes the banking app through
> a reverse proxy (use the tags defined above).
>
> References: <https://docs.docker.com/compose/gettingstarted/> and
> <https://nginx.org/en/docs/beginners_guide.html#conf_structure>.

### What Was Done in This Folder

The exercise is implemented in [`lab5/`](./lab5), which is self-contained: it
recreates the backend and frontend images from Lab 3 and adds a third image for
the reverse proxy. The files are
[`lab5/backend/Dockerfile`](./lab5/backend/Dockerfile),
[`lab5/frontend/Dockerfile`](./lab5/frontend/Dockerfile),
[`lab5/proxy/Dockerfile`](./lab5/proxy/Dockerfile),
[`lab5/proxy/nginx.conf`](./lab5/proxy/nginx.conf) and
[`lab5/docker-compose.yaml`](./lab5/docker-compose.yaml). The step-by-step
instructions are in [`lab5/README.md`](./lab5/README.md).

1. **Clone at build time (step 0).** Neither application image vendors the
   source. `backend/Dockerfile` installs `git` on `python:3.12-slim` and runs
   `git clone --depth 1 https://github.com/mmenapace/SomeBankingApp.git repo`;
   `frontend/Dockerfile` does the same with `apk add --no-cache git` on
   `node:22-alpine`. The backend then installs
   `requirements.txt` plus `fastapi[standard]` and runs
   `fastapi run main.py --host 0.0.0.0 --port 8000`; the frontend installs
   dependencies with `npm ci` and runs
   `npm start -- --host 0.0.0.0 --port 4200`.
2. **Same-origin API calls.** The upstream Angular service hardcodes
   `http://127.0.0.1:8000`. The frontend Dockerfile patches it at build time
   with `sed -i 's|http://127.0.0.1:8000|/api|' …`, so the browser calls `/api`
   on the origin that served the page. The proxy, not the host port, now owns
   the API path and CORS is no longer involved.
3. **Reverse proxy (step 1).** `proxy/Dockerfile` builds `FROM nginx:alpine` and
   copies `proxy/nginx.conf` over the default virtual host.
   `location /api/` proxies to `http://backend:8000/` and `location /` proxies
   to `http://frontend:4200/`, forwarding `Upgrade`/`Connection` so the Angular
   dev-server WebSocket keeps working. The backend and frontend are not
   published on the host.
4. **Tagged images (step 2).** From `lab5/`, the three builds produced:
   - `docker build -t sss2026-banking-backend:lab5 ./backend` → image
     `7a6df34b8f64`;
   - `docker build -t sss2026-banking-frontend:lab5 ./frontend` → image
     `920018cf685e`;
   - `docker build -t sss2026-banking-proxy:lab5 ./proxy` → image
     `6ca974d98578`.
5. **Compose file (step 3).** `docker-compose.yaml` declares the `backend`
   (`expose: 8000`), `frontend` (`expose: 4200`) and `proxy` (`8081:80`)
   services, all using the tags above through `image:`. They share the
   `banking-net` bridge network, where Compose resolves the service names
   `backend` and `frontend`, and `depends_on` starts the proxy last.
6. **Start.** `docker compose up -d` created the network `lab5_banking-net` and
   the containers `lab5-backend-1`, `lab5-frontend-1` and `lab5-proxy-1`, all
   reported as `Up` by `docker compose ps`.
7. **Verification through the proxy.** `http://localhost:8081` returned
   **HTTP 200** with the Angular page, `http://localhost:8081/api/docs` returned
   **200** and `http://localhost:8081/api/transactions/audit` returned **200**.
   The backend log showed
   `172.19.0.4 - "GET /transactions/audit HTTP/1.1" 200 OK` — that address is
   the proxy container, confirming the requests arrive through nginx. DevTools
   confirmed `GET http://localhost:8081/api/transactions/audit` (**200**) and a
   WebSocket upgrade (**101**).
8. **Full API flow.** Two users were created through the proxy
   (IDs `2` and `3`; ID `1` is the demo user in the bundled `bank.db`). An IBAN
   transfer of €100 left the sender with €900 and the receiver with €1100. Card
   `4000661098284466` (CVV `019`) was issued, recharged with €50 (sender €850,
   card €50) and charged €20 at “Compose Coffee” (card €30).
   `GET /api/transactions/audit` returned the `IBAN_TRANSFER`, `CARD_RECHARGE`
   and `CARD_PAYMENT` entries, which the UI also displayed after a refresh.
9. **Persistence.** The SQLite database lives at `backend/bank.db` inside the
   backend container and the stack uses no volume, so the data is lost when the
   container is removed. A volume would be the next step to persist it.
10. **Cleanup.** `docker compose down` stops and removes the three containers
    and the `lab5_banking-net` network; `--rmi local` also removes the images.

The stack is left running on **http://localhost:8081**; it can be stopped from
`lab5/` with `docker compose down`.
