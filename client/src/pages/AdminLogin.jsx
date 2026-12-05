import './AdminLogin.css';
import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

export default function AdminLogin() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@vibe2026.in');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success('Welcome back to EventVibe Hub!');
      navigate('/admin', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ev-login-page">
      <Helmet>
        <title>Admin Login — EventVibe Hub</title>
      </Helmet>

      <div className="ev-login-card">
        <div className="ev-login-card__brand">
          <span className="ev-login-card__logo" aria-hidden="true">
            <span className="ev-login-card__logo-dot" />
          </span>
          <span className="ev-login-card__brand-name">EventVibe Hub</span>
        </div>

        <h1 className="ev-login-card__title">Sign in to Organizer Portal</h1>
        <p className="ev-login-card__sub">
          Manage events, live page sections, Razorpay tickets, and attendee check-ins.
        </p>

        <form className="ev-login-card__form" onSubmit={handleSubmit}>
          <Input
            label="Admin Email"
            type="email"
            icon={<Mail size={16} />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@vibe2026.in"
            required
          />

          <Input
            label="Password"
            type="password"
            icon={<Lock size={16} />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />

          <Button type="submit" variant="gradient" size="lg" fullWidth loading={submitting}>
            Sign In
          </Button>
        </form>

        <div className="ev-login-card__footer">
          <Link to="/">← Back to Public Event Page</Link>
        </div>
      </div>
    </div>
  );
}

