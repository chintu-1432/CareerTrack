
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import ApplicationForm from './pages/ApplicationForm';
import Interviews from './pages/Interviews';
import InterviewForm from './pages/InterviewForm';
import PreparationTasks from './pages/PreparationTasks';
import TaskForm from './pages/TaskForm';
import Profile from './pages/Profile';

import './App.css';

function AppRoutes() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner-lg"></div>
        <p>Initializing CareerTrack...</p>
      </div>
    );
  }

  return (
    <Routes>

      {/* Public Routes */}
      <Route
        element={
          isAuthenticated
            ? <Navigate to="/dashboard" replace />
            : <AuthLayout />
        }
      >
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/forgot-password"
          element={<div>Forgot Password Page</div>}
        />
      </Route>

      {/* Protected Routes */}
      {isAuthenticated && (
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/applications" element={<Applications />} />
          <Route
            path="/applications/new"
            element={<ApplicationForm />}
          />
          <Route
            path="/applications/:id/edit"
            element={<ApplicationForm />}
          />

          <Route path="/interviews" element={<Interviews />} />
          <Route
            path="/interviews/new"
            element={<InterviewForm />}
          />
          <Route
            path="/interviews/:id/edit"
            element={<InterviewForm />}
          />

          <Route
            path="/preparation-tasks"
            element={<PreparationTasks />}
          />
          <Route
            path="/preparation-tasks/new"
            element={<TaskForm />}
          />
          <Route
            path="/preparation-tasks/:id/edit"
            element={<TaskForm />}
          />

          <Route path="/profile" element={<Profile />} />
        </Route>
      )}

      {/* Default Redirect */}
      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? '/dashboard' : '/login'}
            replace
          />
        }
      />

    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
