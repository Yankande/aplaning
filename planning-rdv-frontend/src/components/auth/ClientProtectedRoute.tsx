import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks/redux';

interface ClientProtectedRouteProps {
  children: React.ReactNode;
}

const ClientProtectedRoute: React.FC<ClientProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, token, user } = useAppSelector((state) => state.auth);
  const location = useLocation();

  // Si pas connecté, rediriger vers la page de login
  if (!isAuthenticated || !token) {
    return <Navigate to="/client/login" state={{ from: location }} replace />;
  }

  // Si connecté mais pas le bon rôle (optionnel)
  if (user && user.role !== 'CLIENT' && user.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ClientProtectedRoute;
