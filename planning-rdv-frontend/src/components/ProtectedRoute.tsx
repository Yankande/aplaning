import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks/redux';

interface ProtectedRouteProps {
  requiredRole?: 'ADMIN' | 'OPERATEUR' | 'CLIENT';
  redirectTo?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ requiredRole, redirectTo = '/login' }) => {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    // Redirige selon le rôle
    if (user?.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user?.role === 'OPERATEUR') return <Navigate to="/operateur/dashboard" replace />;
    return <Navigate to="/client/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
