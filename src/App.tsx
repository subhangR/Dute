import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import AuthLayout from './components/layout/AuthLayout'

// Auth pages
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'

// Main pages
import DashboardPage from './pages/dashboard/DashboardPage'
import ClientListPage from './pages/clients/ClientListPage'
import AddClientPage from './pages/clients/AddClientPage'
import ClientDetailPage from './pages/clients/ClientDetailPage'
import EditClientPage from './pages/clients/EditClientPage'
import BulkImportPage from './pages/clients/BulkImportPage'

import ComplianceListPage from './pages/compliances/ComplianceListPage'
import ManageClientCompliancesPage from './pages/compliances/ManageClientCompliancesPage'

import DueDatesPage from './pages/due-dates/DueDatesPage'
import DueDateDetailPage from './pages/due-dates/DueDateDetailPage'

import ReminderHistoryPage from './pages/reminders/ReminderHistoryPage'

import ProfileSettingsPage from './pages/settings/ProfileSettingsPage'
import EmailSettingsPage from './pages/settings/EmailSettingsPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors closeButton />
        <Routes>
          {/* Public auth routes */}
          <Route element={<AuthLayout />}>
            <Route path="/auth/login" element={<LoginPage />} />
            <Route path="/auth/signup" element={<SignupPage />} />
            <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* Email verification page (requires auth but not email verification) */}
          <Route
            path="/auth/verify-email"
            element={
              <ProtectedRoute requireEmailVerification={false}>
                <VerifyEmailPage />
              </ProtectedRoute>
            }
          />

          {/* Protected routes (require auth + email verification) */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/clients" element={<ClientListPage />} />
            <Route path="/clients/new" element={<AddClientPage />} />
            <Route path="/clients/import" element={<BulkImportPage />} />
            <Route path="/clients/:id" element={<ClientDetailPage />} />
            <Route path="/clients/:id/edit" element={<EditClientPage />} />

            <Route path="/compliances" element={<ComplianceListPage />} />
            <Route path="/compliances/client/:clientId" element={<ManageClientCompliancesPage />} />

            <Route path="/due-dates" element={<DueDatesPage />} />
            <Route path="/due-dates/:id" element={<DueDateDetailPage />} />

            <Route path="/reminders" element={<ReminderHistoryPage />} />

            <Route path="/settings/profile" element={<ProfileSettingsPage />} />
            <Route path="/settings/email" element={<EmailSettingsPage />} />
          </Route>

          {/* Catch all - redirect to login */}
          <Route path="*" element={<Navigate to="/auth/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
