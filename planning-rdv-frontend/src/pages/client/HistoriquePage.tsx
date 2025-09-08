import React, { useState, useEffect } from 'react';
import apiService from '@/services/api.service';
import {
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Filter,
  Download
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface RendezVousHistorique {
  id: string;
  date: string;
  heure: string;
  service: string;
  operateur: string;
  statut: 'TERMINE' | 'ANNULE' | 'MANQUE';
  lieu: string;
  notes?: string;
  duree: number;
  prix?: number;
}

const HistoriquePage: React.FC = () => {
  const [historique, setHistorique] = useState<RendezVousHistorique[]>([]);
  const [filtreStatut, setFiltreStatut] = useState<string>('TOUS');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chargerHistorique();
  }, []);

  const chargerHistorique = async () => {
    try {
      setLoading(true);
      const res = await apiService.getRendezVous();
      const rdvs = (res as any)?.data || [];
      // Adapter le format si besoin
      setHistorique(rdvs.map((rdv: any) => ({
        id: rdv._id,
        date: rdv.dateHeure?.split('T')[0] || '',
        heure: rdv.dateHeure?.split('T')[1]?.slice(0,5) || '',
        service: rdv.typeRendezVous?.nom || rdv.typeRendezVous || '',
        operateur: rdv.operateur?.nom || '',
        statut: rdv.statut || 'EN_ATTENTE',
        lieu: rdv.lieu || '',
        notes: rdv.notes || '',
        duree: rdv.duree || 0,
        prix: rdv.prix || 0
      })));
      setLoading(false);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error);
      setLoading(false);
    }
  };

  const historiqueFiltré = historique.filter(rdv => 
    filtreStatut === 'TOUS' || rdv.statut === filtreStatut
  );

  const getStatutIcon = (statut: string) => {
    switch (statut) {
      case 'TERMINE':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'ANNULE':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'MANQUE':
        return <AlertCircle className="h-5 w-5 text-orange-600" />;
      default:
        return <Clock className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case 'TERMINE':
        return <Badge variant="default" className="bg-green-100 text-green-800">Terminé</Badge>;
      case 'ANNULE':
        return <Badge variant="destructive">Annulé</Badge>;
      case 'MANQUE':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Manqué</Badge>;
      default:
        return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const exporterHistorique = () => {
    // Simulation d'export
    const csvContent = historique.map(rdv => 
      `${rdv.date},${rdv.heure},${rdv.service},${rdv.operateur},${rdv.statut}`
    ).join('\\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'historique-rdv.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const statistiques = {
    total: historique.length,
    termines: historique.filter(rdv => rdv.statut === 'TERMINE').length,
    annules: historique.filter(rdv => rdv.statut === 'ANNULE').length,
    manques: historique.filter(rdv => rdv.statut === 'MANQUE').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Chargement de l'historique...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Historique des rendez-vous</h1>
        <Button onClick={exporterHistorique} variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Exporter
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{statistiques.total}</div>
            <div className="text-sm text-gray-600">Total</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{statistiques.termines}</div>
            <div className="text-sm text-gray-600">Terminés</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">{statistiques.annules}</div>
            <div className="text-sm text-gray-600">Annulés</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">{statistiques.manques}</div>
            <div className="text-sm text-gray-600">Manqués</div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="w-5 h-5 mr-2" />
            Filtres
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            {['TOUS', 'TERMINE', 'ANNULE', 'MANQUE'].map((statut) => (
              <Button
                key={statut}
                variant={filtreStatut === statut ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFiltreStatut(statut)}
              >
                {statut === 'TOUS' ? 'Tous' : 
                 statut === 'TERMINE' ? 'Terminés' :
                 statut === 'ANNULE' ? 'Annulés' : 'Manqués'}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Liste de l'historique */}
      <div className="space-y-4">
        {historiqueFiltré.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Aucun rendez-vous trouvé pour ce filtre.</p>
            </CardContent>
          </Card>
        ) : (
          historiqueFiltré.map((rdv) => (
            <Card key={rdv.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getStatutIcon(rdv.statut)}
                      <h3 className="text-lg font-semibold text-gray-900">
                        {rdv.service}
                      </h3>
                      {getStatutBadge(rdv.statut)}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                        {formatDate(rdv.date)}
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-2 text-gray-400" />
                        {rdv.heure} ({rdv.duree} min)
                      </div>
                      <div className="flex items-center">
                        <Eye className="w-4 h-4 mr-2 text-gray-400" />
                        {rdv.operateur}
                      </div>
                      <div className="flex items-center">
                        📍 {rdv.lieu}
                      </div>
                    </div>

                    {rdv.prix && (
                      <div className="mt-2">
                        <Badge variant="outline">{rdv.prix}€</Badge>
                      </div>
                    )}

                    {rdv.notes && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-md">
                        <p className="text-sm text-gray-700">
                          <strong>Notes:</strong> {rdv.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {historiqueFiltré.length > 0 && (
        <div className="text-center text-sm text-gray-500">
          {historiqueFiltré.length} rendez-vous affichés
        </div>
      )}
    </div>
  );
};

export default HistoriquePage;
