import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import apiService from '@/services/api.service';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  Users, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  XCircle,
  Calendar as CalendarIcon,
  BarChart3,
  Plus
} from 'lucide-react';

interface DashboardStats {
  rdvAujourdhui: number;
  rdvSemaine: number;
  clientsTotal: number;
  tauxOccupation: number;
}

interface RendezVous {
  _id: string;
  client: {
    nom: string;
    prenom: string;
    email: string;
  };
  typeRdv: {
    nom: string;
    couleur: string;
  };
  dateRdv: string;
  statut: 'confirme' | 'en_attente' | 'annule' | 'termine';
  notes?: string;
}

const OperatorDashboardHome: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    rdvAujourdhui: 0,
    rdvSemaine: 0,
    clientsTotal: 0,
    tauxOccupation: 0
  });
  const [rdvAujourdhui, setRdvAujourdhui] = useState<RendezVous[]>([]);
  const [rdvProchains, setRdvProchains] = useState<RendezVous[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Récupération des vraies données via l'API
      const rdvResponse: any = await apiService.getRendezVous();
      const rdvData = rdvResponse.data || [];
      
      const clientsResponse: any = await apiService.getOperatorClients();
      const clientsData = clientsResponse.data || [];

      // Récupération des créneaux pour calculer le taux d'occupation
      const creneauxResponse: any = await apiService.getAllCreneaux();
      const creneauxData = creneauxResponse.data || [];
      
      // Calcul de la date du jour au format ISO (avec heure à 00:00:00)
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString().split('T')[0];
      
      // Calcul de la date de début et fin de la semaine courante
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1)); // Lundi
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6); // Dimanche
      
      // Filtrage des RDV d'aujourd'hui
      const rdvAujourdhuiList = rdvData.filter((rdv: any) => {
        const rdvDate = new Date(rdv.dateRdv || rdv.dateHeure).toISOString().split('T')[0];
        return rdvDate === todayStr;
      });
      
      // Filtrage des RDV de la semaine
      const rdvSemaineList = rdvData.filter((rdv: any) => {
        const rdvDate = new Date(rdv.dateRdv || rdv.dateHeure);
        return rdvDate >= startOfWeek && rdvDate <= endOfWeek;
      });
      
      // Filtrage des RDV à venir (après aujourd'hui)
      const rdvProchainsFiltered = rdvData.filter((rdv: any) => {
        const rdvDate = new Date(rdv.dateRdv || rdv.dateHeure);
        return rdvDate > today && !(rdvDate >= startOfWeek && rdvDate <= endOfWeek);
      }).sort((a: any, b: any) => {
        return new Date(a.dateRdv || a.dateHeure).getTime() - new Date(b.dateRdv || b.dateHeure).getTime();
      }).slice(0, 5); // Limiter à 5 rendez-vous
      
      // Calcul du taux d'occupation
      let tauxOccupation = 0;
      if (creneauxData.length > 0) {
        // Compter les créneaux occupés vs le total des créneaux
        const creneauxOccupes = creneauxData.filter((creneau: any) => creneau.statut === 'RESERVE').length;
        tauxOccupation = Math.round((creneauxOccupes / creneauxData.length) * 100);
      }
      
      // Normalisation des données RDV pour l'affichage
      const formattedRdvToday = rdvAujourdhuiList.map((rdv: any) => ({
        _id: rdv._id,
        client: { 
          nom: rdv.informationsClient?.nom || rdv.client?.nom || 'N/A', 
          prenom: rdv.informationsClient?.prenom || rdv.client?.prenom || '', 
          email: rdv.informationsClient?.email || rdv.client?.email || ''
        },
        typeRdv: {
          nom: rdv.typeRendezVous?.nom || rdv.typeRdv?.nom || 'Consultation',
          couleur: rdv.typeRendezVous?.couleur || rdv.typeRdv?.couleur || '#3B82F6'
        },
        dateRdv: rdv.dateRdv || rdv.dateHeure,
        statut: rdv.statut || 'confirme'
      }));
      
      const formattedRdvProchains = rdvProchainsFiltered.map((rdv: any) => ({
        _id: rdv._id,
        client: { 
          nom: rdv.informationsClient?.nom || rdv.client?.nom || 'N/A', 
          prenom: rdv.informationsClient?.prenom || rdv.client?.prenom || '', 
          email: rdv.informationsClient?.email || rdv.client?.email || ''
        },
        typeRdv: {
          nom: rdv.typeRendezVous?.nom || rdv.typeRdv?.nom || 'Consultation',
          couleur: rdv.typeRendezVous?.couleur || rdv.typeRdv?.couleur || '#3B82F6'
        },
        dateRdv: rdv.dateRdv || rdv.dateHeure,
        statut: rdv.statut || 'confirme'
      }));
      
      // Mise à jour des statistiques
      const dashboardStats: DashboardStats = {
        rdvAujourdhui: rdvAujourdhuiList.length,
        rdvSemaine: rdvSemaineList.length,
        clientsTotal: clientsData.length,
        tauxOccupation: tauxOccupation
      };

      setStats(dashboardStats);
      setRdvAujourdhui(formattedRdvToday);
      setRdvProchains(formattedRdvProchains);
    } catch (error) {
      //console.error('Erreur lors du chargement des données:', error);
      
      // En cas d'erreur, initialiser avec des valeurs par défaut
      setStats({
        rdvAujourdhui: 0,
        rdvSemaine: 0,
        clientsTotal: 0,
        tauxOccupation: 0
      });
      setRdvAujourdhui([]);
      setRdvProchains([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatutIcon = (statut: string) => {
    switch (statut) {
      case 'confirme':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'en_attente':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'annule':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'termine':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 p-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-gray-600">Vue d'ensemble de votre activité</p>
        </div>
        <div className="flex space-x-3">
          <Button onClick={() => navigate('/operateur/planning')}>
            <Plus className="h-4 w-4 mr-2" />
            Nouveau RDV
          </Button>
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            Rapports
          </Button>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">RDV Aujourd'hui</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.rdvAujourdhui}</div>
            <p className="text-xs text-muted-foreground">
              +2 par rapport à hier
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">RDV Cette Semaine</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.rdvSemaine}</div>
            <p className="text-xs text-muted-foreground">
              +12% par rapport à la semaine dernière
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clients Total</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.clientsTotal}</div>
            <p className="text-xs text-muted-foreground">
              +5 nouveaux cette semaine
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taux d'Occupation</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.tauxOccupation}%</div>
            <p className="text-xs text-muted-foreground">
              +3% par rapport au mois dernier
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* RDV d'aujourd'hui */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Rendez-vous d'aujourd'hui
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {rdvAujourdhui.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  Aucun rendez-vous aujourd'hui
                </p>
              ) : (
                rdvAujourdhui.map((rdv) => (
                  <div key={rdv._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: rdv.typeRdv.couleur }}
                      />
                      <div>
                        <p className="font-medium">
                          {rdv.client.prenom} {rdv.client.nom}
                        </p>
                        <p className="text-sm text-gray-600">{rdv.typeRdv.nom}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">
                        {formatTime(rdv.dateRdv)}
                      </span>
                      {getStatutIcon(rdv.statut)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Prochains RDV */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Prochains rendez-vous
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {rdvProchains.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  Aucun rendez-vous à venir
                </p>
              ) : (
                rdvProchains.map((rdv) => (
                  <div key={rdv._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: rdv.typeRdv.couleur }}
                      />
                      <div>
                        <p className="font-medium">
                          {rdv.client.prenom} {rdv.client.nom}
                        </p>
                        <p className="text-sm text-gray-600">{rdv.typeRdv.nom}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {formatDate(rdv.dateRdv)}
                        </p>
                        <p className="text-xs text-gray-600">
                          {formatTime(rdv.dateRdv)}
                        </p>
                      </div>
                      {getStatutIcon(rdv.statut)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions rapides */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              className="h-20 flex flex-col" 
              variant="outline" 
              onClick={() => navigate('/operateur/planning')}
            >
              <Calendar className="h-6 w-6 mb-2" />
              Gérer le planning
            </Button>
            <Button 
              className="h-20 flex flex-col" 
              variant="outline"
              onClick={() => navigate('/operateur/clients')}
            >
              <Users className="h-6 w-6 mb-2" />
              Voir les clients
            </Button>
            <Button className="h-20 flex flex-col" variant="outline">
              <BarChart3 className="h-6 w-6 mb-2" />
              Statistiques détaillées
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OperatorDashboardHome;