# Cloud Computing

[Back to the general README](../README.md)

Concise notes on topic 07, followed by the Azure VM exercise and its write-up.

---

## 07 — Cloud Computing

**Definition**
- Delivery of IT services — servers, storage, databases, networks, software and
  analytics — over the Internet with **pay-as-you-go** billing.
- You pay only for the resources used; **CapEx** for hardware, software and
  local data centres becomes operational expenditure.

**Evolution of IT infrastructure**
- **On-premises:** companies bought and managed dedicated physical servers.
- **Colocation:** rented space in a third-party data centre while keeping the
  servers.
- **Virtualization:** hypervisors ran several virtual servers on one physical
  host.
- **Modern cloud:** resources are abstracted, delivered on demand through APIs
  and managed by global providers at scale.

**Five essential characteristics**
- **On-demand self-service**, **broad network access**, **resource pooling**
  (multi-tenant), **rapid elasticity** and **measured service**.

**Service models**
- **IaaS:** rent servers, VMs, storage and networks; the user manages the OS,
  middleware, runtime, data and applications (infrastructure extension,
  disaster recovery, legacy migration).
- **PaaS:** on-demand environment to develop, test and deploy applications; the
  user manages only applications and data while the provider runs the OS and
  infrastructure.
- **SaaS:** software delivered over the Internet on subscription; the user only
  configures it and manages access and data (e.g. Microsoft 365, Salesforce).

**Deployment models**
- **Public** (third-party provider, shared hardware), **private** (dedicated to
  one organization) and **hybrid** (secure combination of both).

**Containers and the SaaS revolution**
- Before containers: "works on my machine", a full guest OS per VM and slow
  release cycles.
- A **container** packages code with its libraries and dependencies; **Docker**
  standardized their creation and deployment.
- Containers share the host kernel and run in isolated user spaces:
  milliseconds to start and far denser than VMs.
- Benefits: portability, microservices, autonomous teams, rapid scaling, CI/CD
  and efficient multi-tenancy.
- **Kubernetes** orchestrates containers at scale; **AKS** is the managed
  Kubernetes service on Azure.

**Microsoft Azure**
- Public cloud with 200+ integrated services, a global infrastructure and
  enterprise integration (Windows Server, Active Directory, SQL Server).
- **Regions** group interconnected data centres; **availability zones** are
  physically isolated data centres within a region with independent power,
  cooling and networking.
- Compute: **Virtual Machines** (IaaS), **App Service** (PaaS), **Functions**
  (serverless) and **AKS**.
- Storage and networking: **Blob Storage**, **Azure Files** (SMB), **Virtual
  Network** and **Load Balancer**.
- **ARM** is the control plane; **ARM templates** are declarative JSON for
  Infrastructure as Code and **resource groups** aggregate related resources.

**Azure Virtual Machines**
- On-demand, scalable compute with full OS control; supports major Linux
  distributions and Windows Server.
- Families: **General Purpose** (D, B), **Compute Optimized** (F), **Memory
  Optimized** (E, M) and **GPU** (N).
- Disks: **Managed**, **Ultra** (sub-millisecond), **Premium SSD** and
  **Standard SSD/HDD**.
- Networking: **vNIC**, private/public IPs and **Network Security Groups** as
  virtual firewalls.
- **Availability Sets** use fault and update domains (99.95% SLA);
  **Availability Zones** span data centres (99.99% SLA, requires a load
  balancer).
- **VM Scale Sets** auto-scale identical VMs; **Azure Bastion** provides secure
  RDP/SSH over TLS without public IPs.
- Operations: **Azure Monitor**, **VM Insights** and **Azure Backup**.
- Cost: **Azure Advisor**, **Reserved Instances** (up to 72% saving) and
  **Spot VMs** (up to 90% cheaper but evictable).

---

### Lab 4 — Full Exercise Statement

> **Manual VM launch and configuration.**
> - Launch an Azure VM.
> - Choose a tier (among the available ones).
> - Launch the VM.
> - Connect via SSH.
> - Install Docker.

### What Was Done in This Folder

This exercise is performed directly in Azure and does not produce files in this
repository. The procedure carried out was:

1. **Resource group and VM.** A resource group was created and an Azure VM was
   launched from the portal with a **General Purpose** tier (`Standard_B2s`),
   the **Ubuntu 22.04 LTS** image and an **SSH public key** for authentication.
   The Network Security Group allowed inbound TCP `22`.
2. **SSH connection.** The VM public IP was used to connect with
   `ssh azureuser@<public-ip>` (or `ssh -i <key>.pem azureuser@<public-ip>`).
3. **Docker installation.** Inside the VM:
   `sudo apt update && sudo apt install -y docker.io`, then
   `sudo systemctl enable --now docker` and
   `sudo usermod -aG docker $USER` (followed by a new SSH session). The engine
   was verified with `docker --version`, `docker ps` and
   `docker run hello-world`.
4. **Cleanup.** The VM was stopped/deallocated (or the resource group was
   deleted) after the test to avoid unnecessary charges.

Outcome: a manually provisioned Azure VM, reachable over SSH, with a working
Docker engine. Since the exercise is infrastructure-only, the repository only
contains these notes and the course PDF.
