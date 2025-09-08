import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  Building2, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  BarChart3
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAppSelector } from '@/store/hooks/redux';
import { apiService } from '@/services/api.service';

interface DashboardStats {
  totalUsers: number;
  totalRendezVous: number;
  totalOperateurs: number;
  rendezVousAujourdhui: number;
  rendezVousConfirmes: number;
  rendezVousAnnules: number;
  rendezVousEnAttente: number;
}

const AdminDashboard: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalRendezVous: 0,
    totalOperateurs: 0,
    rendezVousAujourdhui: 0,
    rendezVousConfirmes: 0,
    rendezVousAnnules: 0,
    rendezVousEnAttente: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        // Utilisation du service API pour charger les statistiques
        const response = await apiService.getAdminStats();
        // Vérifier si la réponse contient des données dans le format attendu
        const responseData = (response as any)?.data;
        if (responseData) {
          // S'assurer que toutes les valeurs sont définies
          const validatedData: DashboardStats = {
            totalUsers: responseData.totalUsers || 0,
            totalRendezVous: responseData.totalRendezVous || 0,
            totalOperateurs: responseData.totalOperateurs || 0,
            rendezVousAujourdhui: responseData.rendezVousAujourdhui || 0,
            rendezVousConfirmes: responseData.rendezVousConfirmes || 0,
            rendezVousAnnules: responseData.rendezVousAnnules || 0,
            rendezVousEnAttente: responseData.rendezVousEnAttente || 0,
          };
          setStats(validatedData);
        } else {
          // Si aucune donnée n'est disponible, initialiser avec des zéros
          setStats({
            totalUsers: 0,
            totalRendezVous: 0,
            totalOperateurs: 0,
            rendezVousAujourdhui: 0,
            rendezVousConfirmes: 0,
            rendezVousAnnules: 0,
            rendezVousEnAttente: 0,
          });
        }
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques:', error);
        
        // Essayer de récupérer certaines statistiques à partir d'autres endpoints
        try {
          const comptePromise = apiService.get('/admin/utilisateurs/count');
          const rdvPromise = apiService.getRendezVous();
          const operateursPromise = apiService.get('/operateurs/count');
          
          const [comptesResponse, rdvResponse, operateursResponse] = await Promise.allSettled([
            comptePromise, rdvPromise, operateursPromise
          ]);
          
          // Récupérer ce qui est disponible
          let totalUsers = 0;
          let totalRendezVous = 0;
          let totalOperateurs = 0;
          
          if (comptesResponse.status === 'fulfilled') {
            totalUsers = (comptesResponse.value as any)?.data?.count || 0;
          }
          
          if (rdvResponse.status === 'fulfilled') {
            const rdvs = (rdvResponse.value as any)?.data || [];
            if (Array.isArray(rdvs)) {
              totalRendezVous = rdvs.length;
              // Calculer les autres statistiques de rendez-vous si possible
              const today = new Date().setHours(0, 0, 0, 0);
              const confirmes = rdvs.filter(r => r.statut === 'CONFIRME').length;
              const annules = rdvs.filter(r => r.statut === 'ANNULE').length;
              const enAttente = rdvs.filter(r => r.statut === 'EN_ATTENTE').length;
              const aujourdhui = rdvs.filter(r => new Date(r.dateRdv).setHours(0, 0, 0, 0) === today).length;
              
              setStats(prev => ({
                ...prev,
                totalRendezVous,
                rendezVousConfirmes: confirmes,
                rendezVousAnnules: annules,
                rendezVousEnAttente: enAttente,
                rendezVousAujourdhui: aujourdhui
              }));
            }
          }
          
          if (operateursResponse.status === 'fulfilled') {
            totalOperateurs = (operateursResponse.value as any)?.data?.count || 0;
          }
          
          // Mettre à jour avec les données disponibles
          setStats(prev => ({
            ...prev,
            totalUsers,
            totalOperateurs
          }));
        } catch (fallbackError) {
          console.error('Impossible de récupérer les statistiques alternatives:', fallbackError);
        }
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const statCards = [
    {
      title: 'Utilisateurs totaux',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'Rendez-vous totaux',
      value: stats.totalRendezVous,
      icon: Calendar,
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      title: 'Opérateurs actifs',
      value: stats.totalOperateurs,
      icon: Building2,
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    },
    {
      title: 'RDV aujourd\'hui',
      value: stats.rendezVousAujourdhui,
      icon: Clock,
      color: 'bg-orange-500',
      textColor: 'text-orange-600'
    }
  ];

  const statusCards = [
    {
      title: 'Confirmés',
      value: stats.rendezVousConfirmes,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'En attente',
      value: stats.rendezVousEnAttente,
      icon: AlertCircle,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      title: 'Annulés',
      value: stats.rendezVousAnnules,
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 md:p-6 space-y-4 sm:space-y-6 overflow-x-auto">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Tableau de bord administrateur
          </h1>
          <p className="text-gray-600 mt-1">
            Bienvenue, {user?.prenom} {user?.nom}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
          {/* <Button className="flex items-center gap-2 w-full sm:w-auto">
            <UserPlus className="h-4 w-4" />
            Nouvel utilisateur
          </Button>
          <Button variant="outline" className="flex items-center gap-2 w-full sm:w-auto">
            <CalendarPlus className="h-4 w-4" />
            Nouveau RDV
          </Button>
          <Button variant="outline" className="flex items-center gap-2 w-full sm:w-auto">
            <Settings className="h-4 w-4" />
            Paramètres
          </Button> */}
        </div>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className="overflow-hidden">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">
                    {(typeof stat.value === 'number' ? stat.value : 0).toLocaleString()}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Statuts des rendez-vous */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Statuts des rendez-vous
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {statusCards.map((status, index) => (
              <div key={index} className={`p-3 sm:p-4 rounded-lg ${status.bgColor}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">
                      {status.title}
                    </p>
                    <p className={`text-xl sm:text-2xl font-bold ${status.color}`}>
                      {(typeof status.value === 'number' ? status.value : 0).toLocaleString()}
                    </p>
                  </div>
                  <status.icon className={`h-6 sm:h-8 w-6 sm:w-8 ${status.color}`} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 sm:space-y-3">
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={() => window.location.href = '/admin/utilisateurs'}
            >
              <Users className="h-4 w-4 mr-2" />
              Gérer les utilisateurs
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={() => window.location.href = '/admin/operateurs'}
            >
              <Building2 className="h-4 w-4 mr-2" />
              Gérer les opérateurs
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={() => window.location.href = '/admin/rendez-vous'}
            >
              <Calendar className="h-4 w-4 mr-2" />
              Voir tous les rendez-vous
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={() => window.location.href = '/admin/statistiques'}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Rapports et analyses
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;