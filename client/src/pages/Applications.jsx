
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Filter, ChevronLeft, ChevronRight,
  Loader2, Trash2, Edit3, ExternalLink, BriefcaseBusiness,
  Building2, CalendarDays, CheckCircle2, XCircle,
  ClipboardList, RefreshCw
} from 'lucide-react';

import api from '../services/api';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'Applied', label: 'Applied' },
  { value: 'Assessment', label: 'Assessment' },
  { value: 'Interview', label: 'Interview' },
  { value: 'Selected', label: 'Selected' },
  { value: 'Rejected', label: 'Rejected' }
];

const JOB_TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'Full-time', label: 'Full-time' },
  { value: 'Part-time', label: 'Part-time' },
  { value: 'Contract', label: 'Contract' },
  { value: 'Internship', label: 'Internship' },
  { value: 'Remote', label: 'Remote' }
];

const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest First' },
  { value: 'createdAt', label: 'Oldest First' },
  { value: '-appliedDate', label: 'Applied Date (Newest)' },
  { value: 'appliedDate', label: 'Applied Date (Oldest)' },
  { value: 'company', label: 'Company (A-Z)' },
  { value: '-company', label: 'Company (Z-A)' }
];

const ITEMS_PER_PAGE = 10;

const STATUS_CLASS = {
  Applied: 'application-status-applied',
  Assessment: 'application-status-assessment',
  Interview: 'application-status-interview',
  Selected: 'application-status-selected',
  Rejected: 'application-status-rejected'
};

const formatDate = (date) => {
  if (!date) return 'Not specified';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return 'Not specified';

  return parsedDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export default function Applications() {
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('-createdAt');

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    applicationId: null,
    applicationName: ''
  });

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      if (search.trim()) params.append('search', search.trim());
      if (statusFilter) params.append('status', statusFilter);
      if (jobTypeFilter) params.append('jobType', jobTypeFilter);

      params.append('sort', sortBy);
      params.append('page', currentPage);
      params.append('limit', ITEMS_PER_PAGE);

      const response = await api.get(
        `/applications?${params.toString()}`
      );

      const data = response.data;

      setApplications(data.applications || []);
      setTotalCount(data.count || 0);
      setTotalPages(
        Math.max(1, Math.ceil((data.count || 0) / ITEMS_PER_PAGE))
      );
    } catch (err) {
      console.error('Fetch applications error:', err);
      error(err.response?.data?.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, jobTypeFilter, sortBy, currentPage, error]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchApplications();
    }, search ? 350 : 0);

    return () => clearTimeout(timer);
  }, [fetchApplications, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, jobTypeFilter, sortBy]);

  const handleDelete = async () => {
    if (!deleteDialog.applicationId || deleting) return;

    try {
      setDeleting(true);

      await api.delete(
        `/applications/${deleteDialog.applicationId}`
      );

      success('Application deleted successfully');

      setDeleteDialog({
        open: false,
        applicationId: null,
        applicationName: ''
      });

      if (applications.length === 1 && currentPage > 1) {
        setCurrentPage(prev => prev - 1);
      } else {
        fetchApplications();
      }
    } catch (err) {
      console.error('Delete application error:', err);
      error(err.response?.data?.message || 'Failed to delete application');
    } finally {
      setDeleting(false);
    }
  };

  const openDeleteDialog = (application) => {
    setDeleteDialog({
      open: true,
      applicationId: application._id,
      applicationName: `${application.company} - ${application.role}`
    });
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setJobTypeFilter('');
    setSortBy('-createdAt');
    setCurrentPage(1);
  };

  const hasFilters = Boolean(
    search || statusFilter || jobTypeFilter
  );

  const selectedCount = applications.filter(
    app => app.status === 'Selected'
  ).length;

  const interviewCount = applications.filter(
    app => app.status === 'Interview'
  ).length;

  const pendingCount = applications.filter(
    app => ['Applied', 'Assessment'].includes(app.status)
  ).length;

  const getInitials = (company) => {
    return company
      ?.trim()
      .split(/\s+/)
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'CO';
  };

  return (
    <div className="applications-page">

      {/* HEADER */}
      <header className="applications-header">
        <div>
          <span className="applications-eyebrow">
            CAREER MANAGEMENT
          </span>

          <h1>My Applications</h1>

          <p>
            Keep track of your job search and manage every opportunity
            in one place.
          </p>
        </div>

        <button
          className="applications-add-btn"
          onClick={() => navigate('/applications/new')}
        >
          <Plus size={19} />
          Add Application
        </button>
      </header>

      {/* SUMMARY CARDS */}
      <section className="applications-stats">

        <div className="application-stat-card">
          <div className="application-stat-icon blue">
            <ClipboardList size={22} />
          </div>
          <div>
            <span>Total Applications</span>
            <h2>{totalCount}</h2>
            <small>All tracked opportunities</small>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon orange">
            <BriefcaseBusiness size={22} />
          </div>
          <div>
            <span>In Progress</span>
            <h2>{pendingCount}</h2>
            <small>Applied and assessment</small>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon purple">
            <CalendarDays size={22} />
          </div>
          <div>
            <span>Interviews</span>
            <h2>{interviewCount}</h2>
            <small>Interview stage</small>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span>Selected</span>
            <h2>{selectedCount}</h2>
            <small>Successful applications</small>
          </div>
        </div>

      </section>

      {/* MAIN CONTENT */}
      <section className="applications-content">

        <div className="applications-content-header">
          <div>
            <h2>Job Applications</h2>
            <p>Manage, organize and track your opportunities.</p>
          </div>

          <button
            className="applications-refresh-btn"
            onClick={fetchApplications}
            disabled={loading}
            title="Refresh applications"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="applications-toolbar">

          <div className="applications-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search company, role or location..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="applications-filter">
            <Filter size={16} />

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="applications-filter">
            <Building2 size={16} />

            <select
              value={jobTypeFilter}
              onChange={e => setJobTypeFilter(e.target.value)}
            >
              {JOB_TYPE_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="applications-filter applications-sort">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
            >
              {SORT_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* RESULTS */}
        <div className="applications-results">
          <span>
            Showing <strong>
              {applications.length > 0
                ? (currentPage - 1) * ITEMS_PER_PAGE + 1
                : 0}
            </strong>
            {' '}to{' '}
            <strong>
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                totalCount
              )}
            </strong>
            {' '}of <strong>{totalCount}</strong> applications
          </span>

          {hasFilters && (
            <button
              className="applications-clear-btn"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>

        {/* TABLE */}
        <div className="applications-table-wrapper">

          {loading ? (
            <div className="applications-loading">
              <Loader2 size={34} className="applications-spinner" />
              <h3>Loading applications</h3>
              <p>Please wait while we fetch your opportunities.</p>
            </div>
          ) : applications.length === 0 ? (

            <div className="applications-empty">
              <div className="applications-empty-icon">
                <BriefcaseBusiness size={32} />
              </div>

              <h3>
                {hasFilters
                  ? 'No matching applications'
                  : 'Your journey starts here'}
              </h3>

              <p>
                {hasFilters
                  ? 'Try changing your search or filters to find applications.'
                  : 'Start organizing your job search by adding your first application.'}
              </p>

              {hasFilters ? (
                <button
                  className="applications-add-btn"
                  onClick={clearFilters}
                >
                  <RefreshCw size={17} />
                  Clear Filters
                </button>
              ) : (
                <button
                  className="applications-add-btn"
                  onClick={() => navigate('/applications/new')}
                >
                  <Plus size={18} />
                  Add Your First Application
                </button>
              )}
            </div>

          ) : (

            <div className="applications-table-scroll">
              <table className="applications-table">

                <thead>
                  <tr>
                    <th>COMPANY</th>
                    <th>JOB ROLE</th>
                    <th>LOCATION</th>
                    <th>JOB TYPE</th>
                    <th>STATUS</th>
                    <th>APPLIED DATE</th>
                    <th>SALARY</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map(app => (
                    <tr key={app._id}>

                      <td>
                        <div className="application-company">
                          <div className="application-company-avatar">
                            {getInitials(app.company)}
                          </div>

                          <div className="application-company-info">
                            <strong>{app.company}</strong>

                            {app.jobUrl && (
                              <a
                                href={app.jobUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                View job <ExternalLink size={12} />
                              </a>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="application-role">
                          {app.role || 'Not specified'}
                        </span>
                      </td>

                      <td>
                        <span className="application-muted">
                          {app.location || 'Not specified'}
                        </span>
                      </td>

                      <td>
                        <span className="application-type">
                          {app.jobType || 'Full-time'}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`application-status ${
                            STATUS_CLASS[app.status] || ''
                          }`}
                        >
                          <span className="application-status-dot" />
                          {app.status || 'Applied'}
                        </span>
                      </td>

                      <td>
                        <span className="application-date">
                          {formatDate(app.appliedDate || app.createdAt)}
                        </span>
                      </td>

                      <td>
                        <span className="application-salary">
                          {app.salary || '-'}
                        </span>
                      </td>

                      <td>
                        <div className="application-actions">

                          <button
                            className="application-action-edit"
                            onClick={() => navigate(
                              `/applications/${app._id}/edit`
                            )}
                            title="View or edit application"
                          >
                            <Edit3 size={15} />
                          </button>

                          <button
                            className="application-action-delete"
                            onClick={() => openDeleteDialog(app)}
                            title="Delete application"
                          >
                            <Trash2 size={15} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          )}

        </div>

        {/* PAGINATION */}
        {!loading && totalPages > 1 && (
          <div className="applications-pagination">

            <span>
              Page <strong>{currentPage}</strong> of{' '}
              <strong>{totalPages}</strong>
            </span>

            <div className="applications-pagination-actions">

              <button
                onClick={() => setCurrentPage(prev => prev - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                onClick={() => setCurrentPage(prev => prev + 1)}
                disabled={currentPage === totalPages}
              >
                Next
                <ChevronRight size={17} />
              </button>

            </div>
          </div>
        )}

      </section>

      {/* DELETE CONFIRMATION */}
      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => {
          if (!deleting) {
            setDeleteDialog({
              open: false,
              applicationId: null,
              applicationName: ''
            });
          }
        }}
        onConfirm={handleDelete}
        title="Delete Application"
        message={`Are you sure you want to delete "${deleteDialog.applicationName}"? This action cannot be undone.`}
        confirmText={deleting ? 'Deleting...' : 'Delete'}
        cancelText="Cancel"
        variant="danger"
      />

    </div>
  );
}
