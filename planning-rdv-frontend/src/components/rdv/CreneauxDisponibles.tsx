import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addDays, startOfWeek, isSameDay, isAfter, isBefore } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TypeRdv {
  _id: string;
  nom: string;
  description: string;
  duree: number;
  couleur: string;
  creneauxDisponibles: Array<{
    jourSemaine: number;
    heureDebut: string;
    heureFin: string;
    intervalleMinutes: number;
    actif: boolean;
  }>;
}

interface Creneau {
  dateHeure: Date;
  duree: number;
  disponible: boolean;
  formulaireId?: string;
}

interface CreneauxDisponiblesProps {
  typeRdv: TypeRdv;
  onBack: () => void;
  onSelectCreneau: (creneau: Creneau) => void;
}

const CreneauxDisponibles: React.FC<CreneauxDisponiblesProps> = ({
  typeRdv,
  onBack,
  onSelectCreneau
}) => {
  const [creneaux, setCreneaux] = useState<Creneau[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [semaineActuelle, setSemaineActuelle] = useState(new Date());
  const [creneauSelectionne, setCreneauSelectionne] = useState<Creneau | null>(null);
  const [formulaire, setFormulaire] = useState<any>(null);

  useEffect(() => {
    // Charger le formulaire dynamique associé au créneau sélectionné
    async function fetchFormulaire() {
      if (creneauSelectionne && creneauSelectionne.formulaireId) {
  const res = await import('@/services/api.service');
  const apiService = res.apiService;
  const formulairesRes = await apiService.getFormulaires() as { data?: any[] };
  const formList = Array.isArray(formulairesRes.data) ? formulairesRes.data : (Array.isArray(formulairesRes) ? formulairesRes : []);
  const form = formList.find(f => f._id === creneauSelectionne.formulaireId);
  setFormulaire(form || null);
      } else {
        setFormulaire(null);
      }
    }
    fetchFormulaire();
  }, [creneauSelectionne]);

  useEffect(() => {
    chargerCreneaux();
  }, [semaineActuelle, typeRdv]);

  const chargerCreneaux = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Simulation de génération des créneaux
      setTimeout(() => {
        const creneauxGeneres = genererCreneauxSemaine(typeRdv, semaineActuelle);
        setCreneaux(creneauxGeneres);
        setLoading(false);
      }, 500);
      
    } catch (error) {
      //console.error('Erreur lors du chargement des créneaux:', error);
      setError('Impossible de charger les créneaux disponibles');
      setLoading(false);
    }
  };

  const genererCreneauxSemaine = (type: TypeRdv, dateReference: Date): Creneau[] => {
    const creneauxGeneres: Creneau[] = [];
    const debutSemaine = startOfWeek(dateReference, { weekStartsOn: 1 }); // Lundi

    for (let i = 0; i < 7; i++) {
      const jour = addDays(debutSemaine, i);
      const jourSemaine = jour.getDay();
      
      // Trouver la configuration pour ce jour
      const configJour = type.creneauxDisponibles.find(
        c => c.jourSemaine === jourSemaine && c.actif
      );

      if (configJour && isAfter(jour, new Date())) {
        // Générer les créneaux pour ce jour
        const heureDebut = parseInt(configJour.heureDebut.split(':')[0]);
        const minuteDebut = parseInt(configJour.heureDebut.split(':')[1]);
        const heureFin = parseInt(configJour.heureFin.split(':')[0]);
        const minuteFin = parseInt(configJour.heureFin.split(':')[1]);

        let heureCourante = new Date(jour);
        heureCourante.setHours(heureDebut, minuteDebut, 0, 0);
        
        const heureLimite = new Date(jour);
        heureLimite.setHours(heureFin, minuteFin, 0, 0);

        while (heureCourante.getTime() + (type.duree * 60 * 1000) <= heureLimite.getTime()) {
          // Vérifier que le créneau est dans le futur
          if (isAfter(heureCourante, new Date())) {
            // Simuler quelques créneaux occupés aléatoirement
            const estOccupe = Math.random() < 0.3; // 30% de chance d'être occupé
            
            creneauxGeneres.push({
              dateHeure: new Date(heureCourante),
              duree: type.duree,
              disponible: !estOccupe
            });
          }
          
          // Passer au créneau suivant
          heureCourante = new Date(heureCourante.getTime() + (configJour.intervalleMinutes * 60 * 1000));
        }
      }
    }

    return creneauxGeneres;
  };

  const getSemaineText = () => {
    const debut = startOfWeek(semaineActuelle, { weekStartsOn: 1 });
    const fin = addDays(debut, 6);
    
    return `${format(debut, 'd', { locale: fr })} - ${format(fin, 'd MMMM yyyy', { locale: fr })}`;
  };

  const getCreneauxParJour = () => {
    const debut = startOfWeek(semaineActuelle, { weekStartsOn: 1 });
    const creneauxParJour: { [key: string]: Creneau[] } = {};

    for (let i = 0; i < 7; i++) {
      const jour = addDays(debut, i);
      const cle = format(jour, 'yyyy-MM-dd');
      creneauxParJour[cle] = creneaux.filter(c => 
        isSameDay(c.dateHeure, jour)
      ).sort((a, b) => a.dateHeure.getTime() - b.dateHeure.getTime());
    }

    return creneauxParJour;
  };

  const handleSelectCreneau = (creneau: Creneau) => {
    if (!creneau.disponible) return;
    
    setCreneauSelectionne(creneau);
    onSelectCreneau(creneau);
  };

  const semainePrecdente = () => {
    setSemaineActuelle(addDays(semaineActuelle, -7));
  };

  const semaineSuivante = () => {
    setSemaineActuelle(addDays(semaineActuelle, 7));
  };

  const creneauxParJour = getCreneauxParJour();
  const debut = startOfWeek(semaineActuelle, { weekStartsOn: 1 });

  return (
    <div className="space-y-6">
      {/* Formulaire dynamique à remplir si un créneau est sélectionné et associé à un formulaire */}
      {formulaire && (
        <div className="my-4 p-4 border rounded bg-gray-50">
          <h3 className="font-bold mb-2">Formulaire à remplir</h3>
          {/* Remplace ceci par ton composant de rendu de formulaire dynamique */}
          <pre>{JSON.stringify(formulaire, null, 2)}</pre>
        </div>
      )}
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={onBack}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux types de RDV
        </Button>
        
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900">{typeRdv.nom}</h2>
          <p className="text-sm text-gray-600">Durée: {typeRdv.duree} minutes</p>
        </div>
        
        <div></div>
      </div>

      {/* Navigation semaine */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={semainePrecdente}
              disabled={loading}
            >
              <ChevronLeft className="w-4 h-4" />
              Semaine précédente
            </Button>
            
            <div className="text-center">
              <CardTitle className="text-lg">Semaine du {getSemaineText()}</CardTitle>
              <CardDescription>Sélectionnez un créneau disponible</CardDescription>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={semaineSuivante}
              disabled={loading}
            >
              Semaine suivante
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Grille des créneaux */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, j) => (
                    <div key={j} className="h-8 bg-gray-200 rounded"></div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6 text-center">
            <p className="text-red-600">{error}</p>
            <Button 
              variant="outline" 
              onClick={chargerCreneaux}
              className="mt-4"
            >
              Réessayer
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {Array.from({ length: 7 }).map((_, i) => {
            const jour = addDays(debut, i);
            const cle = format(jour, 'yyyy-MM-dd');
            const creneauxJour = creneauxParJour[cle] || [];
            const estAujourdhui = isSameDay(jour, new Date());
            const estPasse = isBefore(jour, new Date()) && !estAujourdhui;

            return (
              <Card key={i} className={`${estPasse ? 'opacity-50' : ''}`}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-center">
                    <div className={`${estAujourdhui ? 'text-blue-600 font-bold' : ''}`}>
                      {format(jour, 'EEEE', { locale: fr })}
                    </div>
                    <div className="text-lg font-bold">
                      {format(jour, 'd', { locale: fr })}
                    </div>
                    <div className="text-xs text-gray-500">
                      {format(jour, 'MMM', { locale: fr })}
                    </div>
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    {creneauxJour.length === 0 ? (
                      <div className="text-center text-gray-400 text-sm py-4">
                        Pas de créneaux
                      </div>
                    ) : (
                      creneauxJour.map((creneau, index) => (
                        <Button
                          key={index}
                          variant={creneau.disponible ? 'outline' : 'ghost'}
                          size="sm"
                          className={`w-full text-xs ${
                            creneau.disponible 
                              ? 'hover:bg-blue-50 hover:border-blue-300' 
                              : 'opacity-50 cursor-not-allowed'
                          } ${
                            creneauSelectionne?.dateHeure.getTime() === creneau.dateHeure.getTime()
                              ? 'bg-blue-100 border-blue-500'
                              : ''
                          }`}
                          onClick={() => handleSelectCreneau(creneau)}
                          disabled={!creneau.disponible || estPasse}
                        >
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {format(creneau.dateHeure, 'HH:mm')}
                          </div>
                        </Button>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Légende */}
      <Card className="bg-gray-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 border-2 border-blue-300 bg-white rounded"></div>
              <span>Disponible</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gray-300 rounded"></div>
              <span>Occupé</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 border-2 border-blue-500 bg-blue-100 rounded"></div>
              <span>Sélectionné</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreneauxDisponibles;
