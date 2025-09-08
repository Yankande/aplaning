import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks/redux';

interface OperatorProtectedRouteProps {
  children: React.ReactNode;
}

const OperatorProtectedRoute: React.FC<OperatorProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, token, user } = useAppSelector((state) => state.auth);
  const location = useLocation();

  // Si pas connecté, rediriger vers la page de login
  if (!isAuthenticated || !token) {
    return <Navigate to="/operateur/login" state={{ from: location }} replace />;
  }

  // Si connecté mais pas le bon rôle
  if (user && user.role !== 'OPERATEUR' && user.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default OperatorProtectedRoute;
