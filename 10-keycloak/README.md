# Keycloak: Authentication, Authorization and Identity

[Back to the general README](../README.md)

Concise notes on topic 10, followed by the Lab 7 exercise carried out in
[`lab7/`](./lab7). See [`lab7/README.md`](./lab7/README.md) for the build and run
instructions.

---

## 10 — Authentication and Authorization

**Authentication vs. authorization**
- **Authentication** answers *who are you?*: it verifies the identity
  credentials and returns **401 Unauthorized** on failure.
- **Authorization** answers *what can you access?*: it evaluates permissions and
  roles and returns **403 Forbidden** when access is denied.

**The three authentication factors**
- **Knowledge:** password, PIN or security answers.
- **Possession:** authenticator app, hardware key or SMS.
- **Inherence:** fingerprint, face recognition or voice biometrics.

**Multi-factor authentication (MFA)**
- MFA blocks **99.9%** of automated account-takeover attacks.
- Stolen passwords and phishing compromise single-factor credentials every day.
- **Two distinct factors** combine a password with a token on a physical device.
- **TOTP** provides time-based codes and **WebAuthn** provides phishing-resistant
  passkeys.

**Session management: stateful vs. stateless**

| Stateful session cookie              | Stateless bearer token                 |
| ------------------------------------ | -------------------------------------- |
| State stored in server memory/Redis  | State carried inside the signed token  |
| Needs a shared session database      | Scales horizontally across services    |
| Revoked immediately on the server    | Valid until expiry or refresh check    |
| Limited by browser CORS/SameSite     | Sent in the HTTP `Authorization` header |

**Authorization models**
- **RBAC (Role-Based Access Control):** permissions are attached to roles such
  as Admin, Editor or Viewer.
- **ABAC (Attribute-Based Access Control):** policies evaluate user, resource
  and environment attributes dynamically, e.g. `user.dept == doc.dept && time <
  18:00`.

**Why not build a custom auth system?**
- **Cryptographic pitfalls:** password hashing, salting and key rotation need
  specialist security skills.
- **Duplicated effort:** every microservice would reimplement login, password
  reset and MFA.
- **No single sign-on:** users would manage separate credentials per
  application.
- **Compliance burden:** GDPR, SOC2 and audit logging become manual work.

**OAuth 2.0**
- Lets a third-party application obtain **limited access** to a user's HTTP
  resources without exposing the password.
- **Scopes** grant granular rights such as `read:profile`.
- **Access tokens are short-lived**; OAuth 2.0 alone handles authorization, not
  authentication.
- The four roles:
  1. **Resource owner** — the end user who grants access.
  2. **Client app** — the web or mobile application requesting tokens.
  3. **Authorization server** — e.g. Keycloak, authenticates the user and issues
     tokens.
  4. **Resource server** — the protected backend API that validates tokens.

**OpenID Connect (OIDC)**
- Adds an **authentication layer** on top of OAuth 2.0.
- The `scope=openid` request activates the identity token.
- The **ID token** is a signed JWT describing who authenticated.
- The **UserInfo endpoint** is a standard REST endpoint returning profile
  claims.
- **PKCE** (Proof Key for Code Exchange) protects the authorization-code flow
  used by public clients such as browsers and mobile apps.

**Tokens**

| Token         | Purpose                                             | Audience        |
| ------------- | --------------------------------------------------- | --------------- |
| ID token      | Proves the user's identity to the client            | Client app      |
| Access token  | Authorizes API calls with `Authorization: Bearer`   | Resource server |
| Refresh token | Obtains new access tokens without a new login       | Token endpoint  |

Access tokens usually last about five minutes. Refresh rotates them.

**JSON Web Token (JWT)**
- Three Base64Url parts separated by dots:
  - **Header:** signing algorithm (e.g. `RS256`) and key id (`kid`).
  - **Payload:** claims such as `sub`, `iss`, `exp` and `roles`.
  - **Signature:** RSA signature with the private key, preventing tampering.
- **Validation by a resource server:**
  1. Download the public keys from the Keycloak **JWKS** `/certs` endpoint.
  2. Verify the cryptographic signature locally, without calling Keycloak on
     every request.
  3. Check `iss` against the realm and `aud` against the API.
  4. Reject tokens whose `exp` has passed.
  5. Extract roles and scopes to authorize the endpoint.

**Keycloak**
- Open-source **Identity and Access Management** (IAM) server managed by the
  CNCF.
- Native support for **OpenID Connect, OAuth 2.0 and SAML 2.0**.
- **Single Sign-On** across all connected web and mobile applications.
- Removes auth code from applications: login UI, MFA, password reset and
  brute-force protection are delegated to Keycloak.
- Integration:
  - The **frontend** redirects users to Keycloak for login.
  - **Keycloak** verifies credentials and issues signed JWTs.
  - The **backend API** validates bearer tokens locally through JWKS.

**Realms**
- A realm is an isolated set of users, credentials, roles, clients and signing
  keys; users of one realm cannot access another.
- Best practice: keep the default **master** realm only for Keycloak
  super-administrators and create application realms such as `banking`.

**Users, groups and roles**
- **Users:** individual accounts with profile attributes.
- **Groups:** hierarchical collections that inherit shared roles.
- **Realm roles:** global roles valid across all applications in the realm.
- **Client roles:** permissions limited to one specific application.

**Client scopes and protocol mappers**
- **Client scopes** group reusable claim and role sets required by
  applications.
- **Protocol mappers** transform user attributes, groups or roles into custom
  JWT claims.
- **Token destination** chooses whether a claim goes into the ID token, the
  access token or UserInfo.
- **Least privilege:** mobile apps receive minimal claims while backend APIs
  receive the full role mapping.

**Discovery endpoint**
- `GET https://auth.example.com/realms/{realm}/.well-known/openid-configuration`
- Advertises the authorization and token endpoints, the JWKS URI, supported
  scopes, algorithms and logout URLs.

**User federation vs. identity brokering**
- **User federation (LDAP/AD):** Keycloak connects directly to corporate
  directories; users enter credentials in the Keycloak login form.
- **Identity brokering (social/OIDC):** Keycloak delegates login to external
  providers such as Google, GitHub or Okta and never sees the password.

### Lab 7 — Full Exercise Statement

> **Local Keycloak test and addition to Docker Compose**
>
> 1 — Make the FE and BE Dockerfiles point to the `develop` branch.
> 2 — Use `/keycloak/.env.example` as a reference and create a `.env` with your
> password.
> 3 — Log into Keycloak in the admin realm as administrator.
> 4 — In the `banking` realm, add a user and log into the services.
> 5 — Add the Keycloak service to Docker Compose.

### What Was Done in This Folder

The exercise is implemented in [`lab7/`](./lab7), which is self-contained and
does not modify any previous lab. It contains the two application Dockerfiles,
the Compose stack with Keycloak and the realm imported at startup. The detailed
instructions are in [`lab7/README.md`](./lab7/README.md).

1. **Dockerfiles on `develop` (step 1).** `lab7/backend/Dockerfile` and
   `lab7/frontend/Dockerfile` clone
   `https://github.com/mmenapace/SomeBankingApp.git` with
   `--branch develop`, so they use the version with Keycloak support. The
   backend runs `fastapi run main.py --host 0.0.0.0 --port 8000`; the frontend
   runs `npm start -- --host 0.0.0.0 --port 4200`. The built images are
   `sss2026-banking-backend:keycloak` (`81fc5ae25057`) and
   `sss2026-banking-frontend:keycloak` (`ffe57df0e8d8`).
2. **`.env` file (step 2).** `lab7/.env.example` contains
   `KEYCLOAK_ADMIN_USER` and `KEYCLOAK_ADMIN_PASSWORD`; a local `lab7/.env` was
   created from it with the chosen password. `.env` is excluded by
   `lab7/.gitignore` and never committed. In the current `develop` branch the
   reference file lives at the repository root; the PDF's
   `/keycloak/.env.example` is its earlier location.
3. **Keycloak service (step 5).** `docker-compose.yaml` adds
   `quay.io/keycloak/keycloak:26.3.5` with `start-dev --import-realm`, publishes
   it on `127.0.0.1:8080` and mounts the local
   `keycloak/banking-realm.json` into `/opt/keycloak/data/import`. It also adds
   the backend on `127.0.0.1:8000` and the frontend on `4200`. The startup log
   confirms `Realm 'banking' imported` and
   `Keycloak 26.3.5 … started in 19.608s`.
4. **Administrator login (step 3).** The admin token was obtained from the
   master realm with the `admin-cli` client, and the Keycloak Administration
   Console was opened at `http://localhost:8080/admin` and logged in as `admin`.
   The console shows the `banking` realm and its users.
5. **User in the banking realm (step 4).** A user `lab7user`
   (`lab7user@example.com`, email verified) was created in the `banking` realm
   with a permanent password. The user was then logged into the banking
   frontend through the OIDC **authorization-code flow with PKCE**: Keycloak
   returned a `302`, the browser exchanged the code at
   `/realms/banking/protocol/openid-connect/token` (**200**) and the app opened
   its `/dashboard`.
6. **Authenticated API usage.** The backend rejects unauthenticated requests:
   `GET http://127.0.0.1:8000/transactions/audit` returned **401 Unauthorized**.
   After login, DevTools showed the bearer-authenticated calls
   `GET /users/me` (**200**), `GET /balances/me` (**200**) and
   `GET /transactions/audit` (**200**). The backend log confirms the same
   statuses.
7. **Banking data.** Through the app's Administration page a banking customer
   `Lab Seven` was created for the same email, with IBAN
   `DE89716711235372787672`. The dashboard then showed the €1000 checking
   balance instead of the initial “no customer matches your verified email”
   message, and `POST /users/` returned **201 Created**.
8. **Issuer and JWKS in Docker.** The browser obtains tokens from
   `http://localhost:8080`, so the token issuer is
   `http://localhost:8080/realms/banking`. Inside the Compose network the
   backend cannot reach that public URL, so its Dockerfile exposes
   `KEYCLOAK_JWKS_URL` and the Compose file points it to
   `http://keycloak:8080/realms/banking/protocol/openid-connect/certs`. The
   issuer check still uses the public URL, so signature validation succeeds
   without weakening the token checks.
9. **Persistence and reset.** Keycloak data is stored in the `keycloak-data`
   volume. The realm is imported only when the volume is first created; use
   `docker compose down -v` to re-import the realm from scratch.
10. **Cleanup.** `docker compose down` stops and removes the three containers
    and the network; `-v` also deletes the Keycloak data volume.

The stack is left running: Keycloak on **http://localhost:8080**, the backend
on **http://127.0.0.1:8000** and the frontend on **http://localhost:4200**. The
local administrator is `admin` with the password stored in the untracked
`lab7/.env`; the demo user is `lab7user`.
