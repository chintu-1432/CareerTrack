
import { useState, useEffect } from 'react';
import {
  User, Mail, Lock, Save, Eye, EyeOff,
  ShieldCheck, CalendarDays, CheckCircle2,
  AlertCircle, Loader2, Settings, KeyRound
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { success, error } = useToast();

  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  const [profileErrors, setProfileErrors] = useState({});

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [passwordErrors, setPasswordErrors] = useState({});
  const [visiblePasswords, setVisiblePasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      email: user?.email || ''
    });
  }, [user?.name, user?.email]);

  const getInitials = (name) =>
    name?.trim().split(/\s+/).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric'
      })
    : 'Not available';

  const validateProfile = () => {
    const errors = {};

    if (!profileForm.name.trim()) {
      errors.name = 'Full name is required';
    } else if (profileForm.name.trim().length < 2) {
      errors.name = 'Name must contain at least 2 characters';
    }

    if (!profileForm.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)) {
      errors.email = 'Enter a valid email address';
    }

    setProfileErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePassword = () => {
    const errors = {};

    if (!passwordForm.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }

    if (!passwordForm.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (passwordForm.newPassword.length < 8) {
      errors.newPassword = 'Password must contain at least 8 characters';
    } else if (passwordForm.newPassword === passwordForm.currentPassword) {
      errors.newPassword = 'New password must differ from current password';
    }

    if (!passwordForm.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password';
    } else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({ ...prev, [name]: value }));

    if (profileErrors[name]) {
      setProfileErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));

    if (passwordErrors[name]) {
      setPasswordErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    if (!validateProfile()) return;

    setSaving(true);

    try {
      const response = await api.put('/auth/profile', {
        name: profileForm.name.trim(),
        email: profileForm.email.trim().toLowerCase()
      });

      updateUser(response.data.user);
      success('Profile updated successfully');
    } catch (err) {
      console.error('Update profile error:', err);
      error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!validatePassword()) return;

    setSaving(true);

    try {
      await api.put('/auth/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });

      success('Password changed successfully');

      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      setPasswordErrors({});
    } catch (err) {
      console.error('Change password error:', err);
      error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const togglePassword = (field) => {
    setVisiblePasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const PasswordField = ({ label, name, value, placeholder, error: fieldError }) => {
    const visible = visiblePasswords[name];

    return (
      <div className="profile-field">
        <label htmlFor={name}>
          {label} <span className="profile-required">*</span>
        </label>

        <div className={`profile-input-wrap ${fieldError ? 'has-error' : ''}`}>
          <Lock size={18} className="profile-input-icon" />

          <input
            id={name}
            name={name}
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={handlePasswordChange}
            placeholder={placeholder}
            autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
            required
            aria-invalid={Boolean(fieldError)}
          />

          <button
            type="button"
            className="profile-eye-btn"
            onClick={() => togglePassword(name)}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {fieldError && (
          <span className="profile-error">
            <AlertCircle size={13} /> {fieldError}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="profile-page">

      {/* PAGE HEADER */}
      <div className="profile-page-header">
        <div>
          <span className="profile-eyebrow">ACCOUNT SETTINGS</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and account security.</p>
        </div>

        <div className="profile-header-icon">
          <Settings size={23} />
        </div>
      </div>

      {/* PROFILE OVERVIEW */}
      <section className="profile-overview">

        <div className="profile-overview-main">
          <div className="profile-avatar">
            {getInitials(user?.name)}
          </div>

          <div className="profile-user-details">
            <h2>{user?.name || 'User'}</h2>
            <p><Mail size={15} /> {user?.email || 'No email available'}</p>

            <span className="profile-member-badge">
              <CheckCircle2 size={13} />
              CareerTrack Member
            </span>
          </div>
        </div>

        <div className="profile-member-date">
          <CalendarDays size={19} />
          <div>
            <span>MEMBER SINCE</span>
            <strong>{memberSince}</strong>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <div className="profile-settings-layout">

        <aside className="profile-nav-card">
          <span className="profile-nav-heading">ACCOUNT</span>

          <button
            type="button"
            className={`profile-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={19} />
            <span>
              <strong>Personal Information</strong>
              <small>Update your details</small>
            </span>
          </button>

          <button
            type="button"
            className={`profile-nav-item ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => setActiveTab('password')}
          >
            <ShieldCheck size={19} />
            <span>
              <strong>Security</strong>
              <small>Manage your password</small>
            </span>
          </button>

          <div className="profile-security-note">
            <Lock size={19} />
            <strong>Your account matters</strong>
            <p>Keep your account information up to date and use a strong password.</p>
          </div>
        </aside>

        <main className="profile-main-content">

          {activeTab === 'profile' && (
            <section className="profile-panel">

              <div className="profile-panel-header">
                <div className="profile-panel-icon">
                  <User size={20} />
                </div>
                <div>
                  <h3>Personal Information</h3>
                  <p>Update your name and email address.</p>
                </div>
              </div>

              <form onSubmit={handleProfileSubmit} noValidate>
                <div className="profile-form-grid">

                  <div className="profile-field">
                    <label htmlFor="name">
                      Full Name <span className="profile-required">*</span>
                    </label>

                    <div className={`profile-input-wrap ${profileErrors.name ? 'has-error' : ''}`}>
                      <User size={18} className="profile-input-icon" />
                      <input
                        id="name"
                        name="name"
                        type="text"
                        value={profileForm.name}
                        onChange={handleProfileChange}
                        placeholder="Enter your full name"
                        autoComplete="name"
                        required
                        aria-invalid={Boolean(profileErrors.name)}
                      />
                    </div>

                    {profileErrors.name && (
                      <span className="profile-error">
                        <AlertCircle size={13} /> {profileErrors.name}
                      </span>
                    )}
                  </div>

                  <div className="profile-field">
                    <label htmlFor="email">
                      Email Address <span className="profile-required">*</span>
                    </label>

                    <div className={`profile-input-wrap ${profileErrors.email ? 'has-error' : ''}`}>
                      <Mail size={18} className="profile-input-icon" />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={profileForm.email}
                        onChange={handleProfileChange}
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        aria-invalid={Boolean(profileErrors.email)}
                      />
                    </div>

                    {profileErrors.email && (
                      <span className="profile-error">
                        <AlertCircle size={13} /> {profileErrors.email}
                      </span>
                    )}
                  </div>

                </div>

                <div className="profile-form-footer">
                  <p><ShieldCheck size={15} /> Your information is securely managed.</p>

                  <button type="submit" className="profile-save-btn" disabled={saving}>
                    {saving ? (
                      <><Loader2 size={17} className="profile-spinner" /> Saving...</>
                    ) : (
                      <><Save size={17} /> Save Changes</>
                    )}
                  </button>
                </div>
              </form>
            </section>
          )}

          {activeTab === 'password' && (
            <section className="profile-panel">

              <div className="profile-panel-header">
                <div className="profile-panel-icon">
                  <KeyRound size={20} />
                </div>
                <div>
                  <h3>Change Password</h3>
                  <p>Protect your CareerTrack account with a strong password.</p>
                </div>
              </div>

              <div className="profile-password-info">
                <ShieldCheck size={20} />
                <div>
                  <strong>Password security</strong>
                  <p>Choose a password with at least 8 characters.</p>
                </div>
              </div>

              <form onSubmit={handlePasswordSubmit} noValidate>
                <div className="profile-password-fields">

                  <PasswordField
                    label="Current Password"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    placeholder="Enter current password"
                    error={passwordErrors.currentPassword}
                  />

                  <PasswordField
                    label="New Password"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    placeholder="Enter new password"
                    error={passwordErrors.newPassword}
                  />

                  <PasswordField
                    label="Confirm New Password"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    placeholder="Confirm new password"
                    error={passwordErrors.confirmPassword}
                  />

                </div>

                <div className="profile-form-footer">
                  <p><Lock size={15} /> Never share your password with anyone.</p>

                  <button type="submit" className="profile-save-btn" disabled={saving}>
                    {saving ? (
                      <><Loader2 size={17} className="profile-spinner" /> Updating...</>
                    ) : (
                      <><ShieldCheck size={17} /> Update Password</>
                    )}
                  </button>
                </div>
              </form>
            </section>
          )}

        </main>
      </div>

    </div>
  );
}
