import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PublicOnly() {
  const { token, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#08080f]">
        <div className="h-11 w-11 animate-spin rounded-full border-[3px] border-indigo-400/20 border-t-indigo-400" />
      </div>
    );
  }

  if (token && user?.role === 'admin') return <Navigate to="/" replace />;

  return <Outlet />;
}
