import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function RoleRoute({ role }) {
  const user = useSelector((s) => s.auth.user);
  if (user?.role !== role) {
    if (user?.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
    if (user?.role === 'PROVIDER') return <Navigate to="/provider/dashboard" replace />;
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
