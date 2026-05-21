import { Route, Routes } from 'react-router-dom'
import { RootRedirect } from '@/components/RootRedirect'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AuthLayout } from '@/layouts/AuthLayout'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { SignInPage } from '@/pages/auth/SignInPage'
import { SignUpPage } from '@/pages/auth/SignUpPage'
import { DashboardFeaturePage } from '@/pages/dashboard/DashboardFeaturePage'
import { DashboardOverviewPage } from '@/pages/dashboard/DashboardOverviewPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route
        path="/signin"
        element={
          <AuthLayout>
            <SignInPage />
          </AuthLayout>
        }
      />
      <Route
        path="/signup"
        element={
          <AuthLayout>
            <SignUpPage />
          </AuthLayout>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardOverviewPage />} />
        <Route path=":slug" element={<DashboardFeaturePage />} />
      </Route>
    </Routes>
  )
}
