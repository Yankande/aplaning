import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/redux';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  // Afficher un loader pendant la vérification
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Vérification des droits d'accès...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Rediriger vers le login admin si non authentifié
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Vérifier les droits administrateur
  if (!user || (user.role !== 'ADMIN' && user.role !== 'OPERATEUR')) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="bg-red-100 rounded-full p-4 mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Accès non autorisé
            </h2>
            <p className="text-gray-600 mb-6">
              Vous n'avez pas les droits nécessaires pour accéder à cette section.
            </p>
            <div className="space-y-2">
              <button
                onClick={() => window.history.back()}
                className="text-blue-600 hover:underline text-sm"
              >
                Retour à la page précédente
              </button>
              <br />
              <a href="/" className="text-gray-500 hover:underline text-xs">
                Retour à l'accueil
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Afficher le contenu admin si tout est OK
  return <>{children}</>;
};

export default AdminProtectedRoute;
