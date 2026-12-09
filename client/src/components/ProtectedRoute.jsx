import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Preloader from './Preloader';

export default function ProtectedRoute() {
  const { token, loading, user } = useAuth();
  const location = useLocation();

  if (loading) return <Preloader />;
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!user) return <Preloader />;

  return <Outlet />;
}
