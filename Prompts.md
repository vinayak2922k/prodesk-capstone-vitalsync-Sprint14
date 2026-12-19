# Prompts Log — VitalSync Sprint 14

AI assistance was used strictly for **application logic** and **CSS styling**:

1. **Backend & Frontend Auth Logic**:
   - Designed the Spring Security 6 stateless JWT filter chain (`JwtService` HS256 token generation/validation, `JwtAuthenticationFilter`, JSON `401`/`403` handlers, and `BCryptPasswordEncoder` hashing).
   - Implemented the React `AuthContext`, `ProtectedRoute` role-based redirects, and Axios request/response interceptor for token attachment and automatic `401`/expiry logout handling.

2. **CSS Styling & Layout**:
   - Crafted the `:root` editorial clinical palette (`#F6F3EE` warm off-white, `#0F4C4A` deep teal, `#E8664F` coral accent), responsive split-layout auth grid, segmented role toggle, password strength bar states, and SVG heartbeat line stroke animation.
