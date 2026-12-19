import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div>
      <header className="site-header">
        <Link to="/" className="brand-mark">
          <span className="brand-wordmark">VitalSync</span>
        </Link>
      </header>

      <main className="page-container">
        <section className="editorial-hero">
          <p className="eyebrow">404 &middot; Page not found</p>
          <h1 className="hero-title">We couldn’t find that clinical route.</h1>
          <p className="hero-copy">
            The page you requested does not exist or may have moved. Return to
            the home page or sign in to your portal.
          </p>
          <div className="hero-cta-row">
            <Link to="/" className="btn-primary">
              Return home
            </Link>
            <Link to="/login" className="btn-secondary">
              Sign in
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
