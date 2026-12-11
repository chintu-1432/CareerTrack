
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  CalendarDays,
  Building2,
  Video,
  MapPin,
  ClipboardList,
  Clock,
  Link as LinkIcon,
  FileText
} from 'lucide-react';

import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Textarea from '../components/ui/Textarea';
import Card, {
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter
} from '../components/ui/Card';

const ROUND_OPTIONS = [
  { value: 'Phone Screen', label: 'Phone Screen' },
  { value: 'Technical Round 1', label: 'Technical Round 1' },
  { value: 'Technical Round 2', label: 'Technical Round 2' },
  { value: 'System Design', label: 'System Design' },
  { value: 'Behavioral', label: 'Behavioral' },
  { value: 'HR Round', label: 'HR Round' },
  { value: 'Final Round', label: 'Final Round' },
  { value: 'Other', label: 'Other' }
];

const TYPE_OPTIONS = [
  { value: 'Phone', label: 'Phone' },
  { value: 'Video', label: 'Video Call' },
  { value: 'In-person', label: 'In-person' },
  { value: 'Technical', label: 'Technical Assessment' },
  { value: 'HR', label: 'HR Interview' },
  { value: 'Other', label: 'Other' }
];

const STATUS_OPTIONS = [
  { value: 'Scheduled', label: 'Scheduled' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Cancelled', label: 'Cancelled' },
  { value: 'Rescheduled', label: 'Rescheduled' }
];

const getToday = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  return new Date(today.getTime() - offset * 60000)
    .toISOString()
    .split('T')[0];
};

export default function InterviewForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { success, error } = useToast();

  const [formData, setFormData] = useState({
    applicationId: '',
    company: '',
    round: '',
    date: getToday(),
    time: '10:00',
    duration: 60,
    type: 'Video',
    meetingLink: '',
    location: '',
    notes: '',
    status: 'Scheduled'
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [applications, setApplications] = useState([]);

  // Load applications
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get('/applications?limit=100');
        setApplications(response.data.applications || []);
      } catch (err) {
        console.error('Fetch applications error:', err);
        error('Failed to load applications');
      }
    };

    fetchApplications();
  }, [error]);

  // Load interview when editing
  useEffect(() => {
    if (!isEditing) return;

    const fetchInterview = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/interviews/${id}`);
        const interview = response.data.interview;

        setFormData({
          applicationId:
            interview.applicationId?._id ||
            interview.applicationId ||
            '',
          company: interview.company || '',
          round: interview.round || '',
          date: interview.date
            ? new Date(interview.date).toISOString().split('T')[0]
            : getToday(),
          time: interview.time || '10:00',
          duration: interview.duration || 60,
          type: interview.type || 'Video',
          meetingLink: interview.meetingLink || '',
          location: interview.location || '',
          notes: interview.notes || '',
          status: interview.status || 'Scheduled'
        });
      } catch (err) {
        console.error('Fetch interview error:', err);
        error('Failed to load interview');
        navigate('/interviews');
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id, isEditing, navigate, error]);

  // Handle normal field changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Auto-fill company from selected application
  const handleApplicationChange = (e) => {
    const applicationId = e.target.value;

    const selectedApp = applications.find(
      app => app._id === applicationId
    );

    setFormData(prev => ({
      ...prev,
      applicationId,
      company: selectedApp ? selectedApp.company : prev.company
    }));

    if (errors.applicationId) {
      setErrors(prev => ({
        ...prev,
        applicationId: ''
      }));
    }
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.applicationId) {
      newErrors.applicationId = 'Please select an application';
    }

    if (!formData.company.trim()) {
      newErrors.company = 'Company name is required';
    }

    if (!formData.round.trim()) {
      newErrors.round = 'Interview round is required';
    }

    if (!formData.date) {
      newErrors.date = 'Interview date is required';
    }

    if (!formData.time) {
      newErrors.time = 'Interview time is required';
    }

    if (
      formData.meetingLink &&
      !/^https?:\/\/.+/.test(formData.meetingLink)
    ) {
      newErrors.meetingLink =
        'Enter a valid URL starting with http:// or https://';
    }

    const duration = Number(formData.duration);

    if (!duration || duration < 15 || duration > 480) {
      newErrors.duration = 'Duration must be between 15 and 480 minutes';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        date: formData.date
          ? new Date(formData.date)
          : undefined,
        duration: parseInt(formData.duration, 10) || 60
      };

      if (isEditing) {
        await api.put(`/interviews/${id}`, payload);
        success('Interview updated successfully');
      } else {
        await api.post('/interviews', payload);
        success('Interview scheduled successfully');
      }

      navigate('/interviews');
    } catch (err) {
      console.error('Submit interview error:', err);

      error(
        err.response?.data?.message ||
        'Failed to save interview'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/interviews');
  };

  if (loading) {
    return (
      <div className="interview-form-loading">
        <div className="spinner-lg"></div>
        <p>Loading interview details...</p>
      </div>
    );
  }

  return (
    <div className="interview-form-page modern-interview-form">

      {/* Page Header */}
      <div className="interview-form-heading">

        <button
          type="button"
          className="interview-back-button"
          onClick={handleCancel}
        >
          <ArrowLeft size={17} />
          Back to Interviews
        </button>

        <div className="interview-form-title">
          <div className="interview-form-title-icon">
            <CalendarDays size={25} />
          </div>

          <div>
            <div className="interviews-eyebrow">
              CAREERTRACK / INTERVIEWS
            </div>

            <h1>
              {isEditing ? 'Edit Interview' : 'Schedule Interview'}
            </h1>

            <p>
              {isEditing
                ? 'Update your interview details and stay organized.'
                : 'Add a new interview and prepare for your next opportunity.'}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>

        {/* Interview Details */}
        <Card>
          <CardHeader>
            <div className="interview-section-heading">
              <div className="interview-section-icon blue">
                <Building2 size={19} />
              </div>

              <div>
                <CardTitle>Interview Details</CardTitle>
                <p>Enter the company and interview information.</p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="interview-form-grid">

              <Select
                label="Application *"
                name="applicationId"
                options={[
                  {
                    value: '',
                    label: 'Select an application'
                  },
                  ...applications.map(app => ({
                    value: app._id,
                    label: `${app.company} - ${app.role}`
                  }))
                ]}
                value={formData.applicationId}
                onChange={handleApplicationChange}
                error={errors.applicationId}
                placeholder="Select an application"
                required
              />

              <Input
                label="Company *"
                name="company"
                value={formData.company}
                onChange={handleChange}
                error={errors.company}
                placeholder="Enter company name"
                required
              />

              <Select
                label="Interview Round *"
                name="round"
                options={ROUND_OPTIONS}
                value={formData.round}
                onChange={handleChange}
                error={errors.round}
                placeholder="Select interview round"
                required
              />

              <Select
                label="Interview Type"
                name="type"
                options={TYPE_OPTIONS}
                value={formData.type}
                onChange={handleChange}
                placeholder="Select interview type"
              />

            </div>
          </CardContent>
        </Card>

        {/* Schedule */}
        <Card>
          <CardHeader>
            <div className="interview-section-heading">
              <div className="interview-section-icon purple">
                <Clock size={19} />
              </div>

              <div>
                <CardTitle>Schedule & Duration</CardTitle>
                <p>Choose the date, time, and expected duration.</p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="interview-form-grid">

              <Input
                label="Interview Date *"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                error={errors.date}
                required
              />

              <Input
                label="Interview Time *"
                name="time"
                type="time"
                value={formData.time}
                onChange={handleChange}
                error={errors.time}
                required
              />

              <Input
                label="Duration (minutes)"
                name="duration"
                type="number"
                value={formData.duration}
                onChange={handleChange}
                error={errors.duration}
                placeholder="60"
                min={15}
                max={480}
                step={15}
              />

              <Select
                label="Interview Status"
                name="status"
                options={STATUS_OPTIONS}
                value={formData.status}
                onChange={handleChange}
                placeholder="Select status"
              />

            </div>
          </CardContent>
        </Card>

        {/* Location and Meeting */}
        <Card>
          <CardHeader>
            <div className="interview-section-heading">
              <div className="interview-section-icon green">
                <Video size={19} />
              </div>

              <div>
                <CardTitle>Location & Meeting Information</CardTitle>
                <p>Add your online meeting link or office location.</p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="interview-form-grid">

              <div className="interview-form-full">
                <Input
                  label="Meeting Link"
                  name="meetingLink"
                  value={formData.meetingLink}
                  onChange={handleChange}
                  error={errors.meetingLink}
                  placeholder="https://meet.google.com/xxx-xxxx-xxx"
                  type="url"
                />

                <p className="interview-field-hint">
                  <LinkIcon size={13} />
                  Add your Google Meet, Zoom, or Microsoft Teams link.
                </p>
              </div>

              <div className="interview-form-full">
                <Input
                  label="Physical Location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Office address or meeting room"
                />

                <p className="interview-field-hint">
                  <MapPin size={13} />
                  Enter the office address for in-person interviews.
                </p>
              </div>

            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card>
          <CardHeader>
            <div className="interview-section-heading">
              <div className="interview-section-icon orange">
                <FileText size={19} />
              </div>

              <div>
                <CardTitle>Notes & Preparation</CardTitle>
                <p>Keep important reminders for your interview.</p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <Textarea
              label="Interview Notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Add interview notes, preparation reminders, questions to ask..."
              rows={5}
            />
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="interview-form-actions">
          <div className="interview-form-action-info">
            <span className="interview-required-dot">*</span>
            Required fields
          </div>

          <div className="interview-form-action-buttons">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={handleCancel}
              disabled={submitting}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              disabled={submitting}
              leftIcon={<Save size={18} />}
            >
              {isEditing ? 'Update Interview' : 'Schedule Interview'}
            </Button>
          </div>
        </div>

      </form>
    </div>
  );
}
