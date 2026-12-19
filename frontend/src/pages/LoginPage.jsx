import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import AuthSplitLayout from '../components/AuthSplitLayout';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/token';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionExpired = searchParams.get('expired') === '1';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await axiosClient.post('/auth/login', {
        email: email.trim(),
        password,
      });
      login(data.token, data.user);
      navigate(getDashboardPath(data.user.role), { replace: true });
    } catch (err) {
      const serverMsg =
        err.response?.data?.message ||
        'Unable to sign in. Please verify your email and password.';
      setError(serverMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Sign in to VitalSync"
      subtitle="Enter your clinical or patient credentials to continue."
    >
      {sessionExpired && !error && (
        <div className="alert-notice" role="status">
          Session expired. Please sign in again to continue.
        </div>
      )}

      {error && (
        <div className="alert-banner" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field-group">
          <label className="field-label" htmlFor="login-email">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            className="text-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@vitalsync.org"
            autoComplete="email"
            required
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="login-password">
            Password
          </label>
          <div className="password-wrap">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className="text-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="toggle-pw-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="auth-switch">
        New to VitalSync? <Link to="/register">Create an account</Link>
      </p>
    </AuthSplitLayout>
  );
}
