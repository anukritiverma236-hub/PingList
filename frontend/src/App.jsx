
import { Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Notes from './pages/Notes'
import Checklist from './pages/Checklist'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import ChangePassword from './pages/ChangePassword'
import { useAuth } from './context/AuthContext'
import Routines from './pages/Routines'
import HabitTracker from './pages/HabitTracker'
import FocusMode from './pages/FocusMode'
import ProductivityInsights from './pages/ProductivityInsights'
import DailyJournal from './pages/DailyJournal'
// Prevent logged-out users from accessing protected pages
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()

  return isAuthenticated
    ? children
    : <Navigate to="/login" replace />
}

// Prevent logged-in users from visiting login/register/recovery pages
function PublicRoute({ children }) {
  const { isAuthenticated } = useAuth()

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : children
}

function App() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? '/dashboard' : '/login'}
            replace
          />
        }
      />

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

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/notes"
        element={
          <ProtectedRoute>
            <Notes />
          </ProtectedRoute>
        }
      />

      <Route
        path="/checklist"
        element={
          <ProtectedRoute>
            <Checklist />
          </ProtectedRoute>
        }
      />
      <Route
        path="/routines"
        element={
          <ProtectedRoute>
            <Routines />
          </ProtectedRoute>
        }
    />
    <Route
  path="/habits"
  element={
    <ProtectedRoute>
      <HabitTracker />
    </ProtectedRoute>
  }
/>
<Route
  path="/focus"
  element={
    <ProtectedRoute>
      <FocusMode />
    </ProtectedRoute>
  }
/>
<Route
  path="/insights"
  element={
    <ProtectedRoute>
      <ProductivityInsights />
    </ProtectedRoute>
  }
/>
<Route
  path="/journal"
  element={
    <ProtectedRoute>
      <DailyJournal />
    </ProtectedRoute>
  }
/>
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
  )
}

export default App
