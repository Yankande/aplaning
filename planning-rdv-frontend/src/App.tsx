import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import { useAppDispatch, useAuth } from './hooks/redux';
import { getCurrentUser } from './store/slices/authSlice';
import { useAutoRefreshToken } from './hooks/useAutoRefreshToken';
import { Toaster } from '@/components/ui/toaster';
import { NotificationProvider } from './contexts/NotificationContext';
import AppRoutes from './routes/AppRoutes';
import './App.css';

// Composant pour initialiser l'auth
const AuthInitializer: React.FC = () => {
  const dispatch = useAppDispatch();
  const { token, isAuthenticated } = useAuth();

  useEffect(() => {
    // Définir le titre de la page
    document.title = 'aplanning - Gestion de rendez-vous';
    
    // Si on a un token mais pas d'utilisateur authentifié, on récupère les infos
    if (token && !isAuthenticated) {
      dispatch(getCurrentUser());
    }
  }, [token, isAuthenticated, dispatch]);

  return null;
};

function App() {
  useAutoRefreshToken();
  return (
    <Provider store={store}>
      <NotificationProvider>
        <AuthInitializer />
        <AppRoutes />
        <Toaster />
      </NotificationProvider>
    </Provider>
  );
}

export default App;
