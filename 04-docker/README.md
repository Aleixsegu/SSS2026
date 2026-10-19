# Docker: Containerization of Applications

[Back to the general README](../README.md)

Concise notes on topic 04.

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
