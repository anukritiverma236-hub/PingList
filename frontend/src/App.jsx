
import { Routes, Route, Navigate } from 'react-router-dom'

// Public landing page
import LandingPage from './pages/LandingPage'

// Workspace pages
import Dashboard from './pages/Dashboard'
import Notes from './pages/Notes'
import Checklist from './pages/Checklist'
import Routines from './pages/Routines'
import HabitTracker from './pages/HabitTracker'
import FocusMode from './pages/FocusMode'
import ProductivityInsights from './pages/ProductivityInsights'
import DailyJournal from './pages/DailyJournal'
import Settings from './pages/Settings'

// Authentication pages
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import ChangePassword from './pages/ChangePassword'

// Context and layout
import { useAuth } from './context/AuthContext'
import WorkspaceLayout from './components/WorkspaceLayout'

// Protect pages that require login
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()

  return isAuthenticated
    ? children
    : <Navigate to="/login" replace />
}

// Redirect logged-in users away from authentication pages
function PublicRoute({ children }) {
  const { isAuthenticated } = useAuth()

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : children
}

// Shared workspace layout
function WorkspaceRoute({ children }) {
  return (
    <ProtectedRoute>
      <WorkspaceLayout>
        {children}
      </WorkspaceLayout>
    </ProtectedRoute>
  )
}

function App() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>

      {/* PUBLIC LANDING PAGE */}
      <Route
        path="/"
        element={
          isAuthenticated
            ? <Navigate to="/dashboard" replace />
            : <LandingPage isAuthenticated={false} />
        }
      />

      {/* AUTHENTICATION */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPassword />
          </PublicRoute>
        }
      />

      <Route
        path="/reset-password/:token"
        element={
          <PublicRoute>
            <ResetPassword />
          </PublicRoute>
        }
      />

      <Route
        path="/change-password"
        element={
          <ProtectedRoute>
            <ChangePassword />
          </ProtectedRoute>
        }
      />

      {/* PROTECTED WORKSPACE PAGES */}
      <Route
        path="/dashboard"
        element={
          <WorkspaceRoute>
            <Dashboard />
          </WorkspaceRoute>
        }
      />

      <Route
        path="/notes"
        element={
          <WorkspaceRoute>
            <Notes />
          </WorkspaceRoute>
        }
      />

      <Route
        path="/checklist"
        element={
          <WorkspaceRoute>
            <Checklist />
          </WorkspaceRoute>
        }
      />

      <Route
        path="/routines"
        element={
          <WorkspaceRoute>
            <Routines />
          </WorkspaceRoute>
        }
      />

      <Route
        path="/habits"
        element={
          <WorkspaceRoute>
            <HabitTracker />
          </WorkspaceRoute>
        }
      />

      <Route
        path="/focus"
        element={
          <WorkspaceRoute>
            <FocusMode />
          </WorkspaceRoute>
        }
      />

      <Route
        path="/insights"
        element={
          <WorkspaceRoute>
            <ProductivityInsights />
          </WorkspaceRoute>
        }
      />

      <Route
        path="/journal"
        element={
          <WorkspaceRoute>
            <DailyJournal />
          </WorkspaceRoute>
        }
      />

      <Route
        path="/settings"
        element={
          <WorkspaceRoute>
            <Settings />
          </WorkspaceRoute>
        }
      />

      {/* UNKNOWN ROUTES */}
      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? '/dashboard' : '/'}
            replace
          />
        }
      />

    </Routes>
  )
}

export default App
