# Jenkins: Automation Server, Pipelines and CI/CD

[Back to the general README](../README.md)

Concise notes on topic 09, followed by the Lab 6 exercise carried out in
[`lab6/`](./lab6). See [`lab6/README.md`](./lab6/README.md) for the build and run
instructions.

---

## 09 — Automation Server: Jenkins

**What an automation server does**
- It coordinates the whole software lifecycle after the code is saved in the
  repository: **code → SCM → automation server → production**.
- Its role is to reproduce the essential steps that lead to production,
  replacing repetitive manual work with flows that are verifiable,
  deterministic and traceable at every stage.

**The CI/CD lifecycle**
1. **Commit** — push the changes to the repository.
2. **Build** — compile and package the application.
3. **Test** — run the automated test suites.
4. **Deploy** — release into the target environments.

**Key functions**
- Orchestration of builds and automated test execution.
- Management of build machines and credentials.
- Continuous release of the validated artefacts.

**Risks handled by automation**
- **Human error:** repeated manual steps produce inconsistent configurations.
- **Late feedback:** problems surface days after the change.
- **Poor traceability:** it is hard to tell who started a release.
- **Bottlenecks:** critical dependence on a few expert operators.

**Cloud SaaS vs. self-hosted**

| Cloud SaaS                        | Self-hosted                          |
| --------------------------------- | ------------------------------------ |
| Zero maintenance (vendor-managed) | Data sovereignty (code and secrets)  |
| Fast activation (minutes)         | Free hardware sizing                 |
| Variable cost per build minute    | Active upgrade and backup management |

**CI/CD platform comparison**

| Tool           | Pipeline format    | Hosting              | Strength                     |
| -------------- | ------------------ | -------------------- | ---------------------------- |
| Jenkins        | Groovy (Jenkinsfile) | Self-hosted        | Unlimited plugin ecosystem   |
| GitHub Actions | YAML               | SaaS / runner        | Native GitHub integration    |
| GitLab CI      | YAML               | SaaS / self-hosted   | Single DevOps platform       |
| CircleCI       | YAML               | Cloud SaaS           | Fast parallelism and caching |
| Azure DevOps   | YAML / visual      | SaaS / server        | Microsoft enterprise suite   |

**Jenkins architecture**
- **Controller:** web UI, job scheduling, credentials and global state.
- **Agent:** remote nodes or ephemeral containers that physically run builds and
  tests; one controller can coordinate N isolated agents. In the lab, controller
  and agent share the same machine.
- **Plugins:** 1,800+ official community plugins integrate any SCM, cloud,
  container runtime or analysis tool.
- **Distributed execution flow:** build queue at the controller → agent
  assignment by label → isolated workspace execution → logs and artefacts sent
  back to the controller.

**Self-hosted pros and cons**
- Pros: total control to adapt to any company flow, open source (MIT), active
  maintenance.
- Cons: upgrades and maintenance are the team's responsibility, and the larger
  attack surface must be secured.

**Jenkins pipeline**
- Jenkins creates declarative flows called **pipelines**, divided into steps
  that perform everything needed to reach production.
- Pipelines can be parameterised and triggered by events; they are the
  “recipe” for deployment.
- Fundamental blocks:
  - `pipeline` — root block enclosing the whole flow.
  - `agent` — the node or container where the work runs.
  - `stages` — logical macro-phases such as Build, Test and Deploy.
  - `steps` — individual shell commands, scripts or plugin actions.

**Freestyle job vs. pipeline as code**

| Freestyle job (legacy)              | Pipeline as code (Jenkinsfile)       |
| ----------------------------------- | ------------------------------------ |
| Web configuration stored in XML     | Versioned file next to the source    |
| No history of changes in Git        | Reviewed through pull requests      |
| Rigid for complex conditional flows | Resilient across server restarts     |

**Credentials**
- Jenkins manages secrets from a dedicated UI: username/password, SSH keys,
  API keys and more, injected into builds without hardcoding them.

### Lab 6 — Full Exercise Statement

> **Local installation of Jenkins**
>
> 1 — Install Jenkins LTS using Docker (see the guide at
> <https://www.jenkins.io/doc/book/installing/docker/>).
> 2 — Initialise the instance (admin password, default plugins).
> 3 — Create and run a new freestyle pipeline.
> 4 — Create in your repository a Jenkinsfile in the directory
> `[root_dir]/jenkins/jenkinsfile`.
> 5 — Clone the personal repository and build the two Dockerfiles (FE and BE).

### What Was Done in This Folder

The exercise is implemented in [`lab6/`](./lab6), which is self-contained and
does not modify any previous lab. It contains a Docker Compose stack with a
custom Jenkins LTS image and a configuration-as-code setup. The detailed
instructions are in [`lab6/README.md`](./lab6/README.md).

1. **Jenkins LTS in Docker (step 1).** `lab6/jenkins/Dockerfile` starts from
   `jenkins/jenkins:lts-jdk17`, copies the Docker CLI from `docker:27-cli` and
   pre-installs the plugins listed in `plugins.txt` (`configuration-as-code`,
   `job-dsl`, `workflow-aggregator`, `git`). `docker-compose.yaml` publishes the
   UI on **8082**, maps the agent port `50000` and mounts the host Docker socket
   plus the `jenkins_home` named volume. The built image is
   `lab6-jenkins:latest` (`fed5146c813f`, 986 MB) and the container is
   `lab6-jenkins` (Jenkins **2.541.3**).
2. **Initialization (step 2).** Instead of the manual wizard, JCasC
   (`lab6/jenkins/casc.yaml`) disables the setup wizard, creates the local
   administrator `admin` / `admin`, sets two executors and creates the
   freestyle job at startup. The log shows `System config adapted`, `Loaded all jobs` and finally
   `Jenkins is fully up and running`.
3. **Freestyle job (step 3).** The `banking-freestyle` job is defined in
   `casc.yaml` with the Git SCM of the personal repository
   (`https://github.com/Aleixsegu/SSS2026.git`, branch `*/main`) and a shell
   build step. Build **#1** finished with **SUCCESS** and checked out revision
   `55d929c7a740b1183309ef663914fb99591e763e`; the console reports
   `Started by user admin`, `Cloning repository …` and the Docker client version
   `27.5.1`. The first uncached run took about 146 s; the current build reused
   the Docker layer cache and finished in 6,020 ms.
4. **Jenkinsfile (step 4).** `lab6/jenkins/jenkinsfile` is the versioned
   declarative pipeline, which corresponds to `[root_dir]/jenkins/jenkinsfile`
   with `lab6/` as the repository root. It has the stages
   `Clone repository`, `Check Docker`, `Build backend`, `Build frontend` and
   `Verify images`, and it clones the personal repository explicitly. A
   Pipeline job can run it as pipeline as code with script path
   `09-jenkins/lab6/jenkins/jenkinsfile` once the folder is pushed; the
   freestyle job already executes the same build. The Jenkinsfile was
   validated by running its content as a temporary inline pipeline job, which
   finished **SUCCESS** through the five stages.
5. **Clone and build the two images (step 5).** The freestyle build cloned the
   repository into `/var/jenkins_home/workspace/banking-freestyle` and built
   `sss2026-banking-backend:jenkins` (`3412489e547c`) from
   `04,05,06,08-docker/lab3/backend` and
   `sss2026-banking-frontend:jenkins` (`89c375d39d0a`) from
   `04,05,06,08-docker/lab3/frontend`. Both images were built by the host
   Docker daemon through the mounted socket, so they also appear in
   `docker images` on the host.
6. **Docker-outside-of-Docker.** Jenkins does not embed a Docker daemon: the
   compose file mounts `/var/run/docker.sock` and the image ships only the CLI.
   The container runs as `root` to access the socket, which is acceptable for a
   lab but not for production.
7. **Persistence and cleanup.** Jobs and builds are stored in the
   `lab6_jenkins_home` volume, so they survive a restart. The stack is stopped
   with `docker compose down` from `lab6/`; `docker compose down -v` also
   removes the Jenkins home. The generated images can be removed with
   `docker rmi sss2026-banking-backend:jenkins sss2026-banking-frontend:jenkins`.

The Jenkins instance is left running on **http://localhost:8082** with the
credentials `admin` / `admin`.
