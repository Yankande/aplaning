import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { 
  Calendar, 
  Users, 
  Clock, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Timer,
  BarChart3,
  Download
} from 'lucide-react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';

interface StatistiquesRdv {
  total: number;
  parStatut: {
    confirme: number;
    enAttente: number;
    annule: number;
    termine: number;
  };
  parTypeRdv: Array<{
    typeRdv: string;
    nom: string;
    couleur: string;
    count: number;
  }>;
  evolution: {
    semainePrecedente: number;
    pourcentageEvolution: number;
  };
  creneauxLibres: number;
  tauxOccupation: number;
  dureeMovenneSesstion: number;
}

interface CreneauDisponible {
  typeRdv: string;
  nomTypeRdv: string;
  date: string;
  heureDebut: string;
  heureFin: string;
  disponible: boolean;
  reservation?: {
    client: string;
    statut: string;
  };
}

const StatistiquesAdmin: React.FC = () => {
  const [statistiques, setStatistiques] = useState<StatistiquesRdv | null>(null);
  const [creneauxLibres, setCreneauxLibres] = useState<CreneauDisponible[]>([]);
  const [loading, setLoading] = useState(true);
  const [periodeSelectionnee, setPeriodeSelectionnee] = useState('semaine');

  useEffect(() => {
    chargerStatistiques();
    chargerCreneauxLibres();
  }, [periodeSelectionnee]);

  const chargerStatistiques = async () => {
    try {
      setLoading(true);
      
      let dateDebut: Date;
      let dateFin: Date;
      
      switch (periodeSelectionnee) {
        case 'semaine':
          dateDebut = startOfWeek(new Date(), { locale: fr });
          dateFin = endOfWeek(new Date(), { locale: fr });
          break;
        case 'mois':
          dateDebut = startOfMonth(new Date());
          dateFin = endOfMonth(new Date());
          break;
        default:
          dateDebut = new Date();
          dateFin = new Date();
      }

      const response = await fetch(`/api/rendez-vous/statistiques?dateDebut=${dateDebut.toISOString()}&dateFin=${dateFin.toISOString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStatistiques(data.data);
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les statistiques",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const chargerCreneauxLibres = async () => {
    try {
      const response = await fetch('/api/rendez-vous/creneaux-libres', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCreneauxLibres(data.data);
      }
    } catch (error) {
      console.error('Erreur chargement créneaux:', error);
    }
  };

  const optimiserCreneaux = async () => {
    try {
      const response = await fetch('/api/rendez-vous/optimiser-creneaux', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Optimisation des créneaux effectuée"
        });
        chargerCreneauxLibres();
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'optimiser les créneaux",
        variant: "destructive"
      });
    }
  };

  const exporterDonnees = async () => {
    try {
      const response = await fetch('/api/rendez-vous/export', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `statistiques-rdv-${format(new Date(), 'yyyy-MM-dd')}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        toast({
          title: "Succès",
          description: "Export des données réussi"
        });
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'exporter les données",
        variant: "destructive"
      });
    }
  };

  const getStatutColor = (statut: string) => {
    const colors = {
      confirme: "text-green-600 bg-green-100",
      enAttente: "text-yellow-600 bg-yellow-100",
      annule: "text-red-600 bg-red-100",
      termine: "text-blue-600 bg-blue-100"
    };
    return colors[statut as keyof typeof colors] || "text-gray-600 bg-gray-100";
  };

  const getStatutIcon = (statut: string) => {
    const icons = {
      confirme: CheckCircle,
      enAttente: Timer,
      annule: XCircle,
      termine: CheckCircle
    };
    const IconComponent = icons[statut as keyof typeof icons] || AlertTriangle;
    return <IconComponent className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!statistiques) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-semibold text-gray-900">Aucune donnée</h3>
        <p className="mt-1 text-sm text-gray-500">
          Impossible de charger les statistiques pour le moment.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Statistiques & Analytics</h1>
          <p className="text-gray-600 mt-2">Tableau de bord des rendez-vous et performances</p>
        </div>
        
        <div className="flex gap-3">
          <Select value={periodeSelectionnee} onValueChange={setPeriodeSelectionnee}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semaine">Cette semaine</SelectItem>
              <SelectItem value="mois">Ce mois</SelectItem>
              <SelectItem value="annee">Cette année</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" onClick={optimiserCreneaux}>
            <BarChart3 className="h-4 w-4 mr-2" />
            Optimiser
          </Button>
          
          <Button variant="outline" onClick={exporterDonnees}>
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>
      </div>

      {/* Métriques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total RDV</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistiques.total}</div>
            <p className="text-xs text-muted-foreground">
              {statistiques.evolution.pourcentageEvolution > 0 ? '+' : ''}
              {statistiques.evolution.pourcentageEvolution}% vs semaine précédente
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taux d'occupation</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistiques.tauxOccupation}%</div>
            <p className="text-xs text-muted-foreground">
              {statistiques.creneauxLibres} créneaux libres
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Durée moyenne</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistiques.dureeMovenneSesstion}min</div>
            <p className="text-xs text-muted-foreground">
              Par session de rendez-vous
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">RDV Confirmés</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistiques.parStatut.confirme}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((statistiques.parStatut.confirme / statistiques.total) * 100)}% du total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Répartition par statut */}
      <Card>
        <CardHeader>
          <CardTitle>Répartition par statut</CardTitle>
          <CardDescription>Distribution des rendez-vous selon leur état actuel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(statistiques.parStatut).map(([statut, nombre]) => (
              <div key={statut} className="flex items-center justify-between p-3 rounded-lg border">
                <div className="flex items-center gap-2">
                  {getStatutIcon(statut)}
                  <span className="font-medium capitalize">{statut.replace(/([A-Z])/g, ' $1')}</span>
                </div>
                <Badge className={getStatutColor(statut)}>
                  {nombre}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Répartition par type de RDV */}
      <Card>
        <CardHeader>
          <CardTitle>Types de rendez-vous populaires</CardTitle>
          <CardDescription>Répartition des demandes par catégorie</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {statistiques.parTypeRdv.map((type) => (
              <div key={type.typeRdv} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: type.couleur }}
                  />
                  <span className="font-medium">{type.nom}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="font-bold">{type.count}</div>
                    <div className="text-xs text-gray-500">
                      {Math.round((type.count / statistiques.total) * 100)}%
                    </div>
                  </div>
                  <div 
                    className="w-2 h-8 bg-gray-200 rounded-full overflow-hidden"
                  >
                    <div 
                      className="h-full transition-all duration-300"
                      style={{ 
                        backgroundColor: type.couleur,
                        height: `${(type.count / statistiques.total) * 100}%`
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Créneaux libres */}
      <Card>
        <CardHeader>
          <CardTitle>Créneaux disponibles aujourd'hui</CardTitle>
          <CardDescription>Visualisation des disponibilités en temps réel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 max-h-64 overflow-y-auto">
            {creneauxLibres.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Aucun créneau libre pour aujourd'hui
              </div>
            ) : (
              creneauxLibres.map((creneau, index) => (
                <div 
                  key={index} 
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    creneau.disponible ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      creneau.disponible ? 'bg-green-500' : 'bg-red-500'
                    }`} />
                    <div>
                      <div className="font-medium">{creneau.nomTypeRdv}</div>
                      <div className="text-sm text-gray-600">
                        {format(new Date(creneau.date), 'dd/MM/yyyy', { locale: fr })} • 
                        {creneau.heureDebut} - {creneau.heureFin}
                      </div>
                    </div>
                  </div>
                  
                  {creneau.reservation && (
                    <Badge variant="outline">
                      Réservé par {creneau.reservation.client}
                    </Badge>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StatistiquesAdmin;
