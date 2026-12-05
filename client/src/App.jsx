import './App.css';
import PropTypes from 'prop-types';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Toast from './components/common/Toast';
import Loader from './components/common/Loader';

// Public Pages
import EventPage from './pages/EventPage';
import SuccessPage from './pages/SuccessPage';
import NotFound from './pages/NotFound';

// Admin Pages
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import EventsList from './pages/EventsList';
import EventEditor from './pages/EventEditor';
import TicketsPricing from './pages/TicketsPricing';
import Coupons from './pages/Coupons';
import Registrations from './pages/Registrations';
import CheckIn from './pages/CheckIn';
import ThemeSettings from './pages/ThemeSettings';
import Settings from './pages/Settings';

function ProtectedAdminRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Loader fullScreen label="Verifying admin session..." />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  return children;
}

ProtectedAdminRoute.propTypes = {
  children: PropTypes.node.isRequired,
};

export default function App() {
  return (
    <div className="ev-app-root">
      <Toast />
      <Routes>
        {/* Public Event Routes */}
        <Route path="/" element={<EventPage />} />
        <Route path="/event/:slug" element={<EventPage />} />
        <Route path="/registration/success/:ticketCode" element={<SuccessPage />} />

        {/* Admin Auth */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Panel */}
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <Dashboard />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/events"
          element={
            <ProtectedAdminRoute>
              <EventsList />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/events/:id/edit"
          element={
            <ProtectedAdminRoute>
              <EventEditor />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/tickets"
          element={
            <ProtectedAdminRoute>
              <TicketsPricing />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/coupons"
          element={
            <ProtectedAdminRoute>
              <Coupons />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/registrations"
          element={
            <ProtectedAdminRoute>
              <Registrations />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/checkin"
          element={
            <ProtectedAdminRoute>
              <CheckIn />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/theme"
          element={
            <ProtectedAdminRoute>
              <ThemeSettings />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedAdminRoute>
              <Settings />
            </ProtectedAdminRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

