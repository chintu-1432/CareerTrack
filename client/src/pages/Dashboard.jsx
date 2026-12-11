
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Plus, BarChart3, Calendar, Award, XCircle,
  Briefcase, Clock, Menu, X, LayoutDashboard,
  ClipboardList, LogOut, ChevronRight,
  RefreshCw, TrendingUp
} from 'lucide-react';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STATUS_COLORS = {
  Applied: '#4772d2',
  Assessment: '#956bd2',
  Interview: '#e3a044',
  Selected: '#35a477',
  Rejected: '#df6570'
};

const STATUS_LABELS = {
  Applied: 'Applied',
  Assessment: 'Assessment',
  Interview: 'Interview',
  Selected: 'Offers',
  Rejected: 'Rejected'
};

const navigationItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Applications', path: '/applications', icon: Briefcase },
  { label: 'Interviews', path: '/interviews', icon: Calendar },
  { label: 'Preparation Tasks', path: '/preparation-tasks', icon: ClipboardList }
];

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, logout } = useAuth();
  const { error } = useToast();

  const [stats, setStats] = useState({
    total: 0,
    interviews: 0,
    offers: 0,
    rejections: 0,
    assessments: 0
  });

  const [statusData, setStatusData] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [appsRes, interviewsRes] = await Promise.all([
        api.get('/applications'),
        api.get('/interviews?upcoming=true')
      ]);

      const applications = appsRes.data.applications || [];
      const interviews = interviewsRes.data.interviews || [];

      const total = applications.length;
      const offers = applications.filter(a => a.status === 'Selected').length;
      const rejections = applications.filter(a => a.status === 'Rejected').length;
      const interviewsCount = applications.filter(a => a.status === 'Interview').length;
      const assessments = applications.filter(a => a.status === 'Assessment').length;

      setStats({
        total,
        interviews: interviewsCount,
        offers,
        rejections,
        assessments
      });

      const statusCounts = {
        Applied: applications.filter(a => a.status === 'Applied').length,
        Assessment: assessments,
        Interview: interviewsCount,
        Selected: offers,
        Rejected: rejections
      };

      const chartData = Object.entries(statusCounts)
        .filter(([, value]) => value > 0)
        .map(([status, value]) => ({
          name: STATUS_LABELS[status],
          value,
          color: STATUS_COLORS[status]
        }));

      setStatusData(chartData);

      const recent = [...applications]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      setRecentApplications(recent);

    } catch (err) {
      console.error('Dashboard fetch error:', err);
      error(err.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Logout error:', err);
      error('Unable to logout. Please try again.');
    }
  };

  const statCards = [
    {
      title: 'Total Applications',
      value: stats.total,
      icon: Briefcase,
      color: 'blue',
      description: 'All tracked applications',
      path: '/applications'
    },
    {
      title: 'Interviews',
      value: stats.interviews,
      icon: Calendar,
      color: 'orange',
      description: 'Interview-stage applications',
      path: '/interviews'
    },
    {
      title: 'Assessments',
      value: stats.assessments,
      icon: BarChart3,
      color: 'purple',
      description: 'Assessment-stage applications',
      path: '/applications?status=Assessment'
    },
    {
      title: 'Offers',
      value: stats.offers,
      icon: Award,
      color: 'green',
      description: 'Selected applications',
      path: '/applications?status=Selected'
    },
    {
      title: 'Rejections',
      value: stats.rejections,
      icon: XCircle,
      color: 'red',
      description: 'Unsuccessful applications',
      path: '/applications?status=Rejected'
    }
  ];

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-loader" />
        <h3>Preparing your dashboard</h3>
        <p>Loading your career progress...</p>
      </div>
    );
  }

  return (
    <div className="career-dashboard">

      {/* NAVBAR */}
      <nav className="career-navbar">

        <div className="career-navbar-inner">

          <button
            className="career-brand"
            onClick={() => navigate('/dashboard')}
            type="button"
          >
            <span className="career-brand-icon">
              <TrendingUp size={22} />
            </span>

            <span>
              <strong>CareerTrack</strong>
              <small>YOUR CAREER COMPANION</small>
            </span>
          </button>

          <div className={`career-nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
            {navigationItems.map(item => {
              const Icon = item.icon;
              const active = location.pathname === item.path;

              return (
                <button
                  key={item.path}
                  type="button"
                  className={`career-nav-link ${active ? 'active' : ''}`}
                  onClick={() => navigate(item.path)}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              className="career-mobile-logout"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>

          <div className="career-navbar-right">

            <button
              className="career-logout-btn"
              onClick={handleLogout}
              type="button"
              title="Logout"
            >
              <LogOut size={17} />
            </button>

            <button
              className="career-mobile-toggle"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              type="button"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

          </div>

        </div>

      </nav>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* PAGE HEADER */}
        <header className="dashboard-welcome">

          <div>
            <span className="dashboard-eyebrow">
              YOUR CAREER OVERVIEW
            </span>

            <h1>
              Welcome back, {user?.name?.split(' ')[0] || 'User'}!
            </h1>

            <p>
              Track your progress, manage opportunities and move closer to your dream job.
            </p>
          </div>

          <div className="dashboard-header-actions">

            <button
              type="button"
              className="dashboard-refresh-btn"
              onClick={() => fetchDashboardData(true)}
              disabled={refreshing}
              title="Refresh dashboard"
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'dashboard-spinning' : ''}
              />
            </button>

            <button
              type="button"
              className="dashboard-add-btn"
              onClick={() => navigate('/applications/new')}
            >
              <Plus size={18} />
              Add Application
            </button>

          </div>

        </header>

        {/* STATISTICS */}
        <section className="dashboard-stats-grid">

          {statCards.map(stat => {
            const Icon = stat.icon;

            return (
              <button
                type="button"
                key={stat.title}
                className="dashboard-stat-card"
                onClick={() => navigate(stat.path)}
              >
                <div className={`dashboard-stat-icon ${stat.color}`}>
                  <Icon size={22} />
                </div>

                <div className="dashboard-stat-details">
                  <span>{stat.title}</span>
                  <h2>{stat.value}</h2>
                  <small>{stat.description}</small>
                </div>

                <ChevronRight
                  className="dashboard-stat-arrow"
                  size={17}
                />
              </button>
            );
          })}

        </section>

        {/* CHART AND RECENT APPLICATIONS */}
        <section className="dashboard-content-grid">

          {/* STATUS CHART */}
          <div className="dashboard-panel dashboard-chart-panel">

            <div className="dashboard-panel-header">
              <div>
                <h2>Application Overview</h2>
                <p>Distribution of your applications by status</p>
              </div>

              <span className="dashboard-panel-tag">
                <BarChart3 size={14} />
                Statistics
              </span>
            </div>

            {statusData.length === 0 ? (

              <div className="dashboard-empty-chart">
                <div className="dashboard-empty-icon">
                  <BarChart3 size={35} />
                </div>

                <h3>No application data yet</h3>

                <p>
                  Add your first job application to see your career statistics here.
                </p>

                <button
                  type="button"
                  onClick={() => navigate('/applications/new')}
                  className="dashboard-small-primary-btn"
                >
                  <Plus size={15} />
                  Add First Application
                </button>
              </div>

            ) : (

              <>
                <div className="dashboard-donut-container">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={67}
                        outerRadius={98}
                        paddingAngle={4}
                        dataKey="value"
                        stroke="none"
                      >
                        {statusData.map((entry, index) => (
                          <Cell
                            key={`status-${index}`}
                            fill={entry.color}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value, name) => [value, name]}
                        contentStyle={{
                          border: '1px solid #e8edf5',
                          borderRadius: '10px',
                          fontSize: '12px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="dashboard-donut-center">
                    <strong>{stats.total}</strong>
                    <span>Total Jobs</span>
                  </div>
                </div>

                <div className="dashboard-chart-legend">
                  {statusData.map(item => (
                    <div key={item.name} className="dashboard-legend-item">
                      <span
                        className="dashboard-legend-dot"
                        style={{ background: item.color }}
                      />
                      <span>{item.name}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </>

            )}

          </div>

          {/* RECENT APPLICATIONS */}
          <div className="dashboard-panel dashboard-recent-panel">

            <div className="dashboard-panel-header">
              <div>
                <h2>Recent Applications</h2>
                <p>Your latest job opportunities</p>
              </div>

              <button
                type="button"
                className="dashboard-view-all"
                onClick={() => navigate('/applications')}
              >
                View All <ChevronRight size={15} />
              </button>
            </div>

            {recentApplications.length === 0 ? (

              <div className="dashboard-empty-recent">
                <Briefcase size={38} />
                <h3>No applications found</h3>
                <p>Your recent applications will appear here.</p>
              </div>

            ) : (

              <div className="dashboard-recent-list">

                {recentApplications.map(app => (

                  <div
                    className="dashboard-recent-item"
                    key={app._id}
                  >

                    <div className="dashboard-company-avatar">
                      {app.company?.charAt(0)?.toUpperCase() || 'C'}
                    </div>

                    <div className="dashboard-recent-info">
                      <strong>{app.company}</strong>
                      <span>{app.role}</span>
                      <small>
                        <Clock size={12} />
                        {new Date(
                          app.appliedDate || app.createdAt
                        ).toLocaleDateString()}
                      </small>
                    </div>

                    <div className="dashboard-recent-right">

                      <span className={`dashboard-status-pill ${app.status?.toLowerCase()}`}>
                        {app.status}
                      </span>

                      <button
                        type="button"
                        className="dashboard-view-btn"
                        onClick={() => navigate(`/applications/${app._id}/edit`)}
                      >
                        View
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>

        </section>

        {/* BOTTOM BANNER */}
        <section className="dashboard-bottom-banner">

          <div className="dashboard-banner-icon">
            <TrendingUp size={25} />
          </div>

          <div>
            <h3>Every application brings you one step closer.</h3>
            <p>Stay consistent, prepare well and keep moving forward.</p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/preparation-tasks')}
          >
            View Preparation Tasks
            <ChevronRight size={17} />
          </button>

        </section>

        <footer className="dashboard-footer">
          <span>© {new Date().getFullYear()} CareerTrack</span>
          <span>Built for your career growth.</span>
        </footer>

      </main>

    </div>
  );
}
