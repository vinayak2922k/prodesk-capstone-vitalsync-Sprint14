import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import AuthSplitLayout from '../components/AuthSplitLayout';
import { useAuth } from '../context/AuthContext';
import { evaluatePasswordStrength, getDashboardPath } from '../utils/token';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('PATIENT');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await axiosClient.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
      login(data.token, data.user);
      navigate(getDashboardPath(data.user.role), { replace: true });
    } catch (err) {
      const serverMsg =
        err.response?.data?.message ||
        'Registration failed. Please check your details and try again.';
      setError(serverMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Create your account"
      subtitle="Choose your portal role and set a strong password."
    >
      {error && (
        <div className="alert-banner" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field-group">
          <span className="field-label" id="role-group-label">
            I am registering as
          </span>
          <div
            className="segmented-control"
            role="radiogroup"
            aria-labelledby="role-group-label"
          >
            <button
              type="button"
              role="radio"
              aria-checked={role === 'PATIENT'}
              className={`segmented-option ${role === 'PATIENT' ? 'is-active' : ''}`}
              onClick={() => setRole('PATIENT')}
            >
              Patient
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={role === 'DOCTOR'}
              className={`segmented-option ${role === 'DOCTOR' ? 'is-active' : ''}`}
              onClick={() => setRole('DOCTOR')}
            >
              Doctor
            </button>
          </div>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="register-name">
            Full name
          </label>
          <input
            id="register-name"
            type="text"
            className="text-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={role === 'DOCTOR' ? 'Dr. Elena Vance' : 'Marcus Cole'}
            autoComplete="name"
            required
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="register-email">
            Email address
          </label>
          <input
            id="register-email"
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
          <label className="field-label" htmlFor="register-password">
            Password
          </label>
          <div className="password-wrap">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              className="text-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              minLength={8}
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

          <div className="strength-row" aria-live="polite">
            <div className="strength-bars">
              {[1, 2, 3].map((bar) => {
                let cls = 'strength-bar';
                if (strength.level >= bar) {
                  if (strength.level === 1) cls += ' is-weak';
                  else if (strength.level === 2) cls += ' is-fair';
                  else cls += ' is-strong';
                }
                return <span key={bar} className={cls} />;
              })}
            </div>
            <span className="strength-label">{strength.label}</span>
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthSplitLayout>
  );
}
