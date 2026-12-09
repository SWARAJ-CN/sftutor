import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function AdminLoader() {
  return (
    <div className="flex h-screen items-center justify-center bg-[#08080f]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-11 w-11 animate-spin rounded-full border-[3px] border-indigo-400/20 border-t-indigo-400" />
        <p className="text-xs text-zinc-500">Checking admin access…</p>
      </div>
    </div>
  );
}

export default function ProtectedRoute() {
  const { token, user, loading } = useAuth();

  if (loading) return <AdminLoader />;
  if (!token || !user || user.role !== 'admin') return <Navigate to="/login" replace />;

  return <Outlet />;
}
