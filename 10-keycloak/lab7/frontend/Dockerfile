# Frontend image for the Keycloak-enabled develop branch.
FROM node:22-alpine

# git is needed to clone the upstream repository at build time.
RUN apk add --no-cache git

# Clone the develop branch, which contains the Keycloak integration.
WORKDIR /app
RUN git clone --depth 1 --branch develop https://github.com/mmenapace/SomeBankingApp.git repo

WORKDIR /app/repo/frontend

# Reproducible install from the committed lockfile.
RUN npm ci

EXPOSE 4200

# Bind to 0.0.0.0 so the host browser can reach the development server.
CMD ["npm", "start", "--", "--host", "0.0.0.0", "--port", "4200"]
