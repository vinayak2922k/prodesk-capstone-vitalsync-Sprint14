import { Link } from 'react-router-dom';

export default function AuthSplitLayout({ title, subtitle, children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div>
          <Link to="/" className="brand-mark" aria-label="VitalSync home">
            <span className="brand-wordmark">VitalSync</span>
          </Link>

          <svg
            className="heartbeat-svg"
            viewBox="0 0 240 56"
            aria-hidden="true"
          >
            <path
              className="heartbeat-path"
              d="M4 32 L54 32 L68 32 L78 16 L90 46 L104 8 L118 42 L128 32 L168 32 L180 24 L190 32 L236 32"
            />
          </svg>

          <h1 className="aside-headline">
            Calm, role-aware care coordination.
          </h1>
          <p className="aside-copy">
            One verified clinical workspace for physicians and a clear health
            portal for patients, built around privacy from the first request.
          </p>
        </div>

        <p className="aside-footer">
          VitalSync EHR &middot; Stateless JWT authentication &amp; role-isolated portals
        </p>
      </aside>

      <main className="auth-main">
        <section className="auth-card" aria-labelledby="auth-heading">
          <h2 id="auth-heading" className="auth-title">
            {title}
          </h2>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </section>
      </main>
    </div>
  );
}
