
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Eye,
  Calendar,
  Clock,
  Video,
  Phone,
  Building2,
  Users,
  ClipboardList,
  ArrowUpDown,
  CalendarDays,
  RefreshCw,
  X
} from 'lucide-react';

import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import Card, {
  CardHeader,
  CardTitle,
  CardContent
} from '../components/ui/Card';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'Scheduled', label: 'Scheduled' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Cancelled', label: 'Cancelled' },
  { value: 'Rescheduled', label: 'Rescheduled' }
];

const TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'Phone', label: 'Phone' },
  { value: 'Video', label: 'Video' },
  { value: 'In-person', label: 'In-person' },
  { value: 'Technical', label: 'Technical' },
  { value: 'HR', label: 'HR' },
  { value: 'Other', label: 'Other' }
];

const SORT_OPTIONS = [
  { value: 'date', label: 'Date (Ascending)' },
  { value: '-date', label: 'Date (Descending)' },
  { value: 'company', label: 'Company (A-Z)' },
  { value: '-company', label: 'Company (Z-A)' }
];

const ITEMS_PER_PAGE = 10;

const getStatusVariant = (status) => {
  switch (status) {
    case 'Scheduled':
      return 'primary';
    case 'Completed':
      return 'success';
    case 'Cancelled':
      return 'danger';
    case 'Rescheduled':
      return 'warning';
    default:
      return 'default';
  }
};

const getInterviewIcon = (type) => {
  switch (type) {
    case 'Video':
      return <Video size={16} />;
    case 'Phone':
      return <Phone size={16} />;
    case 'In-person':
      return <Building2 size={16} />;
    case 'Technical':
      return <ClipboardList size={16} />;
    case 'HR':
      return <Users size={16} />;
    default:
      return <CalendarDays size={16} />;
  }
};

const formatDate = (date) => {
  if (!date) return 'Not scheduled';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Invalid date';
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export default function Interviews() {
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [upcomingOnly, setUpcomingOnly] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    interviewId: null,
    interviewName: ''
  });

  const fetchInterviews = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      if (typeFilter) params.append('type', typeFilter);

      params.append('sort', sortBy);
      params.append('page', currentPage);
      params.append('limit', ITEMS_PER_PAGE);

      if (upcomingOnly) {
        params.append('upcoming', 'true');
      }

      const response = await api.get(
        `/interviews?${params.toString()}`
      );

      const data = response.data;

      setInterviews(data.interviews || []);
      setTotalCount(data.count || 0);
      setTotalPages(
        Math.max(1, Math.ceil((data.count || 0) / ITEMS_PER_PAGE))
      );
    } catch (err) {
      console.error('Fetch interviews error:', err);
      error('Failed to load interviews');
    } finally {
      setLoading(false);
    }
  }, [
    search,
    statusFilter,
    typeFilter,
    sortBy,
    currentPage,
    upcomingOnly,
    error
  ]);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, typeFilter, sortBy, upcomingOnly]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/interviews/${id}`);

      success('Interview deleted successfully');

      setDeleteDialog({
        open: false,
        interviewId: null,
        interviewName: ''
      });

      fetchInterviews();
    } catch (err) {
      console.error('Delete interview error:', err);
      error('Failed to delete interview');
    }
  };

  const openDeleteDialog = (interview) => {
    setDeleteDialog({
      open: true,
      interviewId: interview._id,
      interviewName: `${interview.company} - ${interview.round}`
    });
  };

  const handleConfirmDelete = () => {
    if (deleteDialog.interviewId) {
      handleDelete(deleteDialog.interviewId);
    }
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setTypeFilter('');
    setSortBy('date');
    setUpcomingOnly(false);
  };

  const hasFilters =
    search || statusFilter || typeFilter || upcomingOnly;

  return (
    <div className="interviews-page modern-interviews">

      {/* Page Heading */}
      <div className="interviews-heading">
        <div>
          <div className="interviews-eyebrow">
            <CalendarDays size={15} />
            CAREERTRACK / INTERVIEWS
          </div>

          <h1>Interview Management</h1>

          <p>
            Organize your interview schedule and stay prepared
            for every opportunity.
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={() => navigate('/interviews/new')}
          leftIcon={<Plus size={18} />}
        >
          Schedule Interview
        </Button>
      </div>

      {/* Overview */}
      <div className="interview-overview">
        <div className="interview-overview-card">
          <div className="interview-overview-icon blue">
            <Calendar size={21} />
          </div>
          <div>
            <span>Total Interviews</span>
            <h2>{totalCount}</h2>
            <small>Matching your filters</small>
          </div>
        </div>

        <div className="interview-overview-card">
          <div className="interview-overview-icon purple">
            <Video size={21} />
          </div>
          <div>
            <span>Scheduled</span>
            <h2>
              {interviews.filter(
                item => item.status === 'Scheduled'
              ).length}
            </h2>
            <small>On this page</small>
          </div>
        </div>

        <div className="interview-overview-card">
          <div className="interview-overview-icon green">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Completed</span>
            <h2>
              {interviews.filter(
                item => item.status === 'Completed'
              ).length}
            </h2>
            <small>On this page</small>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <div className="interviews-card-heading">
            <div>
              <CardTitle>Interview Schedule</CardTitle>
              <p>View and manage all your interviews.</p>
            </div>

            <button
              type="button"
              className="interview-refresh-button"
              onClick={fetchInterviews}
              title="Refresh interviews"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </CardHeader>

        <CardContent>

          {/* Search and Filters */}
          <div className="interview-filters">

            <div className="interview-search">
              <Search size={18} />

              <input
                type="search"
                placeholder="Search company, round, notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <Select
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              placeholder="Status"
              className="filter-select"
            />

            <Select
              options={TYPE_OPTIONS}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              placeholder="Interview type"
              className="filter-select"
            />

            <Select
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              placeholder="Sort by"
              className="filter-select"
            />
          </div>

          <div className="interview-filter-footer">
            <label className="interview-upcoming-toggle">
              <input
                type="checkbox"
                checked={upcomingOnly}
                onChange={(e) => setUpcomingOnly(e.target.checked)}
              />
              <span>Upcoming interviews only</span>
            </label>

            <div className="interview-filter-actions">
              {hasFilters && (
                <button
                  type="button"
                  className="interview-clear-filters"
                  onClick={clearFilters}
                >
                  <X size={14} />
                  Clear filters
                </button>
              )}

              <span className="interview-result-count">
                {totalCount} result{totalCount !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* Table */}
          <div className="interview-table-wrapper">

            {loading ? (
              <div className="interview-loading">
                <div className="spinner-lg"></div>
                <p>Loading your interviews...</p>
              </div>
            ) : interviews.length === 0 ? (
              <div className="interview-empty-state">
                <div className="interview-empty-icon">
                  <CalendarDays size={32} />
                </div>

                <h3>No interviews found</h3>

                <p>
                  {hasFilters
                    ? 'Try changing your search or filters.'
                    : 'You have not scheduled any interviews yet. Start by adding your first interview.'}
                </p>

                {hasFilters ? (
                  <Button
                    variant="secondary"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    onClick={() => navigate('/interviews/new')}
                    leftIcon={<Plus size={17} />}
                  >
                    Schedule Your First Interview
                  </Button>
                )}
              </div>
            ) : (
              <table className="data-table modern-interview-table">
                <thead>
                  <tr>
                    <th>Company & Role</th>
                    <th>Interview Round</th>
                    <th>Date & Time</th>
                    <th>Interview Type</th>
                    <th>Status</th>
                    <th>Duration</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {interviews.map((interview) => (
                    <tr key={interview._id}>

                      <td>
                        <div className="interview-company-cell">
                          <div className="interview-company-avatar">
                            {(interview.company || 'C')
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {interview.company || 'Unknown Company'}
                            </strong>

                            {interview.applicationId &&
                              typeof interview.applicationId === 'object' && (
                                <span>
                                  {interview.applicationId.role}
                                </span>
                              )}
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="interview-round">
                          {interview.round || 'General'}
                        </span>
                      </td>

                      <td>
                        <div className="interview-date-cell">
                          <span>
                            <Calendar size={14} />
                            {formatDate(interview.date)}
                          </span>

                          <span>
                            <Clock size={14} />
                            {interview.time || 'Time not set'}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className="interview-type">
                          {getInterviewIcon(interview.type)}
                          {interview.type || 'Other'}
                        </span>
                      </td>

                      <td>
                        <Badge
                          variant={getStatusVariant(interview.status)}
                          size="sm"
                        >
                          {interview.status || 'Unknown'}
                        </Badge>
                      </td>

                      <td>
                        <span className="interview-duration">
                          {interview.duration || 60} min
                        </span>
                      </td>

                      <td>
                        <div className="interview-actions">
                          <button
                            type="button"
                            className="interview-action-btn view"
                            onClick={() =>
                              navigate(`/interviews/${interview._id}/edit`)
                            }
                            title="View or edit interview"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            type="button"
                            className="interview-action-btn delete"
                            onClick={() => openDeleteDialog(interview)}
                            title="Delete interview"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="interview-pagination">

              <span>
                Showing{' '}
                {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                {' '}to{' '}
                {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)}
                {' '}of {totalCount}
              </span>

              <div className="interview-pagination-controls">
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <span>
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}

        </CardContent>
      </Card>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() =>
          setDeleteDialog({
            open: false,
            interviewId: null,
            interviewName: ''
          })
        }
        onConfirm={handleConfirmDelete}
        title="Delete Interview"
        message={`Are you sure you want to delete "${deleteDialog.interviewName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />

    </div>
  );
}
