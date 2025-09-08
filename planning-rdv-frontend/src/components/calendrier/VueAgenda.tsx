import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Users, Clock } from 'lucide-react';
import { format, addDays, startOfWeek, addWeeks, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';

interface RendezVous {
  id: string;
  title: string;
  client: string;
  telephone?: string;
  email?: string;
  debut: Date;
  fin: Date;
  statut: 'CONFIRME' | 'EN_ATTENTE' | 'ANNULE' | 'TERMINE';
  typeRdv: string;
  notes?: string;
}

interface VueAgendaProps {
  rendezVous?: RendezVous[];
  onRendezVousClick?: (rdv: RendezVous) => void;
  onNouveauRendezVous?: (date: Date, heure: string) => void;
  onDateChange?: (date: Date) => void;
  editable?: boolean;
  vue?: 'semaine' | 'jour';
}

const VueAgenda: React.FC<VueAgendaProps> = ({
  rendezVous = [],
  onRendezVousClick,
  onNouveauRendezVous,
  onDateChange,
  editable = true,
  vue = 'semaine'
}) => {
  const [dateActuelle, setDateActuelle] = useState(new Date());
  const [vueMode, setVueMode] = useState<'semaine' | 'jour'>(vue);

  // Horaires de travail (8h00 à 18h00)
  const heuresDebut = 8;
  const heuresFin = 18;
  const intervalleMinutes = 30;

  // Génération des créneaux horaires
  const genererCreneauxHoraires = () => {
    const creneaux = [];
    for (let heure = heuresDebut; heure <= heuresFin; heure++) {
      for (let minutes = 0; minutes < 60; minutes += intervalleMinutes) {
        if (heure === heuresFin && minutes > 0) break; // Arrêter à 18h00
        
        const heureStr = `${heure.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        creneaux.push(heureStr);
      }
    }
    return creneaux;
  };

  const creneauxHoraires = genererCreneauxHoraires();

  // Obtenir les jours de la semaine
  const obtenirJoursSemaine = (date: Date) => {
    const debutSemaine = startOfWeek(date, { weekStartsOn: 1 }); // Lundi = 1
    const jours = [];
    for (let i = 0; i < 7; i++) {
      jours.push(addDays(debutSemaine, i));
    }
    return jours;
  };

  const joursSemaine = vueMode === 'semaine' ? obtenirJoursSemaine(dateActuelle) : [dateActuelle];

  // Navigation
  const naviguer = (direction: 'prev' | 'next') => {
    const nouvelleDate = vueMode === 'semaine' 
      ? addWeeks(dateActuelle, direction === 'next' ? 1 : -1)
      : addDays(dateActuelle, direction === 'next' ? 1 : -1);
    
    setDateActuelle(nouvelleDate);
    onDateChange?.(nouvelleDate);
  };

  // Obtenir les RDV pour un jour et une heure donnés
  const obtenirRendezVousPourCreneau = (jour: Date, heure: string) => {
    const [heureNum, minuteNum] = heure.split(':').map(Number);
    const creneauDebut = new Date(jour);
    creneauDebut.setHours(heureNum, minuteNum, 0, 0);
    
    const creneauFin = new Date(creneauDebut);
    creneauFin.setMinutes(creneauFin.getMinutes() + intervalleMinutes);

    return rendezVous.filter(rdv => {
      const rdvDebut = new Date(rdv.debut);
      const rdvFin = new Date(rdv.fin);
      
      return isSameDay(rdvDebut, jour) && (
        (rdvDebut >= creneauDebut && rdvDebut < creneauFin) ||
        (rdvFin > creneauDebut && rdvFin <= creneauFin) ||
        (rdvDebut <= creneauDebut && rdvFin >= creneauFin)
      );
    });
  };

  // Calculer la durée d'un RDV en créneaux
  const calculerDureeEnCreneaux = (rdv: RendezVous) => {
    const debut = new Date(rdv.debut);
    const fin = new Date(rdv.fin);
    const dureeMinutes = (fin.getTime() - debut.getTime()) / (1000 * 60);
    return Math.ceil(dureeMinutes / intervalleMinutes);
  };

  // Style pour les rendez-vous selon leur statut
  const getStyleRendezVous = (statut: string) => {
    const baseStyle = "absolute left-0 right-0 p-1 text-xs rounded border-l-4 cursor-pointer transition-colors";
    
    switch (statut) {
      case 'CONFIRME':
        return `${baseStyle} bg-green-50 border-green-500 text-green-800 hover:bg-green-100`;
      case 'EN_ATTENTE':
        return `${baseStyle} bg-yellow-50 border-yellow-500 text-yellow-800 hover:bg-yellow-100`;
      case 'ANNULE':
        return `${baseStyle} bg-red-50 border-red-500 text-red-800 hover:bg-red-100`;
      case 'TERMINE':
        return `${baseStyle} bg-gray-50 border-gray-500 text-gray-800 hover:bg-gray-100`;
      default:
        return `${baseStyle} bg-blue-50 border-blue-500 text-blue-800 hover:bg-blue-100`;
    }
  };

  // Gérer le clic sur un créneau vide
  const handleCreneauClick = (jour: Date, heure: string) => {
    if (editable && onNouveauRendezVous) {
      onNouveauRendezVous(jour, heure);
    }
  };

  // Statistiques pour l'en-tête
  const statistiques = {
    total: rendezVous.filter(rdv => 
      joursSemaine.some(jour => isSameDay(new Date(rdv.debut), jour))
    ).length,
    confirmes: rendezVous.filter(rdv => 
      rdv.statut === 'CONFIRME' && 
      joursSemaine.some(jour => isSameDay(new Date(rdv.debut), jour))
    ).length,
    enAttente: rendezVous.filter(rdv => 
      rdv.statut === 'EN_ATTENTE' && 
      joursSemaine.some(jour => isSameDay(new Date(rdv.debut), jour))
    ).length
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
      {/* En-tête */}
      <div className="p-3 sm:p-4 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 sm:mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
              Planning
            </h3>
            
            <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm overflow-x-auto pb-1 sm:pb-0">
              <div className="flex items-center gap-1 whitespace-nowrap">
                <Users className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
                <span className="font-medium">{statistiques.total}</span>
                <span className="text-gray-500">RDV</span>
              </div>
              <div className="flex items-center gap-1 whitespace-nowrap">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>{statistiques.confirmes} confirmés</span>
              </div>
              <div className="flex items-center gap-1 whitespace-nowrap">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span>{statistiques.enAttente} en attente</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            {editable && (
              <button
                onClick={() => handleCreneauClick(new Date(), '09:00')}
                className="inline-flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="sm:inline hidden">Nouveau</span> RDV
              </button>
            )}
            
            <div className="flex rounded-md border border-gray-300 overflow-hidden">
              <button
                onClick={() => setVueMode('jour')}
                className={`px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-medium ${
                  vueMode === 'jour'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Jour
              </button>
              <button
                onClick={() => setVueMode('semaine')}
                className={`px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-medium ${
                  vueMode === 'semaine'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Semaine
              </button>
            </div>
          </div>
        </div>

        {/* Navigation de date */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => naviguer('prev')}
            className="p-1 sm:p-2 text-gray-500 hover:text-gray-700"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <h4 className="text-sm sm:text-base md:text-xl font-semibold text-gray-900 truncate">
            {vueMode === 'semaine' 
              ? `Semaine du ${format(joursSemaine[0], 'd MMM', { locale: fr })} au ${format(joursSemaine[6], 'd MMM yyyy', { locale: fr })}`
              : format(dateActuelle, 'EEEE d MMMM yyyy', { locale: fr })
            }
          </h4>

          <button
            onClick={() => naviguer('next')}
            className="p-1 sm:p-2 text-gray-500 hover:text-gray-700"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Grille agenda */}
      <div className="flex-1 overflow-auto">
        <div className="min-w-[800px] sm:min-w-full">
          {/* En-têtes des jours */}
          <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
            <div className="grid grid-cols-8">
              <div className="p-1 sm:p-2 md:p-3 text-center font-medium text-gray-500 border-r border-gray-200 text-xs sm:text-sm">
                Heure
              </div>
              {joursSemaine.map((jour, index) => (
                <div key={index} className="p-1 sm:p-2 md:p-3 text-center border-r border-gray-200">
                  <div className="font-medium text-gray-900 text-xs sm:text-sm">
                    {format(jour, 'EEE', { locale: fr })}
                  </div>
                  <div className="text-xs text-gray-500">
                    {format(jour, 'd MMM', { locale: fr })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Grille horaire */}
          <div className="relative">
            {creneauxHoraires.map((heure) => (
              <div key={heure} className="grid grid-cols-8 border-b border-gray-100">
                {/* Colonne heure */}
                <div className="p-1 sm:p-2 text-xs text-gray-500 border-r border-gray-200 bg-gray-50">
                  <div className="text-center">{heure}</div>
                </div>

                {/* Colonnes jours */}
                {joursSemaine.map((jour, indexJour) => {
                  const rdvsCreneau = obtenirRendezVousPourCreneau(jour, heure);
                  const estAujourdhui = isSameDay(jour, new Date());
                  
                  return (
                    <div 
                      key={`${indexJour}-${heure}`}
                      className={`relative h-10 sm:h-12 border-r border-gray-200 cursor-pointer transition-colors hover:bg-gray-50 ${
                        estAujourdhui ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => handleCreneauClick(jour, heure)}
                    >
                      {rdvsCreneau.map((rdv, indexRdv) => (
                        <div
                          key={rdv.id}
                          className={getStyleRendezVous(rdv.statut)}
                          style={{
                            height: `${calculerDureeEnCreneaux(rdv) * (window.innerWidth < 640 ? 40 : 48)}px`,
                            zIndex: 5 + indexRdv
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onRendezVousClick?.(rdv);
                          }}
                        >
                          <div className="font-medium truncate text-xs sm:text-sm">{rdv.client}</div>
                          <div className="text-xs opacity-75 truncate hidden xs:block">{rdv.typeRdv}</div>
                          {rdv.telephone && (
                            <div className="text-xs opacity-75 truncate hidden sm:block">{rdv.telephone}</div>
                          )}
                        </div>
                      ))}
                      
                      {/* Indicateur heure actuelle */}
                      {estAujourdhui && (
                        (() => {
                          const maintenant = new Date();
                          const [heureActuelle, minuteActuelle] = [maintenant.getHours(), maintenant.getMinutes()];
                          const [heureCreneau, minuteCreneau] = heure.split(':').map(Number);
                          
                          if (heureActuelle === heureCreneau && minuteActuelle >= minuteCreneau && minuteActuelle < minuteCreneau + intervalleMinutes) {
                            const position = ((minuteActuelle - minuteCreneau) / intervalleMinutes) * 100;
                            return (
                              <div 
                                className="absolute left-0 right-0 h-0.5 bg-red-500 z-20"
                                style={{ top: `${position}%` }}
                              >
                                <div className="absolute -left-1 -top-1 w-2 h-2 bg-red-500 rounded-full"></div>
                              </div>
                            );
                          }
                          return null;
                        })()
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Légende */}
      <div className="p-2 sm:p-3 border-t border-gray-200 bg-gray-50">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 md:gap-6 text-xs">
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded border-l-2 sm:border-l-4 border-green-600"></div>
            <span>Confirmé</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="w-2 h-2 sm:w-3 sm:h-3 bg-yellow-500 rounded border-l-2 sm:border-l-4 border-yellow-600"></div>
            <span>En attente</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="w-2 h-2 sm:w-3 sm:h-3 bg-red-500 rounded border-l-2 sm:border-l-4 border-red-600"></div>
            <span>Annulé</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="w-2 h-2 sm:w-3 sm:h-3 bg-gray-500 rounded border-l-2 sm:border-l-4 border-gray-600"></div>
            <span>Terminé</span>
          </div>
          
          {editable && (
            <div className="flex items-center gap-1 sm:gap-2 mt-1 sm:mt-0 sm:ml-2 md:ml-4 sm:pl-2 md:pl-4 sm:border-l sm:border-gray-300 w-full sm:w-auto justify-center">
              <Clock className="w-2 h-2 sm:w-3 sm:h-3 text-gray-500" />
              <span className="text-gray-600 text-xs">Cliquez sur un créneau pour ajouter</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VueAgenda;
