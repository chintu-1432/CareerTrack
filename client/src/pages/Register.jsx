
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Eye,
  EyeOff,
  Check,
  BriefcaseBusiness,
  User,
  Lock,
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const passwordRequirements = [
  { text: 'At least 8 characters', regex: /.{8,}/ },
  { text: 'One uppercase letter', regex: /[A-Z]/ },
  { text: 'One lowercase letter', regex: /[a-z]/ },
  { text: 'One number', regex: /[0-9]/ },
  { text: 'One special character', regex: /[^A-Za-z0-9]/ }
];

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState('');

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!termsAccepted) {
      setTermsError('Please accept the Terms of Service and Privacy Policy');
    } else {
      setTermsError('');
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0 && termsAccepted;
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
      const result = await register(
        formData.name.trim(),
        formData.email.trim(),
        formData.password
      );

      if (result?.success) {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      console.error('Registration failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const strength = passwordRequirements.filter((req) =>
    req.regex.test(formData.password)
  ).length;

  const strengthLabels = [
    'Very Weak',
    'Weak',
    'Fair',
    'Good',
    'Strong'
  ];

  const strengthLabel = formData.password
    ? strengthLabels[Math.max(0, strength - 1)]
    : 'Not entered';

  return (
    <div className="register-scene">

      {/* Animated background */}
      <div className="register-orb register-orb-one" />
      <div className="register-orb register-orb-two" />

      <div className="register-layout">

        {/* LEFT PANEL */}
        <section className="register-showcase">

          <div className="showcase-top">
            <Link to="/login" className="showcase-brand">
              <span className="showcase-brand-icon">
                <BriefcaseBusiness size={23} />
              </span>

              <span>
                Career<span>Track</span>
              </span>
            </Link>

            <span className="showcase-tag">
              <Sparkles size={14} />
              Your career starts here
            </span>
          </div>

          <div className="showcase-content">

            <span className="showcase-eyebrow">
              WELCOME ABOARD
            </span>

            <h1>
              Start your
              <br />
              <span>Journey.</span>
            </h1>

            <p>
              Build your skills, prepare for interviews and take
              control of your career journey with CareerTrack.
            </p>

            {/* Registration steps */}
            <div className="showcase-steps">

              <div className="showcase-step active">
                <span className="step-number">01</span>

                <div>
                  <strong>Create your account</strong>
                  <small>Set up your personal profile</small>
                </div>

                <Check size={17} />
              </div>

              <div className="showcase-step">
                <span className="step-number">02</span>

                <div>
                  <strong>Build your profile</strong>
                  <small>Add your skills and goals</small>
                </div>
              </div>

              <div className="showcase-step">
                <span className="step-number">03</span>

                <div>
                  <strong>Track your progress</strong>
                  <small>Get ready for your next opportunity</small>
                </div>
              </div>

            </div>
          </div>

          <div className="showcase-bottom">
            <ShieldCheck size={17} />
            <span>
              Your career journey, organized in one place.
            </span>
          </div>

          <div className="showcase-decoration decoration-one" />
          <div className="showcase-decoration decoration-two" />

        </section>

        {/* RIGHT PANEL */}
        <section className="register-form-panel">

          <div className="register-form-inner">

            {/* Mobile brand */}
            <div className="register-mobile-brand">
              <span className="showcase-brand-icon">
                <BriefcaseBusiness size={22} />
              </span>

              <span>
                Career<span>Track</span>
              </span>
            </div>

            {/* Heading */}
            <div className="register-heading">

              <span className="register-heading-icon">
                <User size={22} />
              </span>

              <h2>Create your account</h2>

              <p>
                Enter your details to get started.
              </p>

            </div>

            {/* Registration form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="register-form"
            >

              <Input
                label="Full Name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                placeholder="Enter your full name"
                required
                autoComplete="name"
                autoFocus
              />

              <Input
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />

              {/* Password */}
              <div className="register-password-field">

                <label
                  htmlFor="register-password"
                  className="register-label"
                >
                  Password <span>*</span>
                </label>

                <div
                  className={`register-password-box ${
                    errors.password ? 'has-error' : ''
                  }`}
                >
                  <Lock size={18} />

                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.password)}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />
                    }
                  </button>
                </div>

                {errors.password && (
                  <p className="modern-auth-error">
                    {errors.password}
                  </p>
                )}

                {/* Password strength */}
                <div className="register-strength">

                  <div className="register-strength-heading">
                    <span>Password strength</span>
                    <strong>{strengthLabel}</strong>
                  </div>

                  <div className="register-strength-bars">
                    {passwordRequirements.map((req, index) => (
                      <span
                        key={index}
                        className={
                          req.regex.test(formData.password) ? 'met' : ''
                        }
                      />
                    ))}
                  </div>

                  <div className="register-requirements">
                    {passwordRequirements.map((req, index) => (
                      <div
                        key={index}
                        className={
                          req.regex.test(formData.password) ? 'met' : ''
                        }
                      >
                        <Check size={12} />
                        {req.text}
                      </div>
                    ))}
                  </div>

                </div>
              </div>

              {/* Confirm password */}
              <div className="register-password-field">

                <label
                  htmlFor="confirmPassword"
                  className="register-label"
                >
                  Confirm Password <span>*</span>
                </label>

                <div
                  className={`register-password-box ${
                    errors.confirmPassword ? 'has-error' : ''
                  }`}
                >
                  <Lock size={18} />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                  />
                </div>

                {errors.confirmPassword && (
                  <p className="modern-auth-error">
                    {errors.confirmPassword}
                  </p>
                )}

              </div>

              {/* Terms */}
              <div className="register-terms">

                <label>
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => {
                      setTermsAccepted(e.target.checked);

                      if (e.target.checked) {
                        setTermsError('');
                      }
                    }}
                  />

                  <span>
                    I agree to the{' '}
                    <Link to="/terms" target="_blank">
                      Terms of Service
                    </Link>
                    {' '}and{' '}
                    <Link to="/privacy" target="_blank">
                      Privacy Policy
                    </Link>
                  </span>
                </label>

                {termsError && (
                  <p className="modern-auth-error">
                    {termsError}
                  </p>
                )}

              </div>

              {/* Submit */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={loading}
                disabled={loading}
                className="register-submit"
              >
                {loading ? 'Creating account...' : 'Create Account'}

                {!loading && <ArrowRight size={18} />}
              </Button>

            </form>

            {/* Sign in */}
            <div className="register-signin">
              Already have an account?
              <Link to="/login">Sign in</Link>
            </div>

            {/* Security note */}
            <div className="register-secure-note">
              <ShieldCheck size={15} />
              Your information is securely protected.
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}
