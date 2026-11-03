# Frontend image for the SomeBankingApp Angular client.
FROM node:22-alpine

# git is needed to clone the upstream repository at build time.
RUN apk add --no-cache git

# Clone the upstream repository instead of vendoring its files in this repo.
WORKDIR /app
RUN git clone --depth 1 https://github.com/mmenapace/SomeBankingApp.git repo

WORKDIR /app/repo/frontend

# Reproducible install from the committed lockfile.
RUN npm ci

EXPOSE 4200

# Bind to 0.0.0.0 so the dev server is reachable from outside the container.
CMD ["npm", "start", "--", "--host", "0.0.0.0", "--port", "4200"]
