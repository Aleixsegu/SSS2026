# Lab 6 — Jenkins Automation Server in Docker

[Back to the Jenkins notes](../README.md)

A Jenkins LTS instance running in Docker, configured automatically with
**Configuration as Code** (JCasC), that clones this repository and builds the
frontend and backend Docker images from Lab 3.

This folder is self-contained: it does not change any previous exercise. The
images are built from the Dockerfiles that already live in
`04,05,06,08-docker/lab3`, which are cloned from the personal repository at
build time.

## Requirements

- Docker Engine or Docker Desktop installed and running.
- Docker Compose v2 (`docker compose`).
- Ports `8082` (web UI) and `50000` (agent port) free on the host.
- Internet access during the build and the Jenkins build (to pull plugins and
  clone the repository).

## Structure

```text
lab6/
├── docker-compose.yaml       # Jenkins controller + Docker socket + volume
├── jenkins/
│   ├── Dockerfile            # jenkins/jenkins:lts-jdk17 + Docker CLI + plugins
│   ├── plugins.txt           # plugins pre-installed at image build time
│   ├── casc.yaml             # admin user, jobs and JCasC configuration
│   └── jenkinsfile           # declarative pipeline (pipeline as code)
└── README.md
```

The `jenkins/jenkinsfile` file corresponds to the PDF's
`[root_dir]/jenkins/jenkinsfile`, using `lab6/` as the root of the lab
repository.

## Build and start

From this folder (`09-jenkins/lab6`):

```bash
docker compose up -d --build
```

The first start downloads the Jenkins image, installs the plugins and applies
`jenkins/casc.yaml`. It can take a few minutes. Follow the boot with:

```bash
docker compose logs -f jenkins
```

Wait for `Jenkins is fully up and running` in the logs, then open
**http://localhost:8082**.

## Credentials and initialization

The PDF's manual initialization (read the initial admin password from
`/var/jenkins_home/secrets/initialAdminPassword`, choose the suggested plugins)
is automated here:

- `JAVA_OPTS=-Djenkins.install.runSetupWizard=false` skips the setup wizard.
- JCasC creates the local administrator `admin` with password `admin`.
- `plugins.txt` pre-installs `configuration-as-code`, `job-dsl`,
  `workflow-aggregator` and `git`.

Credentials used in this lab:

| User    | Password |
| ------- | -------- |
| `admin` | `admin`  |

This is a local lab instance; do not reuse these credentials anywhere else.

## Pre-configured job

JCasC creates the freestyle job requested by the PDF.

### `banking-freestyle`

A freestyle job that performs the PDF's steps 3 and 5:

- **SCM:** `https://github.com/Aleixsegu/SSS2026.git`, branch `*/main`.
- **Build step:** runs Docker against the mounted host daemon and builds:

```bash
docker build -t sss2026-banking-backend:jenkins ./04,05,06,08-docker/lab3/backend
docker build -t sss2026-banking-frontend:jenkins ./04,05,06,08-docker/lab3/frontend
```

The workspace is the cloned personal repository, so the two Dockerfiles are the
ones committed in Lab 3.

## Pipeline as code (Jenkinsfile)

`jenkins/jenkinsfile` is the declarative pipeline version of the same flow. It
has the stages `Clone repository`, `Check Docker`, `Build backend`,
`Build frontend` and `Verify images`, and it clones the personal repository
explicitly so it can also be pasted inline. It was validated by running its
content as a temporary **Pipeline script** job, which completed successfully.

To run it as a real pipeline job, create a **Pipeline** job in Jenkins and:

1. Select **Pipeline script from SCM**.
2. Set the SCM to Git with the repository URL and branch `*/main`.
3. Set **Script Path** to `09-jenkins/lab6/jenkins/jenkinsfile`.

This requires the Jenkinsfile to be present in the remote repository. The
freestyle job runs the same build without that requirement.

## Run a build

From the web UI: open the job and click **Build Now**.

From the shell (POST requests need a crumb tied to the same session, so the
cookie jar must be kept):

```bash
COOKIE=$(mktemp)
curl -s -c "$COOKIE" -u admin:admin \
  http://localhost:8082/crumbIssuer/api/json -o /tmp/crumb.json
CRUMB=$(sed -E 's/.*"crumb":"([^"]+)".*/\1/' /tmp/crumb.json)
curl -s -b "$COOKIE" -u admin:admin -H "Jenkins-Crumb: $CRUMB" \
  -X POST http://localhost:8082/job/banking-freestyle/build
```

Watch the build:

```bash
curl -u admin:admin http://localhost:8082/job/banking-freestyle/lastBuild/consoleText
```

A successful build ends with:

```text
sss2026-banking-backend:jenkins  <image-id>
sss2026-banking-frontend:jenkins <image-id>
Finished: SUCCESS
```

## Docker inside Jenkins

The Jenkins controller does not run its own Docker daemon. The host Docker
socket is mounted at `/var/run/docker.sock`, and the Docker CLI is copied into
the image from `docker:27-cli` (Docker-outside-of-Docker). Builds are therefore
executed by the host daemon, and the resulting images are visible with
`docker images` on the host too.

The container runs as `root` so it can access the socket. This is acceptable for
a local lab but not a production configuration; a production setup would use a
dedicated agent, a socket proxy or rootless Docker with a matching group.

## Persistence and cleanup

Jenkins data (jobs, builds, users) lives in the `lab6_jenkins_home` named
volume, so it survives `docker compose down` and `docker compose up`.

```bash
docker compose stop          # stop the controller
docker compose down          # remove the container and network
docker compose down -v       # also delete the Jenkins home volume
```

The images built by the job can be removed with
`docker rmi sss2026-banking-backend:jenkins sss2026-banking-frontend:jenkins`.

## Rebuild after changes

```bash
docker compose up -d --build --force-recreate
```

If only the jobs change in `jenkins/casc.yaml`, rerun
`docker compose up -d --force-recreate`; JCasC re-applies the configuration on
startup.
