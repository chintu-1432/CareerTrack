
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Lock,
  BriefcaseBusiness,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const result = await login(
        formData.email.trim(),
        formData.password
      );

      if (result?.success) {
        navigate(from, { replace: true });
      }
    } catch (err) {
      console.error('Login failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-scene">

      {/* Animated background elements */}
      <div className="login-orb login-orb-one" />
      <div className="login-orb login-orb-two" />
      <div className="login-orb login-orb-three" />

      <div className="login-glass-card">

        {/* Brand */}
        <Link to="/login" className="login-brand">
          <span className="login-brand-icon">
            <BriefcaseBusiness size={25} />
          </span>

          <span>
            Career<span>Track</span>
          </span>
        </Link>

        {/* Header */}
        <div className="login-heading">

          <div className="login-heading-icon">
            <Lock size={23} />
          </div>

          <h1>Welcome back</h1>

          <p>
            Sign in to continue your career journey.
          </p>

        </div>

        {/* Login Form */}
        <form
          onSubmit={handleSubmit}
          className="login-form"
          noValidate
        >

          {/* Email */}
          <div className="login-form-field">

            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="Enter your email"
              required
              autoComplete="email"
              autoFocus
            />

            <Mail className="login-field-icon" size={18} />

          </div>

          {/* Password */}
          <div className="login-form-field">

            <label
              htmlFor="login-password"
              className="login-field-label"
            >
              Password <span>*</span>
            </label>

            <div
              className={`login-password-box ${
                errors.password ? 'has-error' : ''
              }`}
            >

              <Lock
                size={18}
                className="login-password-lock"
              />

              <input
                type={showPassword ? 'text' : 'password'}
                id="login-password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? 'login-password-error' : undefined
                }
              />

              <button
                type="button"
                className="login-password-toggle"
                onClick={() =>
                  setShowPassword((prev) => !prev)
                }
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
                aria-pressed={showPassword}
              >
                {showPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />
                }
              </button>

            </div>

            {errors.password && (
              <p
                id="login-password-error"
                className="login-error-message"
                role="alert"
              >
                {errors.password}
              </p>
            )}

          </div>

          {/* Remember me and forgot password */}
          <div className="login-options">

            <label className="login-remember">
              <input type="checkbox" name="remember" />
              <span className="login-checkbox" />
              <span>Remember me</span>
            </label>

            <Link
              to="/forgot-password"
              className="login-forgot-link"
            >
              Forgot password?
            </Link>

          </div>

          {/* Sign in button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
            disabled={loading}
            className="login-submit-button"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="spinning" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </Button>

        </form>

        {/* Register link */}
        <div className="login-register-link">
          <span>New here?</span>
          <Link to="/register">Create account</Link>
        </div>

        {/* Security */}
        <div className="login-security">
          <ShieldCheck size={15} />
          <span>Your information is securely protected.</span>
        </div>

        <div className="login-card-decoration">
          <Sparkles size={15} />
        </div>

      </div>

      <div className="login-bottom-caption">
        <span>BUILD YOUR FUTURE</span>
        <span className="login-caption-dot" />
        <span>ONE STEP AT A TIME</span>
      </div>

    </div>
  );
}
