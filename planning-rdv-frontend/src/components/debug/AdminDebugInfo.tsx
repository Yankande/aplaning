import React from 'react';
import { useAuth } from '@/hooks/redux';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Shield, Mail, Phone } from 'lucide-react';

const AdminDebugInfo: React.FC = () => {
  const { user, isAuthenticated, isLoading, token } = useAuth();

  return (
    <Card className="w-full max-w-2xl mx-auto mb-6">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Shield className="w-5 h-5 mr-2" />
          Informations de connexion (Debug)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Statut</label>
              <Badge className={isAuthenticated ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                {isAuthenticated ? 'Connecté' : 'Non connecté'}
              </Badge>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700">Chargement</label>
              <Badge className={isLoading ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}>
                {isLoading ? 'En cours...' : 'Terminé'}
              </Badge>
            </div>
          </div>

          {user ? (
            <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium flex items-center">
                <User className="w-4 h-4 mr-2" />
                Données utilisateur
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="font-medium">ID:</span> {user._id}
                </div>
                <div>
                  <span className="font-medium">Nom:</span> {user.prenom} {user.nom}
                </div>
                <div className="flex items-center">
                  <Mail className="w-4 h-4 mr-1" />
                  <span className="font-medium">Email:</span> {user.email}
                </div>
                <div className="flex items-center">
                  <Phone className="w-4 h-4 mr-1" />
                  <span className="font-medium">Téléphone:</span> {user.telephone || 'Non renseigné'}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-medium">Rôle:</span>
                <Badge 
                  className={
                    user.role === 'ADMIN' ? 'bg-red-100 text-red-800' :
                    user.role === 'OPERATEUR' ? 'bg-blue-100 text-blue-800' :
                    'bg-green-100 text-green-800'
                  }
                >
                  {user.role}
                </Badge>
              </div>

              <div>
                <span className="font-medium">Date de création:</span> {new Date(user.dateCreation).toLocaleDateString('fr-FR')}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-red-50 rounded-lg">
              <p className="text-red-700">Aucune donnée utilisateur disponible</p>
            </div>
          )}

          <div className="space-y-2">
            <div>
              <span className="font-medium">Token présent:</span> {token ? 'Oui' : 'Non'}
            </div>
            {token && (
              <div className="text-xs text-gray-500 break-all">
                <span className="font-medium">Token:</span> {token.substring(0, 50)}...
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h4 className="font-medium">Vérifications d'accès</h4>
            <div className="text-sm space-y-1">
              <div>
                ✅ Utilisateur authentifié: {isAuthenticated ? 'OUI' : 'NON'}
              </div>
              <div>
                ✅ Données utilisateur chargées: {user ? 'OUI' : 'NON'}
              </div>
              <div>
                ✅ Rôle admin/opérateur: {user && (user.role === 'ADMIN' || user.role === 'OPERATEUR') ? 'OUI' : 'NON'}
              </div>
              <div>
                ✅ Accès autorisé: {isAuthenticated && user && (user.role === 'ADMIN' || user.role === 'OPERATEUR') ? 'OUI' : 'NON'}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminDebugInfo;
