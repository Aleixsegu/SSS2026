# Docker: Containerization, CLI and Dockerfile

[Back to the general README](../README.md)

Concise notes on topics 04 and 05, followed by the lab exercise carried out in
[`lab2/`](./lab2). See [`lab2/README.md`](./lab2/README.md) for the build and
run instructions.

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
