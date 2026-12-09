import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Preloader from './Preloader';

export default function PublicOnly() {
  const { token, loading, user } = useAuth();

  if (loading) return <Preloader />;
  if (token && user) return <Navigate to="/" replace />;

  return <Outlet />;
}
