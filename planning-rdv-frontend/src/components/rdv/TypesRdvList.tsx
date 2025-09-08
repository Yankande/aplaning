import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Calendar, Euro, Users } from 'lucide-react';

interface TypeRdv {
  _id: string;
  nom: string;
  description: string;
  duree: number;
  couleur: string;
  icone: string;
  prix?: number;
  creneauxDisponibles: Array<{
    jourSemaine: number;
    heureDebut: string;
    heureFin: string;
    intervalleMinutes: number;
    actif: boolean;
  }>;
}

interface TypesRdvListProps {
  onSelectType: (typeRdv: TypeRdv) => void;
}

const TypesRdvList: React.FC<TypesRdvListProps> = ({ onSelectType }) => {
  const [typesRdv, setTypesRdv] = useState<TypeRdv[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    chargerTypesRdv();
  }, []);

  const chargerTypesRdv = async () => {
    try {
      setLoading(true);
      
      // Simulation des données en attendant l'API
      setTimeout(() => {
        const typesSimules: TypeRdv[] = [
          {
            _id: '1',
            nom: 'Demande de visa',
            description: 'Dépôt et traitement des demandes de visa touristique ou professionnel',
            duree: 45,
            couleur: '#3B82F6',
            icone: 'passport',
            prix: 85,
            creneauxDisponibles: [
              { jourSemaine: 1, heureDebut: '09:00', heureFin: '12:00', intervalleMinutes: 45, actif: true },
              { jourSemaine: 1, heureDebut: '14:00', heureFin: '17:00', intervalleMinutes: 45, actif: true },
              { jourSemaine: 2, heureDebut: '09:00', heureFin: '12:00', intervalleMinutes: 45, actif: true },
              { jourSemaine: 3, heureDebut: '09:00', heureFin: '17:00', intervalleMinutes: 45, actif: true },
              { jourSemaine: 4, heureDebut: '09:00', heureFin: '17:00', intervalleMinutes: 45, actif: true },
              { jourSemaine: 5, heureDebut: '09:00', heureFin: '16:00', intervalleMinutes: 45, actif: true }
            ]
          },
          {
            _id: '2',
            nom: 'Consultation générale',
            description: 'Information et orientation pour vos démarches administratives',
            duree: 30,
            couleur: '#10B981',
            icone: 'info',
            prix: 0,
            creneauxDisponibles: [
              { jourSemaine: 1, heureDebut: '08:00', heureFin: '18:00', intervalleMinutes: 30, actif: true },
              { jourSemaine: 2, heureDebut: '08:00', heureFin: '18:00', intervalleMinutes: 30, actif: true },
              { jourSemaine: 3, heureDebut: '08:00', heureFin: '18:00', intervalleMinutes: 30, actif: true },
              { jourSemaine: 4, heureDebut: '08:00', heureFin: '18:00', intervalleMinutes: 30, actif: true },
              { jourSemaine: 5, heureDebut: '08:00', heureFin: '18:00', intervalleMinutes: 30, actif: true }
            ]
          },
          {
            _id: '3',
            nom: 'Renouvellement passeport',
            description: 'Demande de renouvellement de passeport français',
            duree: 30,
            couleur: '#8B5CF6',
            icone: 'file',
            prix: 42,
            creneauxDisponibles: [
              { jourSemaine: 1, heureDebut: '09:00', heureFin: '16:00', intervalleMinutes: 30, actif: true },
              { jourSemaine: 2, heureDebut: '09:00', heureFin: '16:00', intervalleMinutes: 30, actif: true },
              { jourSemaine: 4, heureDebut: '09:00', heureFin: '16:00', intervalleMinutes: 30, actif: true },
              { jourSemaine: 5, heureDebut: '09:00', heureFin: '16:00', intervalleMinutes: 30, actif: true }
            ]
          },
          {
            _id: '4',
            nom: 'Carte d\'identité',
            description: 'Demande ou renouvellement de carte nationale d\'identité',
            duree: 20,
            couleur: '#F59E0B',
            icone: 'id-card',
            prix: 25,
            creneauxDisponibles: [
              { jourSemaine: 1, heureDebut: '08:30', heureFin: '17:30', intervalleMinutes: 20, actif: true },
              { jourSemaine: 2, heureDebut: '08:30', heureFin: '17:30', intervalleMinutes: 20, actif: true },
              { jourSemaine: 3, heureDebut: '08:30', heureFin: '17:30', intervalleMinutes: 20, actif: true },
              { jourSemaine: 4, heureDebut: '08:30', heureFin: '17:30', intervalleMinutes: 20, actif: true },
              { jourSemaine: 5, heureDebut: '08:30', heureFin: '16:30', intervalleMinutes: 20, actif: true }
            ]
          }
        ];
        
        setTypesRdv(typesSimules);
        setLoading(false);
      }, 1000);
      
    } catch (error) {
      console.error('Erreur lors du chargement des types RDV:', error);
      setError('Impossible de charger les types de rendez-vous');
      setLoading(false);
    }
  };

  const getJoursDisponibles = (type: TypeRdv) => {
    const jours = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    return type.creneauxDisponibles
      .filter(c => c.actif)
      .map(c => jours[c.jourSemaine])
      .join(', ');
  };

  const getCreneauxHoraires = (type: TypeRdv) => {
    const creneauxActifs = type.creneauxDisponibles.filter(c => c.actif);
    if (creneauxActifs.length === 0) return 'Aucun créneau';
    
    const premierCreneau = creneauxActifs[0];
    return `${premierCreneau.heureDebut} - ${premierCreneau.heureFin}`;
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded mb-3"></div>
              <div className="h-6 bg-gray-200 rounded mb-4"></div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-6 text-center">
          <p className="text-red-600">{error}</p>
          <Button 
            variant="outline" 
            onClick={chargerTypesRdv}
            className="mt-4"
          >
            Réessayer
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Choisissez votre type de rendez-vous
        </h2>
        <p className="text-gray-600">
          Sélectionnez le service dont vous avez besoin pour voir les créneaux disponibles
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {typesRdv.map((type) => (
          <Card 
            key={type._id} 
            className="hover:shadow-lg transition-shadow border-2 border-transparent hover:border-blue-200 cursor-pointer"
            onClick={() => onSelectType(type)}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg"
                    style={{ backgroundColor: type.couleur }}
                  >
                    {type.nom.charAt(0)}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{type.nom}</CardTitle>
                    <CardDescription className="mt-1">
                      {type.description}
                    </CardDescription>
                  </div>
                </div>
                {type.prix && type.prix > 0 && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Euro className="w-3 h-3" />
                    {type.prix}
                  </Badge>
                )}
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{type.duree} min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{getJoursDisponibles(type)}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  <span>Horaires: {getCreneauxHoraires(type)}</span>
                </div>

                <Button 
                  className="w-full mt-4"
                  style={{ backgroundColor: type.couleur }}
                  onClick={() => onSelectType(type)}
                >
                  Voir les créneaux disponibles
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default TypesRdvList;
