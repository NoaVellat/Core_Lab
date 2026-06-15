import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../../../context/AuthContext';

interface PrivateRouteProps {
  roles: string[];
}

export default function PrivateRoute({ roles }: PrivateRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;

  return <Outlet />;
}
