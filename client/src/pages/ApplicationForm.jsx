
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Save, Building2, BriefcaseBusiness,
  MapPin, Wallet, CalendarDays, Link as LinkIcon,
  FileText, StickyNote, Loader2, CheckCircle2,
  ClipboardList
} from 'lucide-react';

import api from '../services/api';
import { useToast } from '../context/ToastContext';

const STATUS_OPTIONS = [
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected'
];

const JOB_TYPE_OPTIONS = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Remote'
];

function getToday() {
  const date = new Date();
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );
  return localDate.toISOString().split('T')[0];
}

function formatDate(date) {
  if (!date) return '';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return '';

  const localDate = new Date(
    parsed.getTime() - parsed.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().split('T')[0];
}

const initialFormData = {
  company: '',
  role: '',
  location: '',
  jobType: 'Full-time',
  salary: '',
  jobDescription: '',
  jobUrl: '',
  status: 'Applied',
  appliedDate: getToday(),
  interviewDate: '',
  notes: ''
};

export default function ApplicationForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditing = Boolean(id);

  const { success, error } = useToast();

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditing) return;

    let active = true;

    const fetchApplication = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/applications/${id}`);
        const app = response.data.application;

        if (!active) return;

        setFormData({
          company: app.company || '',
          role: app.role || '',
          location: app.location || '',
          jobType: app.jobType || 'Full-time',
          salary: app.salary || '',
          jobDescription: app.jobDescription || '',
          jobUrl: app.jobUrl || '',
          status: app.status || 'Applied',
          appliedDate: formatDate(app.appliedDate) || getToday(),
          interviewDate: formatDate(app.interviewDate),
          notes: app.notes || ''
        });
      } catch (err) {
        if (!active) return;

        console.error('Fetch application error:', err);
        error(err.response?.data?.message || 'Failed to load application');
        navigate('/applications');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchApplication();

    return () => {
      active = false;
    };
  }, [id, isEditing, navigate, error]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    setErrors(prev => ({
      ...prev,
      [name]: ''
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.company.trim()) {
      newErrors.company = 'Company name is required';
    }

    if (!formData.role.trim()) {
      newErrors.role = 'Job role is required';
    }

    if (
      formData.jobUrl.trim() &&
      !/^https?:\/\/[^\s]+$/i.test(formData.jobUrl.trim())
    ) {
      newErrors.jobUrl = 'Enter a valid URL starting with http:// or https://';
    }

    if (
      formData.appliedDate &&
      !/^\d{4}-\d{2}-\d{2}$/.test(formData.appliedDate)
    ) {
      newErrors.appliedDate = 'Enter a valid applied date';
    }

    if (
      formData.interviewDate &&
      !/^\d{4}-\d{2}-\d{2}$/.test(formData.interviewDate)
    ) {
      newErrors.interviewDate = 'Enter a valid interview date';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting || !validateForm()) return;

    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        company: formData.company.trim(),
        role: formData.role.trim(),
        location: formData.location.trim(),
        salary: formData.salary.trim(),
        jobUrl: formData.jobUrl.trim(),
        jobDescription: formData.jobDescription.trim(),
        notes: formData.notes.trim(),
        appliedDate: formData.appliedDate || undefined,
        interviewDate: formData.interviewDate || null
      };

      if (isEditing) {
        await api.put(`/applications/${id}`, payload);
        success('Application updated successfully');
      } else {
        await api.post('/applications', payload);
        success('Application created successfully');
      }

      navigate('/applications');
    } catch (err) {
      console.error('Save application error:', err);
      error(
        err.response?.data?.message ||
        'Unable to save application. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (!submitting) navigate('/applications');
  };

  if (loading) {
    return (
      <div className="application-form-loading">
        <Loader2 size={38} className="application-form-spinner" />
        <h3>Loading application</h3>
        <p>Please wait while we retrieve your information.</p>
      </div>
    );
  }

  const statusClass = formData.status.toLowerCase();

  return (
    <div className="application-form-page">

      {/* HEADER */}
      <header className="application-form-header">

        <div className="application-form-heading">

          <button
            type="button"
            className="application-back-btn"
            onClick={handleCancel}
          >
            <ArrowLeft size={17} />
            Back to Applications
          </button>

          <div className="application-heading-content">
            <div className="application-heading-icon">
              <BriefcaseBusiness size={25} />
            </div>

            <div>
              <span className="application-form-eyebrow">
                CAREER MANAGEMENT
              </span>

              <h1>
                {isEditing ? 'Edit Application' : 'Add New Application'}
              </h1>

              <p>
                {isEditing
                  ? 'Update your job application information and stay organized.'
                  : 'Add a new opportunity and keep your job search organized.'}
              </p>
            </div>
          </div>

        </div>

        <div className="application-form-header-status">
          <span className="application-live-dot" />
          {isEditing ? 'Editing application' : 'New application'}
        </div>

      </header>

      <form
        className="application-modern-form"
        onSubmit={handleSubmit}
        noValidate
      >

        {/* BASIC INFORMATION */}
        <section className="application-form-section">

          <div className="application-section-heading">
            <div className="application-section-icon blue">
              <Building2 size={20} />
            </div>

            <div>
              <h2>Basic Information</h2>
              <p>Tell us about the company and job opportunity.</p>
            </div>
          </div>

          <div className="application-form-grid">

            <div className="application-field">
              <label htmlFor="company">
                Company Name <span>*</span>
              </label>

              <div className={`application-input-wrapper ${errors.company ? 'has-error' : ''}`}>
                <Building2 size={17} />

                <input
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="e.g. Google, Microsoft"
                  autoFocus
                  required
                />
              </div>

              {errors.company && (
                <small className="application-field-error">
                  {errors.company}
                </small>
              )}
            </div>

            <div className="application-field">
              <label htmlFor="role">
                Job Role <span>*</span>
              </label>

              <div className={`application-input-wrapper ${errors.role ? 'has-error' : ''}`}>
                <BriefcaseBusiness size={17} />

                <input
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  placeholder="e.g. Software Developer"
                  required
                />
              </div>

              {errors.role && (
                <small className="application-field-error">
                  {errors.role}
                </small>
              )}
            </div>

            <div className="application-field">
              <label htmlFor="location">Job Location</label>

              <div className="application-input-wrapper">
                <MapPin size={17} />

                <input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Bangalore, Hyderabad, Remote"
                />
              </div>
            </div>

            <div className="application-field">
              <label htmlFor="jobType">Employment Type</label>

              <div className="application-input-wrapper">
                <BriefcaseBusiness size={17} />

                <select
                  id="jobType"
                  name="jobType"
                  value={formData.jobType}
                  onChange={handleChange}
                >
                  {JOB_TYPE_OPTIONS.map(type => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="application-field">
              <label htmlFor="salary">Salary Range</label>

              <div className="application-input-wrapper">
                <Wallet size={17} />

                <input
                  id="salary"
                  name="salary"
                  value={formData.salary}
                  onChange={handleChange}
                  placeholder="e.g. ₹4 LPA - ₹6 LPA"
                />
              </div>
            </div>

            <div className="application-field">
              <label htmlFor="status">Application Status</label>

              <div className={`application-input-wrapper application-status-input ${statusClass}`}>
                <ClipboardList size={17} />

                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  {STATUS_OPTIONS.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

          </div>
        </section>

        {/* DATES */}
        <section className="application-form-section">

          <div className="application-section-heading">
            <div className="application-section-icon purple">
              <CalendarDays size={20} />
            </div>

            <div>
              <h2>Important Dates</h2>
              <p>Track when you applied and your upcoming interview.</p>
            </div>
          </div>

          <div className="application-form-grid">

            <div className="application-field">
              <label htmlFor="appliedDate">
                Applied Date
              </label>

              <div className="application-input-wrapper">
                <CalendarDays size={17} />

                <input
                  type="date"
                  id="appliedDate"
                  name="appliedDate"
                  value={formData.appliedDate}
                  onChange={handleChange}
                />
              </div>

              {errors.appliedDate && (
                <small className="application-field-error">
                  {errors.appliedDate}
                </small>
              )}
            </div>

            <div className="application-field">
              <label htmlFor="interviewDate">
                Interview Date
              </label>

              <div className="application-input-wrapper">
                <CalendarDays size={17} />

                <input
                  type="date"
                  id="interviewDate"
                  name="interviewDate"
                  value={formData.interviewDate}
                  onChange={handleChange}
                />
              </div>

              {errors.interviewDate && (
                <small className="application-field-error">
                  {errors.interviewDate}
                </small>
              )}
            </div>

          </div>
        </section>

        {/* JOB DETAILS */}
        <section className="application-form-section">

          <div className="application-section-heading">
            <div className="application-section-icon orange">
              <FileText size={20} />
            </div>

            <div>
              <h2>Job Details</h2>
              <p>Save the job posting link and description.</p>
            </div>
          </div>

          <div className="application-field application-full-field">
            <label htmlFor="jobUrl">Job Posting URL</label>

            <div className={`application-input-wrapper ${errors.jobUrl ? 'has-error' : ''}`}>
              <LinkIcon size={17} />

              <input
                type="url"
                id="jobUrl"
                name="jobUrl"
                value={formData.jobUrl}
                onChange={handleChange}
                placeholder="https://company.com/careers/job-id"
              />
            </div>

            {errors.jobUrl && (
              <small className="application-field-error">
                {errors.jobUrl}
              </small>
            )}
          </div>

          <div className="application-field application-full-field">
            <label htmlFor="jobDescription">Job Description</label>

            <textarea
              id="jobDescription"
              name="jobDescription"
              value={formData.jobDescription}
              onChange={handleChange}
              placeholder="Add the job responsibilities, required skills and qualifications..."
              rows={5}
            />
          </div>

        </section>

        {/* NOTES */}
        <section className="application-form-section">

          <div className="application-section-heading">
            <div className="application-section-icon green">
              <StickyNote size={20} />
            </div>

            <div>
              <h2>Personal Notes</h2>
              <p>Keep additional information about this opportunity.</p>
            </div>
          </div>

          <div className="application-field application-full-field">
            <label htmlFor="notes">Notes</label>

            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Add recruiter details, follow-up reminders, preparation points or anything important..."
              rows={4}
            />
          </div>

        </section>

        {/* FORM FOOTER */}
        <div className="application-form-footer">

          <div className="application-required-note">
            <span>*</span> Required fields
          </div>

          <div className="application-form-actions">

            <button
              type="button"
              className="application-cancel-btn"
              onClick={handleCancel}
              disabled={submitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="application-save-btn"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="application-form-spinner" />
                  Saving...
                </>
              ) : (
                <>
                  {isEditing ? <CheckCircle2 size={18} /> : <Save size={18} />}
                  {isEditing ? 'Update Application' : 'Save Application'}
                </>
              )}
            </button>

          </div>

        </div>

      </form>

    </div>
  );
}
