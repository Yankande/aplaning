import React from 'react';
import { useAuth } from '../../hooks/redux';
import ParametresNotifications from '../../components/notifications/ParametresNotifications';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings, Bell, User, Shield } from 'lucide-react';

const ParametresOperateur: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Settings className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Paramètres
              </h1>
              <p className="text-gray-600">
                Gérez vos préférences et configurations
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Navigation des paramètres */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Catégories
                </CardTitle>
              </CardHeader>
              <CardContent>
                <nav className="space-y-2">
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Bell className="w-4 h-4 text-blue-600" />
                      <span className="font-medium text-blue-900">Notifications</span>
                    </div>
                  </div>
                  
                  <div className="p-3 text-gray-600 hover:bg-gray-50 rounded-lg cursor-not-allowed opacity-50">
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4" />
                      <span>Profil</span>
                      <span className="text-xs bg-gray-200 px-2 py-1 rounded ml-auto">Bientôt</span>
                    </div>
                  </div>
                  
                  <div className="p-3 text-gray-600 hover:bg-gray-50 rounded-lg cursor-not-allowed opacity-50">
                    <div className="flex items-center gap-3">
                      <Shield className="w-4 h-4" />
                      <span>Sécurité</span>
                      <span className="text-xs bg-gray-200 px-2 py-1 rounded ml-auto">Bientôt</span>
                    </div>
                  </div>
                </nav>
              </CardContent>
            </Card>

            {/* Informations utilisateur */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Profil actuel</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Nom</label>
                    <p className="text-gray-900">{user?.prenom} {user?.nom}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Email</label>
                    <p className="text-gray-900">{user?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Rôle</label>
                    <p className="text-gray-900">{user?.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contenu des paramètres */}
          <div className="lg:col-span-2">
            {user && (
              <ParametresNotifications 
                userId={user._id || ''} 
                className="mb-6"
              />
            )}

            {/* Autres paramètres à venir */}
            <Card>
              <CardHeader>
                <CardTitle>Autres paramètres</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Settings className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>D'autres paramètres seront ajoutés prochainement</p>
                  <p className="text-sm mt-2">
                    Profil utilisateur, sécurité, préférences d'affichage, etc.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParametresOperateur;
