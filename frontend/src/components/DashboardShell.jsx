import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function DashboardShell({ endpoint, expectedRole }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    axiosClient
      .get(endpoint)
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (!active) return;
        const msg =
          err.response?.data?.message ||
          'Unable to reach the protected dashboard endpoint.';
        setError(msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [endpoint]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const role = data?.user?.role || user?.role || expectedRole;

  return (
    <div>
      <header className="site-header">
        <Link to="/" className="brand-mark">
          <span className="brand-wordmark">VitalSync</span>
        </Link>
        <div className="header-actions">
          <span className={`role-badge ${role === 'PATIENT' ? 'is-patient' : ''}`}>
            {role}
          </span>
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </header>

      <main className="page-container">
        {loading && (
          <section className="surface-panel" aria-busy="true">
            <p className="eyebrow">Verifying session</p>
            <h1 className="hero-title">Loading your workspace…</h1>
          </section>
        )}

        {!loading && error && (
          <div className="alert-banner" role="alert">
            {error}
          </div>
        )}

        {!loading && data && (
          <section className="surface-panel">
            <p className="eyebrow">{data.portal}</p>
            <h1 className="hero-title">{data.greeting}</h1>
            <p className="hero-copy">{data.statusNote}</p>

            <dl className="meta-list">
              <div className="meta-item">
                <dt>Account Name</dt>
                <dd>{data.user.name}</dd>
              </div>
              <div className="meta-item">
                <dt>Email</dt>
                <dd>{data.user.email}</dd>
              </div>
              <div className="meta-item">
                <dt>Verified Role</dt>
                <dd>{data.user.role}</dd>
              </div>
              <div className="meta-item">
                <dt>Server Sync</dt>
                <dd>{new Date(data.serverTime).toLocaleString()}</dd>
              </div>
            </dl>
          </section>
        )}
      </main>
    </div>
  );
}
