# Backend image for the SomeBankingApp FastAPI service.
FROM python:3.12-slim

# git is needed to clone the upstream repository at build time.
RUN apt-get update \
    && apt-get install -y --no-install-recommends git \
    && rm -rf /var/lib/apt/lists/*

# Clone the upstream repository instead of vendoring its files in this repo.
WORKDIR /app
RUN git clone --depth 1 https://github.com/mmenapace/SomeBankingApp.git repo

WORKDIR /app/repo/backend

# Install the pinned requirements plus the FastAPI CLI (fastapi[standard]).
RUN pip install --no-cache-dir -r requirements.txt "fastapi[standard]"

EXPOSE 8000

# Deployment command documented by the upstream project.
CMD ["fastapi", "run", "main.py", "--host", "0.0.0.0", "--port", "8000"]
