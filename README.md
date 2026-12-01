# SSS2026 — Strumenti di Sviluppo Software

Repository for the **CI/CD (Continuous Integration / Continuous Deployment)**
part of the *Strumenti di Sviluppo Software* course on the Università degli Studi di Genova.

## The course in context

*Strumenti di Sviluppo Software* covers the tools and practices behind modern
software development: version control and collaboration, build and dependency
management, automated testing, containers, and the automation of the delivery
process.

This repository focuses on the **CI/CD** block. CI/CD is the set of practices
and tools that turn a code change into a reliable release with as little manual
work as possible:

- **Continuous Integration (CI)** — every change pushed to the shared
  repository is built and tested automatically, so integration errors are found
  immediately.
- **Continuous Delivery (CD)** — every validated change is packaged and kept
  ready to be deployed at any time.
- **Continuous Deployment** — the validated change is released to production
  automatically, without manual intervention.

A pipeline typically runs **source control → build → automated tests →
quality and security checks → package (e.g. a container image) → deploy →
monitor**. The course builds this pipeline step by step, and every stage is
practised in this repository.

## Repository layout

```text
SSS2026/
├── README.md              # this general overview
├── 01,02,03-git/          # Git part
│   ├── README.md          # specific README (topics 01, 02 and 03 + Lab 1)
│   ├── lecture_notes/     # course PDFs for this part
│   └── lab1/              # Lab 1 output (file1.txt)
├── 04,05,06,08-docker/    # Docker part
│   ├── README.md          # specific README (topics 04, 05, 06, 08 + Labs 2, 3 and 5)
│   ├── lecture_notes/     # course PDFs for this part
│   ├── lab2/              # Docker lab (Dockerfile, HTML page and instructions)
│   ├── lab3/              # Web app lab (backend and frontend Dockerfiles)
│   └── lab5/              # Compose lab (backend, frontend and reverse proxy)
├── 07-cloud/              # Cloud part
│   ├── README.md          # specific README (topic 07 + Lab 4)
│   └── lecture_notes/     # course PDFs for this part
├── 09-jenkins/            # Jenkins part
│   ├── README.md          # specific README (topic 09 + Lab 6)
│   ├── lecture_notes/     # course PDFs for this part
│   └── lab6/              # Jenkins lab (Docker Compose, JCasC setup and Jenkinsfile)
└── 10-keycloak/           # Keycloak part
    ├── README.md          # specific README (topic 10 + Lab 7)
    ├── lecture_notes/     # course PDFs for this part
    └── lab7/              # Keycloak lab (Compose, realm and auth Dockerfiles)
```

## Part READMEs

Direct links to the specific README of each part. New links will be appended
here as the remaining parts are added.

- [Git — version control, collaboration and open source (01–03)](./01,02,03-git/README.md)
- [Docker — containerization, CLI, Dockerfile, Web APIs and Compose (04–06, 08)](./04,05,06,08-docker/README.md)
- [Cloud — cloud computing, containers and Azure (07)](./07-cloud/README.md)
- [Jenkins — automation server, pipelines and CI/CD (09)](./09-jenkins/README.md)
- [Keycloak — authentication, authorization and identity (10)](./10-keycloak/README.md)
