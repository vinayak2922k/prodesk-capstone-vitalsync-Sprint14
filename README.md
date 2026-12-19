# VitalSync — Healthcare EHR Dashboard (Sprint 14 Walking Skeleton)

> **Walking Skeleton MVP** for **VitalSync** (roles: `DOCTOR` / `PATIENT`), focused end-to-end on **Authentication, Stateless JWT Security, and Role-Based Routing**.

---

## Architecture

```mermaid
flowchart LR
    Browser["React 18 + Vite SPA<br/>AuthContext &bull; ProtectedRoute<br/>Axios Interceptor"]
    CORS["Spring Security Filter Chain<br/>CORS + Stateless Session"]
    JWT["JwtAuthenticationFilter<br/>HS256 Signature &amp; Expiry"]
    AuthCtrl["AuthController<br/>/api/auth/register &amp; /login"]
    DashCtrl["Protected Controllers<br/>/api/users/me<br/>/api/doctor/dashboard<br/>/api/patient/dashboard"]
    DB[("PostgreSQL (Primary)<br/>or H2 (Fallback Profile)<br/>users table (BCrypt)")]

    Browser -->|"HTTPS/HTTP + Bearer JWT"| CORS
    CORS --> JWT
    JWT -->|"/api/auth/** (public)"| AuthCtrl
    JWT -->|"@PreAuthorize"| DashCtrl
    AuthCtrl --> DB
    DashCtrl --> DB
```

### Monorepo Layout

```text
/backend
  src/main/java/com/vitalsync/
    config/       -> SecurityConfig (CORS, BCryptPasswordEncoder, stateless filter chain)
    controller/   -> AuthController, UserController, DoctorDashboardController, PatientDashboardController
    dto/          -> RegisterRequest, LoginRequest, AuthResponse, UserResponse, DashboardResponse, ApiErrorResponse
    exception/    -> GlobalExceptionHandler, DuplicateEmailException, InvalidCredentialsException
    model/        -> User, Role (DOCTOR, PATIENT)
    repository/   -> UserRepository (findByEmail, existsByEmail)
    security/     -> JwtService, JwtAuthenticationFilter, CustomUserDetailsService, 401/403 JSON handlers
    service/      -> AuthService
/frontend
  src/
    api/          -> axiosClient (Bearer injection, 401/expiry auto-logout & redirect)
    components/   -> AuthSplitLayout, DashboardShell
    context/      -> AuthContext (user, token, login, logout)
    pages/        -> LandingPage, LoginPage, RegisterPage, DoctorDashboardPage, PatientDashboardPage, NotFoundPage
    routes/       -> ProtectedRoute (role-based redirect)
    utils/        -> token.js (JWT decode, expiry check, password strength)
/docs
  VitalSync_Auth.postman_collection.json
```

---

## Environment Variables

Copy `.env.example` to `.env` (or export variables in your shell). **Never commit real secrets.**

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `DB_URL` | Yes (default profile) | `jdbc:postgresql://localhost:5432/vitalsync` | JDBC URL for PostgreSQL |
| `DB_USERNAME` | Yes (default profile) | `postgres` | Database username |
| `DB_PASSWORD` | Yes (default profile) | *(empty)* | Database password |
| `JWT_SECRET` | **Yes** | *(empty)* | HS256 signing key (min 32 chars / 256-bit) |
| `JWT_EXPIRATION_MS` | No | `86400000` | Token lifetime in ms (24 hours) |
| `CORS_ALLOWED_ORIGINS` | No | `http://localhost:5173` | Comma-separated Vite origins |
| `VITE_API_BASE_URL` | No | `http://localhost:8080/api` | Backend API base URL for Axios |

---

## Setup & Run Steps

### 1. Backend (Spring Boot 3, Java 17+)

Set `JWT_SECRET` (at least 32 characters):

```powershell
$env:JWT_SECRET="vitalsync-local-dev-secret-key-at-least-32-chars"
```

**Option A — PostgreSQL (Primary):**

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/vitalsync"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="your_postgres_password"
cd backend
.\mvnw.cmd spring-boot:run
```

**Option B — H2 In-Memory Fallback (No local DB needed):**

```powershell
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.arguments=--spring.profiles.active=h2"
```

Run backend integration tests:

```powershell
cd backend
.\mvnw.cmd test
```

### 2. Frontend (React + Vite)

```powershell
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and connects to `http://localhost:8080/api`.

---

## REST API Endpoints

| Method | Path | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Any | Register `DOCTOR` or `PATIENT`; hashes password with BCrypt; returns `{ token, user }` |
| `POST` | `/api/auth/login` | Public | Any | Authenticate credentials; returns `{ token, user }` |
| `GET` | `/api/users/me` | Bearer JWT | Authenticated | Returns current authenticated `UserResponse` (never includes password) |
| `GET` | `/api/doctor/dashboard` | Bearer JWT | `DOCTOR` | Returns Doctor workspace greeting & verified user payload (`403` for `PATIENT`) |
| `GET` | `/api/patient/dashboard` | Bearer JWT | `PATIENT` | Returns Patient portal greeting & verified user payload (`403` for `DOCTOR`) |

---

## API Verification (`curl` & Postman)

Import [VitalSync_Auth.postman_collection.json](file:///c:/Users/VINAYAK%20SHARMA/OneDrive/Desktop/Prodesk%20IT/Sprint%2014/docs/VitalSync_Auth.postman_collection.json) into Postman or Thunder Client, or run the `curl` sequence below:

```bash
# 1. Register a Doctor (201 Created)
curl -i -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Elena Vance","email":"elena@vitalsync.org","password":"ClinicalPass123","role":"DOCTOR"}'

# 2. Login (200 OK — copy token from response)
curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"elena@vitalsync.org","password":"ClinicalPass123"}'

# 3. Protected call with valid token (200 OK)
curl -i http://localhost:8080/api/doctor/dashboard \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"

# 4. Protected call with NO token (401 Unauthorized JSON)
curl -i http://localhost:8080/api/doctor/dashboard

# 5. Protected call with tampered / expired token (401 Unauthorized JSON)
curl -i http://localhost:8080/api/doctor/dashboard \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>tampered"
```

---

## Manual Test Checklist

- [ ] **Register**: Submit `/register` as `DOCTOR` or `PATIENT` -> redirects to role dashboard.
- [ ] **DB Hashed Password**: Inspect `users` table (or H2 console `/h2-console`) -> `password` starts with `$2a$`/`$2b$` (BCrypt), never plain text.
- [ ] **Login**: Submit `/login` with valid credentials -> `vitalsync_token` & `vitalsync_user` stored in `localStorage`.
- [ ] **Dashboard Loads**: `/doctor/dashboard` or `/patient/dashboard` displays greeting, role badge, and server sync timestamp from backend.
- [ ] **Role Guard**: A `PATIENT` visiting `/doctor/dashboard` is redirected to `/patient/dashboard` (and backend returns `403` on cross-role API calls).
- [ ] **Logout**: Click `Sign out` -> `localStorage` cleared, redirected to `/login`.
- [ ] **Protected Route Redirect**: Visiting `/doctor/dashboard` while logged out redirects to `/login`.
- [ ] **Tampered / Expired Token**: Modify `vitalsync_token` in DevTools `localStorage` and refresh dashboard -> backend returns `401`, Axios interceptor clears `localStorage` and redirects to `/login?expired=1` with `"Session expired"` notice.
