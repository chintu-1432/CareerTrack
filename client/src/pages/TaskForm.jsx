
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Target,
  ClipboardList,
  Link2,
  FileText,
  CalendarDays,
  Briefcase,
  Video,
  Sparkles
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

const PRIORITY_OPTIONS = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
  { value: 'Critical', label: 'Critical' }
];

const CATEGORY_OPTIONS = [
  { value: 'Research', label: 'Company Research' },
  { value: 'Technical', label: 'Technical Preparation' },
  { value: 'Behavioral', label: 'Behavioral Questions' },
  { value: 'System Design', label: 'System Design' },
  { value: 'Company', label: 'Company Specific' },
  { value: 'Other', label: 'Other' }
];

const getLocalDate = (date) => {
  if (!date) return '';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return '';

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
  const day = String(parsedDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export default function TaskForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditing = Boolean(id);
  const { success, error } = useToast();

  const [formData, setFormData] = useState({
    applicationId: '',
    interviewId: '',
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    category: 'Other'
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);

  // Fetch applications and interviews
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appsRes, interviewsRes] = await Promise.all([
          api.get('/applications?limit=100'),
          api.get('/interviews?limit=100')
        ]);

        setApplications(appsRes.data.applications || []);
        setInterviews(interviewsRes.data.interviews || []);
      } catch (err) {
        console.error('Fetch data error:', err);
        error('Failed to load application and interview options');
      }
    };

    fetchData();
  }, []);

  // Fetch task details when editing
  useEffect(() => {
    if (!isEditing) return;

    const fetchTask = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/preparation-tasks/${id}`);
        const task = response.data.task;

        setFormData({
          applicationId:
            task.applicationId?._id || task.applicationId || '',
          interviewId:
            task.interviewId?._id || task.interviewId || '',
          title: task.title || '',
          description: task.description || '',
          priority: task.priority || 'Medium',
          dueDate: getLocalDate(task.dueDate),
          category: task.category || 'Other'
        });
      } catch (err) {
        console.error('Fetch task error:', err);
        error('Failed to load task');
        navigate('/preparation-tasks');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [id, isEditing, navigate]);

  // Handle field changes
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

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Task title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Task title must contain at least 3 characters';
    }

    if (formData.dueDate) {
      const selectedDate = new Date(`${formData.dueDate}T00:00:00`);

      if (Number.isNaN(selectedDate.getTime())) {
        newErrors.dueDate = 'Please select a valid due date';
      }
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
        title: formData.title.trim(),
        description: formData.description.trim(),
        dueDate: formData.dueDate
          ? new Date(`${formData.dueDate}T00:00:00`)
          : null
      };

      if (isEditing) {
        await api.put(`/preparation-tasks/${id}`, payload);
        success('Task updated successfully');
      } else {
        await api.post('/preparation-tasks', payload);
        success('Task created successfully');
      }

      navigate('/preparation-tasks');
    } catch (err) {
      console.error('Submit task error:', err);

      error(
        err.response?.data?.message || 'Failed to save task'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/preparation-tasks');
  };

  if (loading) {
    return (
      <div className="modern-task-loading">
        <div className="modern-task-spinner"></div>
        <h3>Loading task details...</h3>
        <p>Please wait while we prepare your form.</p>
      </div>
    );
  }

  return (
    <div className="modern-task-form-page">

      {/* Page Header */}
      <div className="task-form-heading">

        <div className="task-form-heading-top">
          <Button
            variant="secondary"
            size="md"
            onClick={handleCancel}
            leftIcon={<ArrowLeft size={17} />}
          >
            Back to Tasks
          </Button>

          <div className="task-form-heading-label">
            <Target size={15} />
            PREPARATION MANAGEMENT
          </div>
        </div>

        <h1>
          {isEditing ? 'Edit Preparation Task' : 'Create New Task'}
        </h1>

        <p>
          {isEditing
            ? 'Update your preparation details and keep your learning journey on track.'
            : 'Plan your preparation, organize your activities, and stay one step ahead.'}
        </p>

      </div>

      <form onSubmit={handleSubmit} noValidate>

        {/* Task Details */}
        <Card>
          <CardHeader>
            <div className="task-form-section-heading">
              <div className="task-form-section-icon blue">
                <ClipboardList size={20} />
              </div>

              <div>
                <CardTitle>Task Details</CardTitle>
                <p>Enter the basic information about your task.</p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="task-form-grid">

              <div className="task-form-full">
                <Input
                  label="Task Title *"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  error={errors.title}
                  placeholder="e.g. Practice Java interview questions"
                  required
                  autoFocus
                />
              </div>

              <Select
                label="Priority"
                name="priority"
                options={PRIORITY_OPTIONS}
                value={formData.priority}
                onChange={handleChange}
                placeholder="Select priority"
              />

              <Select
                label="Category"
                name="category"
                options={CATEGORY_OPTIONS}
                value={formData.category}
                onChange={handleChange}
                placeholder="Select category"
              />

              <div className="task-form-full">
                <Input
                  label="Due Date"
                  name="dueDate"
                  type="date"
                  value={formData.dueDate}
                  onChange={handleChange}
                  error={errors.dueDate}
                />
              </div>

            </div>
          </CardContent>
        </Card>

        {/* Link Task */}
        <Card>
          <CardHeader>
            <div className="task-form-section-heading">
              <div className="task-form-section-icon purple">
                <Link2 size={20} />
              </div>

              <div>
                <CardTitle>Link to Application or Interview</CardTitle>
                <p>
                  Optionally connect this task with your placement activities.
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="task-form-grid">

              <div className="task-form-field">
                <div className="task-form-field-label">
                  <Briefcase size={15} />
                  Application
                </div>

                <Select
                  name="applicationId"
                  options={[
                    {
                      value: '',
                      label: 'Select an application (optional)'
                    },
                    ...applications.map(app => ({
                      value: app._id,
                      label: `${app.company} - ${app.role}`
                    }))
                  ]}
                  value={formData.applicationId}
                  onChange={handleChange}
                  placeholder="Choose application"
                />
              </div>

              <div className="task-form-field">
                <div className="task-form-field-label">
                  <Video size={15} />
                  Interview
                </div>

                <Select
                  name="interviewId"
                  options={[
                    {
                      value: '',
                      label: 'Select an interview (optional)'
                    },
                    ...interviews.map(interview => ({
                      value: interview._id,
                      label: `${interview.company} - ${interview.round} (${new Date(interview.date).toLocaleDateString()})`
                    }))
                  ]}
                  value={formData.interviewId}
                  onChange={handleChange}
                  placeholder="Choose interview"
                />
              </div>

            </div>

            <div className="task-form-tip">
              <Sparkles size={16} />
              <span>
                Linking a task helps you organize preparation for a
                particular company or interview.
              </span>
            </div>

          </CardContent>
        </Card>

        {/* Description */}
        <Card>
          <CardHeader>
            <div className="task-form-section-heading">
              <div className="task-form-section-icon green">
                <FileText size={20} />
              </div>

              <div>
                <CardTitle>Task Description</CardTitle>
                <p>Add notes and details to help you complete this task.</p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <Textarea
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Add detailed notes, resources, links, or steps for this task..."
              rows={5}
            />

            <div className="task-form-description-hint">
              Include important topics, learning resources, or preparation steps.
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="task-form-footer">
          <div className="task-form-footer-note">
            <CalendarDays size={17} />
            <span>
              {isEditing
                ? 'Review your changes before updating.'
                : 'Make sure your task details are correct before saving.'}
            </span>
          </div>

          <div className="task-form-buttons">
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
              {isEditing ? 'Update Task' : 'Create Task'}
            </Button>
          </div>
        </div>

      </form>
    </div>
  );
}
