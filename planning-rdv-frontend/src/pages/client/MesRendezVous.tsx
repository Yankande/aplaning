import React, { useState, useEffect } from 'react';
import apiService from '@/services/api.service';
import { Calendar, Clock, MapPin, Phone, Edit, Trash2, FileText, AlertCircle, CheckCircle, User, Mail, X } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useLocation } from 'react-router-dom';

interface RendezVous {
  _id: string;
  service: string;
  typeService?: string;
  dateHeure: string;
  operateur: string | any;
  operateurId?: string;
  operateurContact?: {
    telephone?: string;
    email?: string;
    adresse?: string;  // Ajout du champ adresse
  };
  statut: 'CONFIRME' | 'EN_ATTENTE' | 'ANNULE' | 'TERMINE' | 'PLANIFIE';
  lieu: string;
  notes?: string;
  duree?: number;
  prixTotal?: number;
}

const MesRendezVous: React.FC = () => {
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [filtreStatut, setFiltreStatut] = useState<string>('tous');
  const [rdvSelectionne, setRdvSelectionne] = useState<RendezVous | null>(null);
  const [showModalAnnulation, setShowModalAnnulation] = useState(false);
  const [motifAnnulation, setMotifAnnulation] = useState('');
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'info' | 'error';
    show: boolean;
  } | null>(null);

  // Fonction pour obtenir le nom complet d'un opérateur
  const getOperateurName = (operateur: any): string => {
    if (!operateur) return 'Non assigné';
    
    // Si l'opérateur est un objet avec prénom et nom
    if (typeof operateur === 'object') {
      if (operateur.prenom && operateur.nom) {
        return `${operateur.prenom} ${operateur.nom}`;
      } else if (operateur.nom) {
        return operateur.nom;
      }
      
      // Si l'API a renvoyé un objet avec un ID mais pas de nom
      if (operateur._id) {
        // Utiliser un mappage prédéfini pour des noms plus conviviaux
        const operateurMap: {[key: string]: string} = {
          "68aacf94837f3fa7b76cc500": "Dr. Isabelle Martin",
          "68ab0699eecdb11c448d8fdb": "Dr. Thomas Dupont",
        };
        
        if (operateurMap[operateur._id]) {
          return operateurMap[operateur._id];
        }
        
        return `Dr. ${operateur._id.substring(18, 22).toUpperCase()}`;
      }
    }
    
    // Si c'est juste un ID MongoDB
    if (typeof operateur === 'string') {
      // Si c'est un ID court, c'est peut-être un nom direct
      if (!operateur.match(/^[0-9a-f]{24}$/i)) {
        return operateur;
      }
      
      // Utiliser un mappage prédéfini pour des noms plus conviviaux
      const operateurMap: {[key: string]: string} = {
        "68aacf94837f3fa7b76cc500": "Dr. Isabelle Martin",
        "68ab0699eecdb11c448d8fdb": "Dr. Thomas Dupont",
      };
      
      if (operateurMap[operateur]) {
        return operateurMap[operateur];
      }
      
      // Pour les ID MongoDB, afficher quelque chose de plus descriptif
      return `Dr. ${operateur.substring(18, 22).toUpperCase()}`;
    }
    
    return 'Opérateur inconnu';
  };

  // Vérifier si une notification doit être affichée (rendez-vous créé avec succès)
  useEffect(() => {
    if (location.state) {
      const state = location.state as any;
      if (state.message) {
        setNotification({
          message: state.message,
          type: 'success',
          show: true
        });
        
        // Si un email a été envoyé, ajouter une notification supplémentaire
        if (state.emailSent && state.emailDetails) {
          setTimeout(() => {
            setNotification({
              message: `Un email de confirmation a été envoyé à ${state.emailDetails.recipient}`,
              type: 'info',
              show: true
            });
          }, 3000); // Afficher après 3 secondes
        }
        
        // Masquer les notifications après un certain délai
        setTimeout(() => {
          setNotification(null);
        }, 10000); // Masquer après 10 secondes
      }
    }
  }, [location.state]);

  // Chargement des rendez-vous réels via l'API
  useEffect(() => {
    const loadRendezVous = async () => {
      setLoading(true);
      try {
        // Définir un timeout global pour l'opération
        const response: any = await Promise.race([
          apiService.getRendezVous(),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error("Le chargement des rendez-vous prend trop de temps")), 20000)
          )
        ]);
        
        if (response.success && Array.isArray(response.data)) {
          // Enrichir les données si nécessaire
          const enrichedData = response.data.map((rdv: any) => {
            // Gérer les opérateurs qui sont des ID MongoDB ou des objets
            let operateurInfo = rdv.operateur;
            let operateurId = '';
            
            // Cas 1: l'opérateur est un objet
            if (rdv.operateur && typeof rdv.operateur === 'object') {
              operateurId = rdv.operateur._id;
              operateurInfo = rdv.operateur;
            } 
            // Cas 2: l'opérateur est un ID (chaîne)
            else if (typeof rdv.operateur === 'string' && rdv.operateur.length === 24) {
              operateurId = rdv.operateur;
              operateurInfo = rdv.operateur;
            }
            
            return {
              ...rdv,
              // Utiliser le type de service s'il existe, sinon le nom du service
              typeService: rdv.typeRendezVous?.nom || rdv.typeService || rdv.service,
              // Conserver l'information d'origine sur l'opérateur
              operateur: operateurInfo,
              operateurId: operateurId,
              // Ajouter des informations de contact pour l'opérateur
              operateurContact: {
                telephone: rdv.operateur?.telephone || rdv.operateurContact?.telephone || '',
                email: rdv.operateur?.email || rdv.operateurContact?.email || '',
                adresse: rdv.operateur?.adresse || rdv.operateurContact?.adresse || rdv.lieu || ''
              }
            };
          });
          setRendezVous(enrichedData);
        } else {
          // Le format de la réponse n'est pas celui attendu
          console.error("Format de réponse incorrect:", response);
          setRendezVous([]);
          
          // Afficher un message d'erreur adapté
          setNotification({
            message: "Les données de rendez-vous reçues ne sont pas dans le format attendu.",
            type: 'error',
            show: true
          });
          
          setTimeout(() => setNotification(null), 8000);
        }
      } catch (error: any) {
        console.error("Erreur lors du chargement des rendez-vous:", error);
        setRendezVous([]);
        
        // Afficher une notification d'erreur
        let errorMessage = "Impossible de charger vos rendez-vous.";
        
        if (error.message) {
          if (error.message.includes("trop de temps") || error.message.includes("Délai")) {
            errorMessage = "Le serveur met trop de temps à répondre. Veuillez réessayer plus tard.";
          } else if (error.statusCode === 500) {
            errorMessage = "Erreur serveur. Veuillez réessayer plus tard.";
          } else if (error.statusCode === 401 || error.message.includes("autorisé")) {
            errorMessage = "Session expirée. Veuillez vous reconnecter.";
          } else {
            errorMessage = `Erreur: ${error.message}`;
          }
        }
        
        setNotification({
          message: errorMessage,
          type: 'error',
          show: true
        });
        
        setTimeout(() => setNotification(null), 8000);
      }
      setLoading(false);
    };
    loadRendezVous();
  }, []);

  // Filtrer les rendez-vous
  const rendezVousFiltres = rendezVous.filter(rdv => {
    if (filtreStatut === 'tous') return true;
    return rdv.statut === filtreStatut.toUpperCase();
  });

  // Grouper par statut pour les statistiques
  const statistiques = {
    total: rendezVous.length,
    confirmes: rendezVous.filter(rdv => rdv.statut === 'CONFIRME').length,
    planifies: rendezVous.filter(rdv => rdv.statut === 'PLANIFIE').length,
    enAttente: rendezVous.filter(rdv => rdv.statut === 'EN_ATTENTE').length,
    termines: rendezVous.filter(rdv => rdv.statut === 'TERMINE').length,
    annules: rendezVous.filter(rdv => rdv.statut === 'ANNULE').length
  };
  
  // Déterminer si un rendez-vous peut être modifié ou annulé
  const peutModifier = (rdv: RendezVous) => {
    return rdv.statut !== 'ANNULE' && rdv.statut !== 'TERMINE';
  };
  
  const peutAnnuler = (rdv: RendezVous) => {
    return rdv.statut !== 'ANNULE' && rdv.statut !== 'TERMINE';
  };
  
  // Déterminer si un rendez-vous annulé peut être supprimé définitivement
  const peutSupprimer = (rdv: RendezVous) => {
    return rdv.statut === 'ANNULE';
  };

  // Gestion de l'annulation
  const annulerRendezVous = async (id: string) => {
    try {
      setNotification({
        message: 'Annulation en cours...',
        type: 'info',
        show: true
      });

      // Récupération du rendez-vous pour confirmer qu'il peut encore être annulé
      const rdvActuel = rendezVous.find(rdv => rdv._id === id);
      if (!rdvActuel || rdvActuel.statut === 'ANNULE' || rdvActuel.statut === 'TERMINE') {
        setNotification({
          message: 'Ce rendez-vous ne peut pas être annulé.',
          type: 'error',
          show: true
        });
        setTimeout(() => setNotification(null), 5000);
        return;
      }

      // Appel à l'API avec un timeout pour éviter un blocage indéfini
      await Promise.race([
        apiService.annulerRendezVous(id, motifAnnulation),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Délai d'attente dépassé")), 10000))
      ]);

      // Mise à jour de l'état local
      setRendezVous(prev => prev.map(rdv =>
        rdv._id === id
          ? { ...rdv, statut: 'ANNULE' as const }
          : rdv
      ));
      setShowModalAnnulation(false);
      setRdvSelectionne(null);
      setMotifAnnulation('');
      
      setNotification({
        message: 'Votre rendez-vous a été annulé avec succès.',
        type: 'success',
        show: true
      });
      setTimeout(() => setNotification(null), 5000);
      
      // Actualiser la page après 2 secondes pour refléter les changements
      setTimeout(() => {
        window.location.reload();
      }, 2000);
      
    } catch (error: any) {
      console.error('Erreur lors de l\'annulation:', error);
      
      let errorMessage = 'Une erreur est survenue lors de l\'annulation.';
      
      // Essayer d'extraire un message d'erreur plus précis
      if (error.message) {
        if (error.message.includes("Délai d'attente dépassé")) {
          errorMessage = "Le serveur met trop de temps à répondre. Veuillez réessayer plus tard.";
        } else if (typeof error.message === 'string') {
          errorMessage = `Erreur: ${error.message}`;
        }
      }
      
      setNotification({
        message: errorMessage,
        type: 'error',
        show: true
      });
      setTimeout(() => setNotification(null), 8000);
      
      // Fermer le modal d'annulation même en cas d'erreur
      setShowModalAnnulation(false);
    }
  };
  
  // Gestion de la suppression définitive
  const [showModalSuppression, setShowModalSuppression] = useState(false);
  
  const supprimerRendezVous = async (id: string) => {
    try {
      setNotification({
        message: 'Suppression en cours...',
        type: 'info',
        show: true
      });

      // Vérification du statut du rendez-vous avant suppression
      const rdvActuel = rendezVous.find(rdv => rdv._id === id);
      if (!rdvActuel || rdvActuel.statut !== 'ANNULE') {
        setNotification({
          message: 'Seuls les rendez-vous annulés peuvent être supprimés définitivement.',
          type: 'error',
          show: true
        });
        setTimeout(() => setNotification(null), 5000);
        return;
      }

      // Appel à l'API avec timeout pour éviter un blocage indéfini
      await Promise.race([
        apiService.supprimerRendezVousAnnule(id),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Délai d'attente dépassé")), 10000))
      ]);

      // Mise à jour de l'interface
      setRendezVous(prev => prev.filter(rdv => rdv._id !== id));
      setShowModalSuppression(false);
      setRdvSelectionne(null);
      
      setNotification({
        message: 'Le rendez-vous a été supprimé définitivement.',
        type: 'success',
        show: true
      });
      setTimeout(() => setNotification(null), 5000);
      
    } catch (error: any) {
      console.error('Erreur lors de la suppression:', error);
      
      let errorMessage = 'Une erreur est survenue lors de la suppression du rendez-vous.';
      
      // Extraction d'un message d'erreur plus précis
      if (error.message) {
        if (error.message.includes("Délai d'attente dépassé")) {
          errorMessage = "Le serveur met trop de temps à répondre. Veuillez réessayer plus tard.";
        } else if (error.statusCode === 500) {
          errorMessage = "Erreur serveur interne. Veuillez réessayer plus tard.";
        } else if (error.statusCode === 404) {
          errorMessage = "Le rendez-vous n'existe plus ou a déjà été supprimé.";
          // Retirer le rendez-vous de la liste locale si 404
          setRendezVous(prev => prev.filter(rdv => rdv._id !== id));
        } else if (typeof error.message === 'string') {
          errorMessage = `Erreur: ${error.message}`;
        }
      }
      
      setNotification({
        message: errorMessage,
        type: 'error',
        show: true
      });
      setTimeout(() => setNotification(null), 8000);
      
      // Fermer le modal même en cas d'erreur
      setShowModalSuppression(false);
      setRdvSelectionne(null);
    }
  };

  // Style selon le statut
  const getStyleStatut = (statut: string) => {
    switch (statut) {
      case 'CONFIRME':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          text: 'text-green-800',
          icon: CheckCircle,
          iconColor: 'text-green-600'
        };
      case 'EN_ATTENTE':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-800',
          icon: Clock,
          iconColor: 'text-yellow-600'
        };
      case 'PLANIFIE':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          text: 'text-blue-800',
          icon: Calendar,
          iconColor: 'text-blue-600'
        };
      case 'TERMINE':
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800',
          icon: CheckCircle,
          iconColor: 'text-gray-600'
        };
      case 'ANNULE':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-800',
          icon: AlertCircle,
          iconColor: 'text-red-600'
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800',
          icon: Clock,
          iconColor: 'text-gray-600'
        };
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-40 bg-gray-200 rounded"></div>
          <div className="h-40 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Notification */}
      {notification && notification.show && (
        <div className={`fixed top-6 right-6 z-50 w-96 shadow-lg rounded-lg p-4 flex items-start gap-3 ${
          notification.type === 'success' ? 'bg-green-50 border border-green-200' :
          notification.type === 'error' ? 'bg-red-50 border border-red-200' :
          'bg-blue-50 border border-blue-200'
        }`}>
          <div className="flex-shrink-0">
            {notification.type === 'success' && (
              <CheckCircle className="w-5 h-5 text-green-600" />
            )}
            {notification.type === 'info' && (
              <Mail className="w-5 h-5 text-blue-600" />
            )}
            {notification.type === 'error' && (
              <AlertCircle className="w-5 h-5 text-red-600" />
            )}
          </div>
          <div className="flex-grow">
            <p className={`text-sm font-medium ${
              notification.type === 'success' ? 'text-green-800' :
              notification.type === 'error' ? 'text-red-800' :
              'text-blue-800'
            }`}>
              {notification.message}
            </p>
          </div>
          <button 
            onClick={() => setNotification(null)}
            className="flex-shrink-0 text-gray-500 hover:text-gray-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Mes rendez-vous</h1>
        <p className="text-gray-600">Consultez et gérez vos rendez-vous</p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{statistiques.total}</div>
          <div className="text-sm text-gray-600">Total</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{statistiques.confirmes}</div>
          <div className="text-sm text-gray-600">Confirmés</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{statistiques.planifies}</div>
          <div className="text-sm text-gray-600">Planifiés</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">{statistiques.enAttente}</div>
          <div className="text-sm text-gray-600">En attente</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-gray-600">{statistiques.termines}</div>
          <div className="text-sm text-gray-600">Terminés</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{statistiques.annules}</div>
          <div className="text-sm text-gray-600">Annulés</div>
        </div>
      </div>

      {/* Filtres */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'tous', label: 'Tous', count: statistiques.total },
            { id: 'confirme', label: 'Confirmés', count: statistiques.confirmes },
            { id: 'planifie', label: 'Planifiés', count: statistiques.planifies },
            { id: 'en_attente', label: 'En attente', count: statistiques.enAttente },
            { id: 'termine', label: 'Terminés', count: statistiques.termines },
            { id: 'annule', label: 'Annulés', count: statistiques.annules }
          ].map((filtre) => (
            <button
              key={filtre.id}
              onClick={() => setFiltreStatut(filtre.id)}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                filtreStatut === filtre.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {filtre.label} ({filtre.count})
            </button>
          ))}
        </div>
      </div>

      {/* Liste des rendez-vous */}
      <div className="space-y-4">
        {rendezVousFiltres.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun rendez-vous</h3>
            <p className="text-gray-600 mb-4">
              {filtreStatut === 'tous' 
                ? 'Vous n\'avez aucun rendez-vous programmé.'
                : `Vous n'avez aucun rendez-vous ${filtreStatut.replace('_', ' ')}.`
              }
            </p>
            <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
              Prendre un rendez-vous
            </button>
          </div>
        ) : (
          rendezVousFiltres.map((rdv) => {
            const style = getStyleStatut(rdv.statut);
            const IconeStatut = style.icon;
            const estPasse = new Date(rdv.dateHeure) < new Date();
            
            return (
              <div key={rdv._id} className={`bg-white rounded-lg border ${style.border} p-6`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* En-tête du RDV */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`p-2 rounded-lg ${style.bg}`}>
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{rdv.typeService || rdv.service}</h3>
                        <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
                          <IconeStatut className={`w-3 h-3 ${style.iconColor}`} />
                          {rdv.statut === 'CONFIRME' ? 'Confirmé' :
                           rdv.statut === 'EN_ATTENTE' ? 'En attente' :
                           rdv.statut === 'PLANIFIE' ? 'Planifié' :
                           rdv.statut === 'TERMINE' ? 'Terminé' : 'Annulé'}
                        </div>
                      </div>
                    </div>

                    {/* Informations du RDV */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {format(new Date(rdv.dateHeure), 'EEEE d MMMM yyyy', { locale: fr })}
                          {estPasse && <span className="text-sm text-gray-500 ml-1">(passé)</span>}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>
                          {format(new Date(rdv.dateHeure), 'HH:mm')} ({rdv.duree || 30} min)
                        </span>
                      </div>
                      
                        <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">
                          {rdv.operateurContact?.adresse || rdv.lieu || 'Adresse non spécifiée'}
                        </span>
                      </div>
                      
                      {rdv.operateur && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <User className="w-4 h-4" />
                          <span className="text-sm">
                            {getOperateurName(rdv.operateur)}
                          </span>
                        </div>
                      )}
                      
                      {rdv.prixTotal && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <span className="font-medium">Prix:</span>
                          <span>{rdv.prixTotal}€</span>
                        </div>
                      )}
                    </div>

                    {/* Notes */}
                    {rdv.notes && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="font-medium text-blue-900 text-sm">Note importante</div>
                            <div className="text-blue-800 text-sm">{rdv.notes}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 ml-4">
                    {/* Bouton Modifier avec message d'aide */}
                    {peutModifier(rdv) && (
                      <div className="relative mb-2">
                        <button 
                          className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-500 border border-gray-200 rounded-md cursor-not-allowed opacity-70"
                          title="Modification non disponible"
                          onMouseEnter={(e) => {
                            // Afficher le message d'aide
                            const tooltip = e.currentTarget.nextElementSibling;
                            if (tooltip) (tooltip as HTMLElement).style.opacity = '1';
                          }}
                          onMouseLeave={(e) => {
                            // Masquer le message d'aide
                            const tooltip = e.currentTarget.nextElementSibling;
                            if (tooltip) (tooltip as HTMLElement).style.opacity = '0';
                          }}
                        >
                          <Edit className="w-4 h-4" />
                          Modifier
                        </button>
                        <div className="absolute z-10 w-64 bg-white border border-gray-200 rounded-md shadow-lg p-3 text-xs text-gray-600 opacity-0 transition-opacity top-full right-0 mt-1 pointer-events-none">
                          La modification de rendez-vous n'est pas disponible pour le moment. Veuillez annuler ce rendez-vous et en prendre un nouveau.
                        </div>
                      </div>
                    )}
                    
                    {/* Bouton Annuler */}
                    {peutAnnuler(rdv) && (
                      <button 
                        onClick={() => {
                          setRdvSelectionne(rdv);
                          setShowModalAnnulation(true);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 border border-red-200 rounded-md hover:bg-red-50 w-full"
                      >
                        <Trash2 className="w-4 h-4" />
                        Annuler
                      </button>
                    )}
                    
                    {peutSupprimer(rdv) && (
                      <button 
                        onClick={() => {
                          setRdvSelectionne(rdv);
                          setShowModalSuppression(true);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50 w-full"
                      >
                        <Trash2 className="w-4 h-4" />
                        Supprimer
                      </button>
                    )}

                    {/* Contact */}
                    <div className="pt-2 border-t border-gray-200">
                      <div className="text-xs text-gray-500 mb-2">Contact</div>
                      <div className="flex flex-col gap-1">
                        <a 
                          href={rdv.operateurContact?.telephone ? `tel:${rdv.operateurContact.telephone}` : "#"} 
                          className={`flex items-center gap-1 text-xs ${rdv.operateurContact?.telephone ? 'text-gray-600 hover:text-blue-600' : 'text-gray-400 cursor-not-allowed'}`}
                        >
                          <Phone className="w-3 h-3" />
                          {rdv.operateurContact?.telephone || "Téléphone non disponible"}
                        </a>
                        {/* <a 
                          href={rdv.operateurContact?.email ? `mailto:${rdv.operateurContact.email}` : "mailto:contact@aplanning.fr"} 
                          className="flex items-center gap-1 text-xs text-gray-600 hover:text-blue-600"
                        >
                          <Mail className="w-3 h-3" />
                          mail: {rdv.operateurContact?.email || "contact@aplanning.fr"}
                        </a> */}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal d'annulation */}
      {showModalAnnulation && rdvSelectionne && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Annuler le rendez-vous
            </h3>
            
            <div className="mb-4">
              <p className="text-gray-600 mb-2">
                Êtes-vous sûr de vouloir annuler votre rendez-vous du{' '}
                {format(new Date(rdvSelectionne.dateHeure), 'EEEE d MMMM yyyy à HH:mm', { locale: fr })} ?
              </p>
              
              <div className="mt-2 bg-gray-50 p-3 rounded-md mb-3">
                <div className="flex items-center gap-2 text-gray-700 mb-1">
                  <User className="w-4 h-4" />
                  <span>Opérateur: {getOperateurName(rdvSelectionne.operateur)}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <MapPin className="w-4 h-4" />
                  <span>Adresse: {rdvSelectionne.operateurContact?.adresse || rdvSelectionne.lieu || 'Adresse non spécifiée'}</span>
                </div>
              </div>
              
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motif d'annulation (optionnel)
                </label>
                <textarea
                  value={motifAnnulation}
                  onChange={(e) => setMotifAnnulation(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Raison de l'annulation..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowModalAnnulation(false);
                  setRdvSelectionne(null);
                  setMotifAnnulation('');
                }}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Garder le RDV
              </button>
              <button
                onClick={() => annulerRendezVous(rdvSelectionne._id)}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Confirmer l'annulation
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Modal de suppression définitive */}
      {showModalSuppression && rdvSelectionne && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Supprimer définitivement le rendez-vous
            </h3>
            
            <div className="mb-4">
              <p className="text-gray-600 mb-2">
                Êtes-vous sûr de vouloir supprimer définitivement ce rendez-vous annulé du{' '}
                {format(new Date(rdvSelectionne.dateHeure), 'EEEE d MMMM yyyy à HH:mm', { locale: fr })} ?
              </p>
              
              <div className="mt-2 bg-gray-50 p-3 rounded-md mb-3">
                <div className="flex items-center gap-2 text-gray-700 mb-1">
                  <User className="w-4 h-4" />
                  <span>Opérateur: {getOperateurName(rdvSelectionne.operateur)}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <MapPin className="w-4 h-4" />
                  <span>Adresse: {rdvSelectionne.operateurContact?.adresse || rdvSelectionne.lieu || 'Adresse non spécifiée'}</span>
                </div>
              </div>
              
              <p className="text-gray-600 mt-2 text-sm">
                Cette action ne peut pas être annulée et le rendez-vous ne sera plus visible dans votre historique.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowModalSuppression(false);
                  setRdvSelectionne(null);
                }}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={() => supprimerRendezVous(rdvSelectionne._id)}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Supprimer définitivement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bouton flottant pour nouveau RDV */}
      <div className="fixed bottom-6 right-6">
        <button 
          onClick={() => window.location.href = '/client/nouveau-rdv'}
          className="bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        >
          <Calendar className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default MesRendezVous;
