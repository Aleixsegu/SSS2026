# Docker: Containerization, CLI, Dockerfile and Web APIs

[Back to the general README](../README.md)

Concise notes on topics 04, 05 and 06. Lab 2 (topics 04–05) follows the topic
05 notes and Lab 3 (topic 06) follows the topic 06 notes. The exercises live in
[`lab2/`](./lab2) and [`lab3/`](./lab3); see
[`lab2/README.md`](./lab2/README.md) and [`lab3/README.md`](./lab3/README.md) for
the build and run instructions.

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
