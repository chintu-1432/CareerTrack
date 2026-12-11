
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Edit,
  CheckCircle,
  AlertTriangle,
  Calendar,
  Clock,
  Briefcase,
  Target,
  ListTodo,
  CircleCheck,
  CircleAlert,
  RotateCcw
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
  { value: '', label: 'All Tasks' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' }
];

const PRIORITY_OPTIONS = [
  { value: '', label: 'All Priorities' },
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
  { value: 'Critical', label: 'Critical' }
];

const CATEGORY_OPTIONS = [
  { value: '', label: 'All Categories' },
  { value: 'Research', label: 'Research' },
  { value: 'Technical', label: 'Technical' },
  { value: 'Behavioral', label: 'Behavioral' },
  { value: 'System Design', label: 'System Design' },
  { value: 'Company', label: 'Company' },
  { value: 'Other', label: 'Other' }
];

const SORT_OPTIONS = [
  { value: 'dueDate', label: 'Due Date (Ascending)' },
  { value: '-dueDate', label: 'Due Date (Descending)' },
  { value: 'priority', label: 'Priority (High First)' },
  { value: 'createdAt', label: 'Created (Oldest First)' },
  { value: '-createdAt', label: 'Created (Newest First)' }
];

const ITEMS_PER_PAGE = 10;

export default function PreparationTasks() {
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [tasks, setTasks] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState('dueDate');

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [overdueOnly, setOverdueOnly] = useState(false);
  const [upcomingOnly, setUpcomingOnly] = useState(false);

  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    taskId: null,
    taskName: ''
  });

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      if (priorityFilter) params.append('priority', priorityFilter);
      if (categoryFilter) params.append('category', categoryFilter);

      params.append('sort', sortBy);
      params.append('page', currentPage);
      params.append('limit', ITEMS_PER_PAGE);

      if (overdueOnly) params.append('overdue', 'true');
      if (upcomingOnly) params.append('upcoming', 'true');

      const response = await api.get(
        `/preparation-tasks?${params.toString()}`
      );

      setTasks(response.data.tasks || []);
      setTotalCount(response.data.count || 0);
      setTotalPages(
        Math.max(
          1,
          Math.ceil((response.data.count || 0) / ITEMS_PER_PAGE)
        )
      );
    } catch (err) {
      console.error('Fetch tasks error:', err);
      error('Failed to load preparation tasks');
    } finally {
      setLoading(false);
    }
  }, [
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
    sortBy,
    currentPage,
    overdueOnly,
    upcomingOnly,
    error
  ]);

  const fetchApplications = useCallback(async () => {
    try {
      const response = await api.get('/applications?limit=100');
      setApplications(response.data.applications || []);
    } catch (err) {
      console.error('Fetch applications error:', err);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    fetchApplications();
  }, [fetchTasks, fetchApplications]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
    sortBy,
    overdueOnly,
    upcomingOnly
  ]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/preparation-tasks/${id}`);
      success('Task deleted successfully');
      fetchTasks();
    } catch (err) {
      console.error('Delete task error:', err);
      error('Failed to delete task');
    }
  };

  const handleConfirmDelete = () => {
    if (deleteDialog.taskId) {
      handleDelete(deleteDialog.taskId);
    }

    setDeleteDialog({
      open: false,
      taskId: null,
      taskName: ''
    });
  };

  const handleToggleComplete = async (task) => {
    try {
      await api.put(`/preparation-tasks/${task._id}`, {
        completed: !task.completed
      });

      success(
        task.completed
          ? 'Task marked as pending'
          : 'Task marked as completed'
      );

      fetchTasks();
    } catch (err) {
      console.error('Toggle task error:', err);
      error('Failed to update task');
    }
  };

  const openDeleteDialog = (task) => {
    setDeleteDialog({
      open: true,
      taskId: task._id,
      taskName: task.title
    });
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const getPriorityVariant = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'danger';
      case 'High':
        return 'warning';
      case 'Medium':
        return 'primary';
      case 'Low':
        return 'success';
      default:
        return 'default';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Research':
        return '#3458bd';
      case 'Technical':
        return '#8050c9';
      case 'Behavioral':
        return '#d98427';
      case 'System Design':
        return '#209b65';
      case 'Company':
        return '#df5252';
      default:
        return '#7e8aa3';
    }
  };

  const isOverdue = (task) => {
    if (task.completed || !task.dueDate) return false;

    const dueDate = new Date(task.dueDate);
    const today = new Date();

    dueDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    return dueDate < today;
  };

  const completedOnPage = tasks.filter(task => task.completed).length;
  const pendingOnPage = tasks.filter(task => !task.completed).length;
  const overdueOnPage = tasks.filter(task => isOverdue(task)).length;

  return (
    <div className="modern-preparation-page">

      {/* Page Header */}
      <div className="preparation-heading">
        <div className="preparation-heading-content">
          <div className="preparation-eyebrow">
            <Target size={15} />
            <span>PLACEMENT PREPARATION</span>
          </div>

          <h1>Preparation Tasks</h1>

          <p>
            Organize your learning, track your progress, and stay ready
            for your next opportunity.
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={() => navigate('/preparation-tasks/new')}
          leftIcon={<Plus size={18} />}
        >
          Add New Task
        </Button>
      </div>

      {/* Overview Cards */}
      <div className="preparation-overview">

        <div className="preparation-stat-card">
          <div className="preparation-stat-icon total">
            <ListTodo size={21} />
          </div>
          <div>
            <span className="preparation-stat-label">Total Tasks</span>
            <h3>{totalCount}</h3>
            <p>Tasks in your list</p>
          </div>
        </div>

        <div className="preparation-stat-card">
          <div className="preparation-stat-icon completed">
            <CircleCheck size={21} />
          </div>
          <div>
            <span className="preparation-stat-label">Completed</span>
            <h3>{completedOnPage}</h3>
            <p>On this page</p>
          </div>
        </div>

        <div className="preparation-stat-card">
          <div className="preparation-stat-icon pending">
            <Clock size={21} />
          </div>
          <div>
            <span className="preparation-stat-label">Pending</span>
            <h3>{pendingOnPage}</h3>
            <p>On this page</p>
          </div>
        </div>

        <div className="preparation-stat-card">
          <div className="preparation-stat-icon overdue">
            <CircleAlert size={21} />
          </div>
          <div>
            <span className="preparation-stat-label">Overdue</span>
            <h3>{overdueOnPage}</h3>
            <p>On this page</p>
          </div>
        </div>

      </div>

      {/* Main Task Card */}
      <Card>
        <CardHeader>
          <div className="preparation-card-header">
            <div>
              <CardTitle>My Preparation Tasks</CardTitle>
              <p>Manage and monitor your preparation activities.</p>
            </div>

            <div className="preparation-task-count">
              <Target size={15} />
              {totalCount} Tasks
            </div>
          </div>
        </CardHeader>

        <CardContent>

          {/* Filters */}
          <div className="preparation-filters">

            <div className="preparation-search">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              placeholder="Status"
              className="filter-select"
            />

            <Select
              options={PRIORITY_OPTIONS}
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              placeholder="Priority"
              className="filter-select"
            />

            <Select
              options={CATEGORY_OPTIONS}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              placeholder="Category"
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

          {/* Quick Filters */}
          <div className="preparation-quick-filters">

            <span className="quick-filter-label">Quick filters:</span>

            <label className={`preparation-toggle ${overdueOnly ? 'active' : ''}`}>
              <input
                type="checkbox"
                checked={overdueOnly}
                onChange={(e) => {
                  setOverdueOnly(e.target.checked);
                  if (e.target.checked) setUpcomingOnly(false);
                }}
              />
              <AlertTriangle size={14} />
              Overdue only
            </label>

            <label className={`preparation-toggle ${upcomingOnly ? 'active' : ''}`}>
              <input
                type="checkbox"
                checked={upcomingOnly}
                onChange={(e) => {
                  setUpcomingOnly(e.target.checked);
                  if (e.target.checked) setOverdueOnly(false);
                }}
              />
              <Calendar size={14} />
              Upcoming only
            </label>

            {(search || statusFilter || priorityFilter ||
              categoryFilter || overdueOnly || upcomingOnly) && (
              <button
                type="button"
                className="preparation-clear-filters"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('');
                  setPriorityFilter('');
                  setCategoryFilter('');
                  setOverdueOnly(false);
                  setUpcomingOnly(false);
                }}
              >
                <RotateCcw size={13} />
                Clear filters
              </button>
            )}

          </div>

          {/* Results */}
          <div className="preparation-results-info">
            <span>
              Showing{' '}
              {tasks.length > 0
                ? (currentPage - 1) * ITEMS_PER_PAGE + 1
                : 0}
              {' '}-{' '}
              {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)}
              {' '}of {totalCount} tasks
            </span>

            <span className="preparation-page-indicator">
              Page {currentPage} of {totalPages}
            </span>
          </div>

          {/* Task Table */}
          <div className="preparation-table-wrapper">

            {loading ? (
              <div className="preparation-loading">
                <div className="preparation-spinner"></div>
                <p>Loading your preparation tasks...</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="preparation-empty">
                <div className="preparation-empty-icon">
                  <Target size={30} />
                </div>

                <h3>No tasks found</h3>

                <p>
                  {search || statusFilter || priorityFilter ||
                    categoryFilter || overdueOnly || upcomingOnly
                    ? 'Try changing your search or filters.'
                    : 'Start organizing your preparation by creating your first task.'}
                </p>

                <Button
                  variant="primary"
                  onClick={() => navigate('/preparation-tasks/new')}
                  leftIcon={<Plus size={17} />}
                >
                  Create Your First Task
                </Button>
              </div>
            ) : (
              <table className="preparation-table">
                <thead>
                  <tr>
                    <th>Task Details</th>
                    <th>Priority</th>
                    <th>Category</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Linked To</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {tasks.map(task => (
                    <tr
                      key={task._id}
                      className={task.completed ? 'task-completed-row' : ''}
                    >
                      <td>
                        <div className="preparation-task-details">
                          <div className="preparation-task-title">
                            {task.completed && (
                              <CheckCircle size={15} />
                            )}
                            <strong>{task.title}</strong>
                          </div>

                          {task.description && (
                            <p>{task.description}</p>
                          )}
                        </div>
                      </td>

                      <td>
                        <Badge
                          variant={getPriorityVariant(task.priority)}
                          size="sm"
                        >
                          {task.priority}
                        </Badge>
                      </td>

                      <td>
                        <span
                          className="preparation-category"
                          style={{
                            '--category-color': getCategoryColor(task.category)
                          }}
                        >
                          {task.category}
                        </span>
                      </td>

                      <td>
                        <div className="preparation-date">
                          {task.dueDate ? (
                            <>
                              <Calendar size={14} />
                              <span>
                                {new Date(task.dueDate).toLocaleDateString()}
                              </span>
                              {isOverdue(task) && (
                                <span className="preparation-overdue-label">
                                  Overdue
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="preparation-no-date">
                              No due date
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        {task.completed ? (
                          <span className="preparation-status completed">
                            <CheckCircle size={14} />
                            Completed
                          </span>
                        ) : isOverdue(task) ? (
                          <span className="preparation-status overdue">
                            <AlertTriangle size={14} />
                            Overdue
                          </span>
                        ) : (
                          <span className="preparation-status pending">
                            <Clock size={14} />
                            Pending
                          </span>
                        )}
                      </td>

                      <td>
                        <div className="preparation-linked">

                          {task.applicationId &&
                            typeof task.applicationId === 'object' && (
                            <div>
                              <Briefcase size={14} />
                              <span>
                                {task.applicationId.company} - {task.applicationId.role}
                              </span>
                            </div>
                          )}

                          {task.interviewId &&
                            typeof task.interviewId === 'object' && (
                            <div>
                              <Calendar size={14} />
                              <span>
                                {task.interviewId.company} - {task.interviewId.round}
                              </span>
                            </div>
                          )}

                          {!task.applicationId && !task.interviewId && (
                            <span className="preparation-general">
                              General Task
                            </span>
                          )}

                        </div>
                      </td>

                      <td>
                        <div className="preparation-actions">

                          <button
                            type="button"
                            className={`preparation-action-btn ${
                              task.completed ? 'undo' : 'complete'
                            }`}
                            onClick={() => handleToggleComplete(task)}
                            title={task.completed ? 'Mark as pending' : 'Mark as completed'}
                          >
                            {task.completed ? (
                              <RotateCcw size={15} />
                            ) : (
                              <CheckCircle size={15} />
                            )}
                          </button>

                          <button
                            type="button"
                            className="preparation-action-btn edit"
                            onClick={() =>
                              navigate(`/preparation-tasks/${task._id}/edit`)
                            }
                            title="Edit task"
                          >
                            <Edit size={15} />
                          </button>

                          <button
                            type="button"
                            className="preparation-action-btn delete"
                            onClick={() => openDeleteDialog(task)}
                            title="Delete task"
                          >
                            <Trash2 size={15} />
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
            <div className="preparation-pagination">

              <Button
                variant="secondary"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                leftIcon={<ChevronLeft size={16} />}
              >
                Previous
              </Button>

              <div className="preparation-pagination-pages">
                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map(page => (
                  <button
                    key={page}
                    type="button"
                    className={currentPage === page ? 'active' : ''}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                rightIcon={<ChevronRight size={16} />}
              >
                Next
              </Button>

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
            taskId: null,
            taskName: ''
          })
        }
        onConfirm={handleConfirmDelete}
        title="Delete Preparation Task"
        message={`Are you sure you want to delete "${deleteDialog.taskName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />

    </div>
  );
}
