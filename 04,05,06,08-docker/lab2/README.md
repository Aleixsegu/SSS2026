# Lab 2 — Local Web Server with Docker

[Back to the Docker notes](../README.md)

Small static site served by nginx and built from the `nginx:alpine` image. The
page is a client-side login demo used to practise the Docker CLI and a
`Dockerfile`.

## Requirements

- Docker Engine or Docker Desktop installed and running.
- Port `8080` free on the host.

## Structure

```text
lab2/
├── Dockerfile
└── html/
    ├── index.html
    ├── styles.css
    └── app.js
```

## Build

From this folder (`04,05,06,08-docker/lab2`):

```bash
docker build -t sss2026-web:1.0 .
docker tag sss2026-web:1.0 sss2026-web:latest
```

## Run

```bash
docker run -d --name sss2026-web -p 8080:80 sss2026-web:1.0
```

Open **http://localhost:8080**.

The login is a front-end demo: use any username with at least 3 characters and
any password with at least 6 characters. It does not authenticate against a
backend.

## Stop and clean up

```bash
docker stop sss2026-web
docker rm sss2026-web
```

## Rebuild after changing the page

```bash
docker rm -f sss2026-web
docker build -t sss2026-web:1.0 .
docker run -d --name sss2026-web -p 8080:80 sss2026-web:1.0
```

## Useful commands

```bash
docker ps
docker logs --tail 50 -t sss2026-web
docker exec sss2026-web ls -l /usr/share/nginx/html
```
