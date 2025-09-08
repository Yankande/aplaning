import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Shield, Info } from 'lucide-react';

const UserDebugInfo: React.FC = () => {
  const auth = useSelector((state: RootState) => state.auth);
  
  return (
    <Card className="mb-6 border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="flex items-center text-orange-800">
          <Info className="w-5 h-5 mr-2" />
          Informations de débogage - Utilisateur connecté
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                <User className="w-4 h-4 mr-1" />
                Données utilisateur
              </h4>
              <div className="space-y-1 text-sm">
                <p><strong>Email:</strong> {auth.user?.email || 'Non défini'}</p>
                <p><strong>Nom:</strong> {auth.user?.nom || 'Non défini'}</p>
                <p><strong>Prénom:</strong> {auth.user?.prenom || 'Non défini'}</p>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                <Shield className="w-4 h-4 mr-1" />
                Autorisations
              </h4>
              <div className="space-y-1 text-sm">
                <p><strong>Rôle:</strong> 
                  <Badge className={`ml-2 ${
                    auth.user?.role === 'ADMIN' ? 'bg-red-100 text-red-800' :
                    auth.user?.role === 'OPERATEUR' ? 'bg-blue-100 text-blue-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {auth.user?.role || 'Non défini'}
                  </Badge>
                </p>
                <p><strong>Connecté:</strong> {auth.isAuthenticated ? '✅ Oui' : '❌ Non'}</p>
                <p><strong>Token présent:</strong> {auth.token ? '✅ Oui' : '❌ Non'}</p>
                <p><strong>Loading:</strong> {auth.isLoading ? '⏳ Oui' : '✅ Non'}</p>
              </div>
            </div>
          </div>
          
          {auth.error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
              <p className="text-red-800 text-sm">
                <strong>Erreur:</strong> {auth.error}
              </p>
            </div>
          )}
          
          <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded">
            <h5 className="font-medium text-gray-900 mb-2">État complet (JSON)</h5>
            <pre className="text-xs text-gray-600 overflow-auto max-h-32">
              {JSON.stringify(auth, null, 2)}
            </pre>
          </div>
          
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <h5 className="font-medium text-blue-900 mb-2">Token JWT (début)</h5>
            <p className="text-xs text-blue-700 break-all">
              {auth.token ? auth.token.substring(0, 100) + '...' : 'Aucun token'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserDebugInfo;
