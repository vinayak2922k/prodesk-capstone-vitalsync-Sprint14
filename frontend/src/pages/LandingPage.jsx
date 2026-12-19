import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/token';

export default function LandingPage() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <div>
      <header className="site-header">
        <Link to="/" className="brand-mark">
          <span className="brand-wordmark">VitalSync</span>
        </Link>
        <nav className="header-actions" aria-label="Primary navigation">
          {isAuthenticated && user ? (
            <>
              <Link to={getDashboardPath(user.role)} className="btn-secondary">
                Open Dashboard
              </Link>
              <button type="button" className="btn-secondary" onClick={logout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary">
                Create account
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="page-container">
        <section className="editorial-hero">
          <p className="eyebrow">Electronic Health Record &middot; Walking Skeleton</p>
          <h1 className="hero-title">
            Clinical clarity for doctors. Quiet confidence for patients.
          </h1>
          <p className="hero-copy">
            VitalSync separates physician workspaces from patient health portals
            using stateless JWT authentication, salted BCrypt credentials, and
            role-verified API routes.
          </p>
          <div className="hero-cta-row">
            {isAuthenticated && user ? (
              <Link to={getDashboardPath(user.role)} className="btn-primary">
                Continue to {user.role === 'DOCTOR' ? 'Doctor' : 'Patient'} Portal
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary">
                  Get started
                </Link>
                <Link to="/login" className="btn-secondary">
                  Sign in to existing account
                </Link>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
