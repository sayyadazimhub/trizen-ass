import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ProviderDashboard from '../pages/provider/ProviderDashboard';
import ProviderProfile from '../pages/provider/ProviderProfile';
import OnboardingPage from '../pages/provider/OnboardingPage';
import ProviderBookingsPage from '../pages/provider/ProviderBookingsPage';
import CustomerDashboard from '../pages/customer/CustomerDashboard';
import ProviderSearchPage from '../pages/customer/ProviderSearchPage';
import CustomerProviderDetailPage from '../pages/customer/CustomerProviderDetailPage';
import CustomerBookingsPage from '../pages/customer/CustomerBookingsPage';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminProvidersPage from '../pages/admin/AdminProvidersPage';
import AdminProviderDetailPage from '../pages/admin/AdminProviderDetailPage';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage';

function HomeRedirect() {
  const { token, user } = useSelector((s) => s.auth);
  if (token && user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : user.role === 'PROVIDER' ? '/provider/dashboard' : '/customer/dashboard'} replace />;
  }
  return <LandingPage />;
}

import CustomerProfilePage from '../pages/customer/CustomerProfilePage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute role="CUSTOMER" />}>
          <Route path="/customer/dashboard" element={<CustomerDashboard />} />
          <Route path="/customer/providers" element={<ProviderSearchPage />} />
          <Route path="/customer/providers/:id" element={<CustomerProviderDetailPage />} />
          <Route path="/customer/bookings" element={<CustomerBookingsPage />} />
          <Route path="/customer/profile" element={<CustomerProfilePage />} />
        </Route>

        <Route element={<RoleRoute role="PROVIDER" />}>
          <Route path="/provider/dashboard" element={<ProviderDashboard />} />
          <Route path="/provider/profile" element={<ProviderProfile />} />
          <Route path="/provider/onboarding" element={<OnboardingPage />} />
          <Route path="/provider/bookings" element={<ProviderBookingsPage />} />
        </Route>

        <Route element={<RoleRoute role="ADMIN" />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/providers" element={<AdminProvidersPage />} />
          <Route path="/admin/providers/:id" element={<AdminProviderDetailPage />} />
          <Route path="/admin/categories" element={<AdminCategoriesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
