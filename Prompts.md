# Prompts Log — VitalSync Sprint 14

1. **Initial Architecture & Phase 1 Request**:
   > Build the "Walking Skeleton" MVP of VitalSync (Healthcare EHR Dashboard, roles: Doctor / Patient) focusing ONLY on Authentication and Routing, connected end-to-end. Confirm the 8-line plan and implement Phase 1 (P0): `User` entity (`DOCTOR`/`PATIENT`), `UserRepository`, Bean Validation, `BCryptPasswordEncoder`, `GlobalExceptionHandler` (400/401/403/409 JSON), and CORS.
2. **Full Execution (Phases 2 & 3)**:
   > Proceed and implement Phase 2 (P1: HS256 `JwtService`, `/api/auth/register` & `/api/auth/login`, React split-layout Login/Register pages with editorial clinical styling) and Phase 3 (P2: `JwtAuthenticationFilter`, JSON `401`/`403` security handlers, `@PreAuthorize` protected endpoints, `AuthContext`, `ProtectedRoute`, Axios 401/expiry interceptor, dashboards, 404, Postman collection, and `README.md`).
