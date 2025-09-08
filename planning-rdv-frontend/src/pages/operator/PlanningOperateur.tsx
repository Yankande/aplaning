import React, { useState, useEffect } from 'react';
import { Calendar, Users, Clock, TrendingUp, AlertCircle, Settings } from 'lucide-react';
import CalendrierInteractif from '../../components/calendrier/CalendrierInteractif';
import VueAgenda from '../../components/calendrier/VueAgenda';
import ModalCreerCreneaux from '../../components/rdv/ModalCreerCreneaux';
import ModalNouveauRdv from '../../components/rdv/ModalNouveauRdv';
import apiService from '@/services/api.service';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface RendezVousData {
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

const PlanningOperateur: React.FC = () => {
  const { toast } = useToast();
  const [vueActuelle, setVueActuelle] = useState<'calendrier' | 'agenda'>('agenda');
  const [rdvSelectionne, setRdvSelectionne] = useState<RendezVousData | null>(null);
  const [showModalRdv, setShowModalRdv] = useState(false);
  const [showModalNouveauRdv, setShowModalNouveauRdv] = useState(false);
  const [dateSelectionnee, setDateSelectionnee] = useState<Date | undefined>();
  const [loading, setLoading] = useState(false);
  
  // État pour la liste des rendez-vous pris par les clients
  const [rendezVous, setRendezVous] = useState<RendezVousData[]>([]);
  const [creneauxDisponibles, setCreneauxDisponibles] = useState<any[]>([]);
  const [typesRdv, setTypesRdv] = useState<any[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<string>('');

  // Conversion pour le composant calendrier
  const evenementsCalendrier = rendezVous.map(rdv => ({
    id: rdv.id,
    title: `${rdv.client} - ${rdv.typeRdv}`,
    start: rdv.debut,
    end: rdv.fin,
    resource: {
      type: 'rdv' as const,
      client: rdv.client,
      telephone: rdv.telephone,
      statut: rdv.statut,
      couleur: rdv.statut === 'CONFIRME' ? '#22c55e' : 
               rdv.statut === 'EN_ATTENTE' ? '#f59e0b' : '#ef4444'
    }
  }));

  // Chargement des données réelles
  useEffect(() => {
    fetchRendezVous();
    fetchTypesRdv();
  }, []);

  // Charger les types de RDV
  const fetchTypesRdv = async () => {
    try {
      setLoading(true);
      const response = await apiService.getOperatorTypesRdv();
      if ((response as any).success) {
        setTypesRdv((response as any).data.filter((type: any) => type.actif));
      }
    } catch (error) {
      console.error('Erreur chargement types RDV:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les types de rendez-vous",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Charger les créneaux disponibles pour un type de RDV sélectionné
  const fetchCreneauxDisponibles = async (typeId: string) => {
    if (!typeId) return;
    
    try {
      setLoading(true);
      // Construire les paramètres pour filtrer les créneaux disponibles
      const aujourdhui = new Date();
      const dans30Jours = new Date(aujourdhui);
      dans30Jours.setDate(dans30Jours.getDate() + 30);
      
      const params = {
        dateFrom: format(aujourdhui, 'yyyy-MM-dd'),
        dateTo: format(dans30Jours, 'yyyy-MM-dd'),
        statut: 'DISPONIBLE'
      };
      
      const response = await apiService.getCreneauxDisponiblesClient(typeId, params);
      if ((response as any).success) {
        setCreneauxDisponibles((response as any).data || []);
      }
    } catch (error) {
      console.error('Erreur chargement créneaux:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les créneaux disponibles",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRendezVous = async () => {
    try {
      setLoading(true);
      const response = await apiService.getRendezVous();
      if ((response as any).success) {
        const rdvData = (response as any).data || [];
        
        // Convertir les données de l'API au format attendu par le composant
        const formattedRdvs: RendezVousData[] = rdvData.map((rdv: any) => {
          const dateDebut = new Date(rdv.dateHeure);
          const dateFin = new Date(dateDebut);
          dateFin.setMinutes(dateFin.getMinutes() + (rdv.duree || 30));
          
          return {
            id: rdv._id || String(Math.random()),
            title: rdv.typeRendezVous?.nom || 'Rendez-vous',
            client: rdv.informationsClient ? 
              `${rdv.informationsClient.prenom || ''} ${rdv.informationsClient.nom || ''}`.trim() : 
              'Client',
            telephone: rdv.informationsClient?.telephone,
            email: rdv.informationsClient?.email,
            debut: dateDebut,
            fin: dateFin,
            statut: rdv.statut || 'CONFIRME',
            typeRdv: rdv.typeRendezVous?.nom || 'Type inconnu',
            notes: rdv.notes
          };
        });
        
        setRendezVous(formattedRdvs);
      }
    } catch (error) {
      console.error('Erreur chargement RDV:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les rendez-vous",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Statistiques du jour
  const statistiques = {
    rdvAujourdhui: rendezVous.filter(rdv => {
      const aujourd = new Date();
      return rdv.debut.toDateString() === aujourd.toDateString();
    }).length,
    rdvConfirmes: rendezVous.filter(rdv => rdv.statut === 'CONFIRME').length,
    rdvEnAttente: rendezVous.filter(rdv => rdv.statut === 'EN_ATTENTE').length,
    tauxOccupation: rendezVous.length > 0 ? 
      Math.round((rendezVous.filter(rdv => rdv.statut === 'CONFIRME').length / rendezVous.length) * 100) : 
      0
  };

  // Gestion des événements
  const handleSelectionCreneau = (slot: { start: Date; end: Date }) => {
    console.log('Nouveau créneau sélectionné:', slot);
    setDateSelectionnee(slot.start);
    setShowModalRdv(true);
  };

  const handleSelectionRdv = (rdv: any) => {
    // Trouver le RDV complet dans nos données
    const rdvComplet = rendezVous.find(r => r.id === (rdv.id || rdv._id));
    if (rdvComplet) {
      setRdvSelectionne(rdvComplet);
    } else {
      // Si on ne trouve pas le RDV dans les données locales, on utilise les données passées
      // et on les adapte au format attendu
      const dateDebut = rdv.start || rdv.debut || new Date(rdv.dateHeure);
      const dateFin = rdv.end || rdv.fin || new Date(dateDebut);
      if (rdv.duree) {
        dateFin.setMinutes(dateFin.getMinutes() + rdv.duree);
      }
      
      const rdvAdapte: RendezVousData = {
        id: rdv.id || rdv._id || String(Math.random()),
        title: rdv.title || rdv.typeRdv || 'Rendez-vous',
        client: rdv.client || 'Client',
        telephone: rdv.telephone,
        email: rdv.email,
        debut: dateDebut,
        fin: dateFin,
        statut: rdv.statut || 'CONFIRME',
        typeRdv: rdv.typeRdv || rdv.title || 'Type inconnu',
        notes: rdv.notes
      };
      
      setRdvSelectionne(rdvAdapte);
    }
  };

  const handleNouveauRdv = (date?: Date) => {
    setDateSelectionnee(date);
    setShowModalNouveauRdv(true);
  };
  
  // Gestion de la sélection d'un type de RDV
  const handleTypeRdvChange = (typeId: string) => {
    setSelectedTypeId(typeId);
    fetchCreneauxDisponibles(typeId);
  };

  const handleCreneauxCrees = (nouveauxCreneaux: any[]) => {
    // Rafraîchir la liste complète des RDV depuis l'API
    fetchRendezVous();
    toast({
      title: "Succès",
      description: `${nouveauxCreneaux.length} créneau(x) ont été créés avec succès`
    });
  };

  const handleConfirmerRdv = async (rdvId: string) => {
    try {
      setLoading(true);
      const response = await apiService.updateRendezVousStatus(rdvId, 'CONFIRME');
      
      if ((response as any).success) {
        toast({
          title: "Succès",
          description: "Le rendez-vous a été confirmé"
        });
        // Rafraîchir la liste
        fetchRendezVous();
      }
    } catch (error) {
      console.error('Erreur confirmation RDV:', error);
      toast({
        title: "Erreur",
        description: "Impossible de confirmer le rendez-vous",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnnulerRdv = async (rdvId: string) => {
    try {
      setLoading(true);
      const response = await apiService.updateRendezVousStatus(rdvId, 'ANNULE');
      
      if ((response as any).success) {
        toast({
          title: "Succès",
          description: "Le rendez-vous a été annulé"
        });
        // Rafraîchir la liste
        fetchRendezVous();
      }
    } catch (error) {
      console.error('Erreur annulation RDV:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'annuler le rendez-vous",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRdv = (_nouveauRdv: any) => {
    // Rafraîchir la liste complète des RDV depuis l'API
    fetchRendezVous();
    // Si un type est sélectionné, rafraîchir aussi les créneaux disponibles
    if (selectedTypeId) {
      fetchCreneauxDisponibles(selectedTypeId);
    }
    toast({
      title: "Succès",
      description: "Le rendez-vous a été créé avec succès pour le client"
    });
  };

  return (
    <div className="p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6 relative">
      {/* Overlay de chargement */}
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-60 z-50 flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>
            <p className="mt-3 text-blue-600 font-medium">Chargement en cours...</p>
          </div>
        </div>
      )}
      
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Planning</h1>
          <p className="text-gray-600">Gérez vos rendez-vous et votre emploi du temps</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* <button 
            onClick={() => setShowModalRdv(true)}
            className="bg-blue-600 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg hover:bg-blue-700 flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
          >
            <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden xs:inline">Créer</span> Créneaux
          </button> */}
          
          <button 
            onClick={() => setShowModalNouveauRdv(true)}
            className="bg-green-600 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg hover:bg-green-700 flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
          >
            <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
            Nouveau RDV
          </button>
          
          <button className="border border-gray-300 text-gray-700 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg hover:bg-gray-50 flex items-center gap-1 sm:gap-2 text-sm sm:text-base">
            <Settings className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden xs:inline">Paramètres</span>
          </button>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Aujourd'hui</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{statistiques.rdvAujourdhui}</p>
            </div>
            <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Confirmés</p>
              <p className="text-xl sm:text-2xl font-bold text-green-600">{statistiques.rdvConfirmes}</p>
            </div>
            <Users className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">En attente</p>
              <p className="text-xl sm:text-2xl font-bold text-yellow-600">{statistiques.rdvEnAttente}</p>
            </div>
            <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-600" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Taux d'occupation</p>
              <p className="text-xl sm:text-2xl font-bold text-purple-600">{statistiques.tauxOccupation}%</p>
            </div>
            <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Sélecteur de vue */}
      <div className="flex items-center justify-center sm:justify-start gap-2">
        <div className="border border-gray-300 rounded-lg overflow-hidden">
          <button
            onClick={() => setVueActuelle('agenda')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium ${
              vueActuelle === 'agenda'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Vue Agenda
          </button>
          <button
            onClick={() => setVueActuelle('calendrier')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium ${
              vueActuelle === 'calendrier'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Vue Calendrier
          </button>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Planning principal */}
        <div className="lg:col-span-3">
          {vueActuelle === 'agenda' ? (
            <div className="overflow-x-auto">
              <VueAgenda
                rendezVous={rendezVous}
                onRendezVousClick={handleSelectionRdv}
                onNouveauRendezVous={handleNouveauRdv}
                vue="semaine"
                editable={true}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <CalendrierInteractif
                events={evenementsCalendrier}
                onSelectSlot={handleSelectionCreneau}
                onSelectEvent={handleSelectionRdv}
                vue="week"
                editable={true}
              />
            </div>
          )}
        </div>

        {/* Panneau latéral */}
        <div className="space-y-4 md:space-y-6 mt-6 lg:mt-0">
          {/* RDV du jour - sur mobile en affichage horizontal scrollable */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
              Aujourd'hui
            </h3>
            
            <div className="lg:space-y-3 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-x-visible pb-2">
              {rendezVous
                .filter(rdv => rdv.debut.toDateString() === new Date().toDateString())
                .map(rdv => (
                  <div 
                    key={rdv.id}
                    className="p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 min-w-[240px] lg:min-w-0 flex-shrink-0 lg:flex-shrink"
                    onClick={() => setRdvSelectionne(rdv)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm truncate max-w-[150px]">{rdv.client}</span>
                      <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                        rdv.statut === 'CONFIRME' ? 'bg-green-100 text-green-800' :
                        rdv.statut === 'EN_ATTENTE' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {rdv.statut === 'CONFIRME' ? 'Confirmé' :
                         rdv.statut === 'EN_ATTENTE' ? 'En attente' : 'Annulé'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 truncate">
                      {rdv.debut.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - {rdv.typeRdv}
                    </div>
                  </div>
                ))
              }
              
              {rendezVous.filter(rdv => rdv.debut.toDateString() === new Date().toDateString()).length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4 w-full">
                  Aucun rendez-vous aujourd'hui
                </p>
              )}
            </div>
          </div>

          {/* Alertes et notifications - version mobile en horizontal scrollable */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600" />
              Alertes
            </h3>
            
            <div className="lg:space-y-3 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-x-visible pb-2">
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg min-w-[240px] lg:min-w-0 flex-shrink-0 lg:flex-shrink">
                <div className="text-sm font-medium text-yellow-800">RDV en attente</div>
                <div className="text-xs text-yellow-700">
                  {statistiques.rdvEnAttente} rendez-vous en attente de confirmation
                </div>
              </div>
              
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg min-w-[240px] lg:min-w-0 flex-shrink-0 lg:flex-shrink">
                <div className="text-sm font-medium text-blue-800">Rappel</div>
                <div className="text-xs text-blue-700">
                  Pensez à confirmer les RDV de demain
                </div>
              </div>
            </div>
          </div>

          {/* Actions rapides - sur mobile en grille 2x2 */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-3 sm:mb-4">Actions rapides</h3>
            
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              <button className="text-left p-2 text-sm text-gray-700 hover:bg-gray-50 rounded truncate">
                📅 Voir semaine prochaine
              </button>
              <button className="text-left p-2 text-sm text-gray-700 hover:bg-gray-50 rounded truncate">
                📊 Rapport d'activité
              </button>
              <button className="text-left p-2 text-sm text-gray-700 hover:bg-gray-50 rounded truncate">
                ⚙️ Config. créneaux
              </button>
              <button className="text-left p-2 text-sm text-gray-700 hover:bg-gray-50 rounded truncate">
                💬 Envoyer rappel
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal détail RDV */}
      {rdvSelectionne && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Détails du rendez-vous
            </h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-600">Client</label>
                <p className="text-gray-900">{rdvSelectionne.client}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">Type</label>
                <p className="text-gray-900">{rdvSelectionne.typeRdv}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">Date et heure</label>
                <p className="text-gray-900">
                  {rdvSelectionne.debut.toLocaleDateString('fr-FR')} à{' '}
                  {rdvSelectionne.debut.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              
              {rdvSelectionne.telephone && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Téléphone</label>
                  <p className="text-gray-900">{rdvSelectionne.telephone}</p>
                </div>
              )}
              
              {rdvSelectionne.notes && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Notes</label>
                  <p className="text-gray-900">{rdvSelectionne.notes}</p>
                </div>
              )}
            </div>

                    <div className="flex justify-end gap-3 mt-6">
                      <button
                        onClick={() => setRdvSelectionne(null)}
                        className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
                      >
                        Fermer
                      </button>
                      {rdvSelectionne.statut === 'EN_ATTENTE' && (
                        <button 
                          onClick={() => {
                            handleConfirmerRdv(rdvSelectionne.id);
                            setRdvSelectionne(null);
                          }}
                          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                        >
                          Confirmer
                        </button>
                      )}
                      <button 
                        onClick={() => {
                          handleAnnulerRdv(rdvSelectionne.id);
                          setRdvSelectionne(null);
                        }}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                      >
                        Annuler
                      </button>
                    </div>
          </div>
        </div>
      )}

      {/* Modal créer créneaux */}
      <ModalCreerCreneaux
        isOpen={showModalRdv}
        onClose={() => setShowModalRdv(false)}
        onSave={handleCreneauxCrees}
        dateSelectionnee={dateSelectionnee}
      />

      {/* Modal nouveau RDV */}
      <ModalNouveauRdv
        isOpen={showModalNouveauRdv}
        onClose={() => setShowModalNouveauRdv(false)}
        onSave={handleSaveRdv}
        dateSelectionnee={dateSelectionnee}
        typesRdv={typesRdv}
        creneauxDisponibles={creneauxDisponibles}
        onTypeRdvChange={handleTypeRdvChange}
      />
    </div>
  );
};

export default PlanningOperateur;
