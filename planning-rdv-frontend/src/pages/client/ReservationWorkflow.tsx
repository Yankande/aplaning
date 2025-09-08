import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Clock, User, Mail, Phone, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SelecteurCreneau from '../../components/calendrier/SelecteurCreneau.new';
import ConfirmationReservationComplete from '@/components/rdv/ConfirmationReservationComplete';
import ErrorModal from '@/components/ui/error-modal';
import { useToast } from '@/hooks/use-toast';

interface TypeRendezVous {
  id: string;
  nom: string;
  description: string;
  duree: number;
  couleur: string;
  prix?: number;
  formulaire?: any;
}

import type { Creneau } from '@/components/calendrier/SelecteurCreneau.new';

interface InformationsClient {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  dateNaissance?: string;
  adresse?: string;
  commentaires?: string;
}

const ReservationWorkflow: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [etapeActuelle, setEtapeActuelle] = useState(1);
  const [typeRdvSelectionne, setTypeRdvSelectionne] = useState<TypeRendezVous | null>(null);
  const [dateSelectionnee, setDateSelectionnee] = useState<Date>(new Date());
  const [creneauSelectionne, setCreneauSelectionne] = useState<Creneau | null>(null);
  const [informationsClient, setInformationsClient] = useState<InformationsClient>({
    prenom: '',
    nom: '',
    email: '',
    telephone: ''
  });
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [reservationReussie, setReservationReussie] = useState(false);
  const [rendezVousConfirme, setRendezVousConfirme] = useState<any>(null);
  
  // État pour le modal d'erreur
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorModalTitle, setErrorModalTitle] = useState('');
  const [errorModalMessage, setErrorModalMessage] = useState('');

  // Types de RDV réels depuis l'API
  const [typesRendezVous, setTypesRendezVous] = useState<TypeRendezVous[]>([]);
  useEffect(() => {
    const fetchTypes = async () => {
      setLoading(true);
      try {
        const apiService = (await import('@/services/api.service')).default;
  const response = await apiService.getTypesRdv() as import('@/types').ApiResponse<any[]>;
        if (response && response.success && Array.isArray(response.data)) {
          setTypesRendezVous(
            response.data.map((type: any) => ({
              id: type._id || type.id,
              nom: type.nom,
              description: type.description,
              duree: type.duree,
              couleur: type.couleur,
              prix: type.prix,
              formulaire: type.formulaire
            }))
          );
        } else {
          setErreur(response?.message || 'Impossible de charger les types de RDV');
        }
      } catch (e: any) {
        setErreur(e?.message || 'Impossible de charger les types de RDV');
      }
      setLoading(false);
    };
    fetchTypes();
  }, []);

  const etapes = [
    { numero: 1, titre: 'Type de service', icone: FileText },
    { numero: 2, titre: 'Date et heure', icone: Calendar },
    { numero: 3, titre: 'Vos informations', icone: User },
    { numero: 4, titre: 'Confirmation', icone: CheckCircle }
  ];

  // États pour la validation du formulaire
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  
  const validateEmail = (email: string): boolean => {
    const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
  };
  
  const validatePhone = (phone: string): boolean => {
    const re = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/;
    return re.test(String(phone));
  };
  
  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!informationsClient.prenom.trim()) {
      errors.prenom = 'Le prénom est requis';
    }
    
    if (!informationsClient.nom.trim()) {
      errors.nom = 'Le nom est requis';
    }
    
    if (!informationsClient.email.trim()) {
      errors.email = 'L\'email est requis';
    } else if (!validateEmail(informationsClient.email)) {
      errors.email = 'Format d\'email invalide';
    }
    
    if (!informationsClient.telephone.trim()) {
      errors.telephone = 'Le téléphone est requis';
    } else if (!validatePhone(informationsClient.telephone)) {
      errors.telephone = 'Format de téléphone invalide (ex: 06 12 34 56 78)';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  // Validation des étapes
  const etapeValide = () => {
    switch (etapeActuelle) {
      case 1:
        return typeRdvSelectionne !== null;
      case 2:
        return creneauSelectionne !== null;
      case 3:
        return informationsClient.prenom && informationsClient.nom && 
               informationsClient.email && informationsClient.telephone &&
               validateEmail(informationsClient.email) && validatePhone(informationsClient.telephone);
      default:
        return true;
    }
  };
  
  // Navigation entre les étapes
  const allerEtapeSuivante = () => {
    if (etapeActuelle === 3) {
      if (!validateForm()) {
        return; // Ne pas passer à l'étape suivante si le formulaire n'est pas valide
      }
    }
    
    if (etapeActuelle < 4) {
      setEtapeActuelle(etapeActuelle + 1);
    }
  };

  const allerEtapePrecedente = () => {
    if (etapeActuelle > 1) {
      setEtapeActuelle(etapeActuelle - 1);
    }
  };

  // Soumettre la réservation
  const confirmerReservation = async () => {
    setLoading(true);
    setErreur(null);
    try {
      if (!creneauSelectionne) {
        throw new Error("Veuillez sélectionner un créneau");
      }
      
      // Construction de l'objet de date
      const dateObj = creneauSelectionne.date;
      const [hours, minutes] = creneauSelectionne.heure.split(':').map(Number);
      dateObj.setHours(hours, minutes, 0, 0);
      
      const reservationData = {
        typeRdv: typeRdvSelectionne?.id,
        dateHeure: dateObj.toISOString(),
        creneauId: creneauSelectionne.id,
        client: informationsClient,
        statut: 'EN_ATTENTE',
        commentaires: informationsClient.commentaires || undefined
      };
      
      const apiService = (await import('@/services/api.service')).default;
      const response = await apiService.createRendezVous(reservationData) as import('@/types').ApiResponse<any>;
      
      if (response && response.success) {
        // Formatons l'objet pour le composant de confirmation
        setRendezVousConfirme({
          id: response.data._id || response.data.id,
          codeConfirmation: response.data.codeConfirmation || 'CONF-' + Math.random().toString(36).substr(2, 8).toUpperCase(),
          dateHeure: dateObj.toISOString(),
          type: {
            nom: typeRdvSelectionne?.nom || '',
            description: typeRdvSelectionne?.description || '',
            couleur: typeRdvSelectionne?.couleur || '#3b82f6',
            duree: typeRdvSelectionne?.duree || 30
          },
          operateur: response.data.operateur || {
            nom: 'Service de rendez-vous',
            email: 'contact@aplanning.fr'
          },
          client: informationsClient,
          statut: response.data.statut || 'CONFIRME',
          commentaires: informationsClient.commentaires
        });
        
        toast({
          title: "Réservation confirmée",
          description: "Votre rendez-vous a été enregistré avec succès.",
        });
        
        setReservationReussie(true);
      } else {
        setErreur(response?.message || 'Erreur lors de la réservation.');
        // Check if this is a duplicate appointment error (status code 409)
        if (response?.message?.includes("Vous avez déjà un rendez-vous de type")) {
          // Show a modal with the error message
          setErrorModalTitle("Erreur lors de la création du rendez-vous");
          setErrorModalMessage(response.message);
          setErrorModalOpen(true);
        } else {
          toast({
            title: "Erreur",
            description: response?.message || 'Une erreur est survenue lors de la réservation.',
            variant: "destructive",
          });
        }
      }
    } catch (error: any) {
      console.error('Erreur lors de la réservation:', error);
      setErreur(error?.message || 'Une erreur est survenue lors de la réservation. Veuillez réessayer.');
      
      // Check if this is a duplicate appointment error
      if (error?.message?.includes("Vous avez déjà un rendez-vous de type")) {
        // Show a modal with the error message
        setErrorModalTitle("Erreur lors de la création du rendez-vous");
        setErrorModalMessage(error.message);
        setErrorModalOpen(true);
      } else {
        toast({
          title: "Erreur",
          description: error?.message || 'Une erreur est survenue lors de la réservation.',
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Rendu de l'étape 1 : Sélection du type de RDV
  const renderEtapeTypeRdv = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Choisissez votre service</h2>
        <p className="text-gray-600 mt-2">Sélectionnez le type de rendez-vous qui correspond à vos besoins</p>
      </div>

      {loading && (
        <div className="flex justify-center items-center py-8">
          <span className="text-blue-600 text-lg">Chargement...</span>
        </div>
      )}

      {erreur && (
        <div className="flex justify-center items-center py-8">
          <span className="text-red-600 text-lg">{erreur}</span>
        </div>
      )}

      {!loading && !erreur && typesRendezVous.length === 0 && (
        <div className="flex justify-center items-center py-8">
          <span className="text-gray-500 text-lg">Aucun type de rendez-vous disponible.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {typesRendezVous.map((type) => (
          <div
            key={type.id}
            onClick={() => setTypeRdvSelectionne(type)}
            className={`p-6 rounded-lg border-2 cursor-pointer transition-all ${
              typeRdvSelectionne?.id === type.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: type.couleur }}
                  ></div>
                  <h3 className="font-semibold text-gray-900">{type.nom}</h3>
                </div>
                <p className="text-gray-600 text-sm mb-3">{type.description}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{type.duree} min</span>
                  </div>
                  {type.prix && (
                    <div className="font-medium text-gray-900">
                      {type.prix}€
                    </div>
                  )}
                </div>
              </div>
              {typeRdvSelectionne?.id === type.id && (
                <CheckCircle className="w-6 h-6 text-blue-500" />
              )}
            </div>
          </div>
        ))}
      </div>

      {typeRdvSelectionne && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-3">Sélectionnez une date</h3>
          <input
            type="date"
            value={dateSelectionnee.toISOString().split('T')[0]}
            onChange={(e) => setDateSelectionnee(new Date(e.target.value))}
            min={new Date().toISOString().split('T')[0]}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      )}
    </div>
  );

  // Rendu de l'étape 2 : Sélection du créneau
  const renderEtapeCreneau = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Choisissez votre créneau</h2>
        <p className="text-gray-600 mt-2">
          Sélectionnez la date et l'heure qui vous conviennent pour votre {typeRdvSelectionne?.nom}
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: typeRdvSelectionne?.couleur }}
          ></div>
          <div>
            <div className="font-semibold text-blue-900">{typeRdvSelectionne?.nom}</div>
            <div className="text-sm text-blue-700">
              Durée : {typeRdvSelectionne?.duree} minutes
              {typeRdvSelectionne?.prix && ` • Prix : ${typeRdvSelectionne.prix}€`}
            </div>
          </div>
        </div>
      </div>

      <SelecteurCreneau
        typeRdv={typeRdvSelectionne?.id || ''}
        dateSelectionnee={dateSelectionnee}
        onCreneauSelect={setCreneauSelectionne}
        creneauSelectionne={creneauSelectionne || undefined}
      />
    </div>
  );

  // Rendu de l'étape 3 : Informations client
  const renderEtapeInformations = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Vos informations</h2>
        <p className="text-gray-600 mt-2">
          Renseignez vos coordonnées pour finaliser votre rendez-vous
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Prénom *
          </label>
          <input
            type="text"
            value={informationsClient.prenom}
            onChange={(e) => {
              setInformationsClient({
                ...informationsClient,
                prenom: e.target.value
              });
              // Effacer l'erreur dès que l'utilisateur commence à corriger
              if (validationErrors.prenom) {
                setValidationErrors({...validationErrors, prenom: ''});
              }
            }}
            className={`w-full px-3 py-2 border ${validationErrors.prenom ? 'border-red-500 bg-red-50' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 ${validationErrors.prenom ? 'focus:ring-red-500' : 'focus:ring-blue-500'} focus:border-transparent`}
            placeholder="Votre prénom"
          />
          {validationErrors.prenom && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.prenom}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nom *
          </label>
          <input
            type="text"
            value={informationsClient.nom}
            onChange={(e) => {
              setInformationsClient({
                ...informationsClient,
                nom: e.target.value
              });
              if (validationErrors.nom) {
                setValidationErrors({...validationErrors, nom: ''});
              }
            }}
            className={`w-full px-3 py-2 border ${validationErrors.nom ? 'border-red-500 bg-red-50' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 ${validationErrors.nom ? 'focus:ring-red-500' : 'focus:ring-blue-500'} focus:border-transparent`}
            placeholder="Votre nom"
          />
          {validationErrors.nom && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.nom}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email *
          </label>
          <input
            type="email"
            value={informationsClient.email}
            onChange={(e) => {
              setInformationsClient({
                ...informationsClient,
                email: e.target.value
              });
              if (validationErrors.email) {
                setValidationErrors({...validationErrors, email: ''});
              }
            }}
            className={`w-full px-3 py-2 border ${validationErrors.email ? 'border-red-500 bg-red-50' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 ${validationErrors.email ? 'focus:ring-red-500' : 'focus:ring-blue-500'} focus:border-transparent`}
            placeholder="votre.email@exemple.com"
          />
          {validationErrors.email && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.email}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Téléphone *
          </label>
          <input
            type="tel"
            value={informationsClient.telephone}
            onChange={(e) => {
              setInformationsClient({
                ...informationsClient,
                telephone: e.target.value
              });
              if (validationErrors.telephone) {
                setValidationErrors({...validationErrors, telephone: ''});
              }
            }}
            className={`w-full px-3 py-2 border ${validationErrors.telephone ? 'border-red-500 bg-red-50' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 ${validationErrors.telephone ? 'focus:ring-red-500' : 'focus:ring-blue-500'} focus:border-transparent`}
            placeholder="06 12 34 56 78"
          />
          {validationErrors.telephone && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.telephone}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Commentaires (optionnel)
          </label>
          <textarea
            value={informationsClient.commentaires || ''}
            onChange={(e) => setInformationsClient({
              ...informationsClient,
              commentaires: e.target.value
            })}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Informations complémentaires..."
          />
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-1">Protection de vos données</p>
            <p>Vos informations personnelles sont protégées et utilisées uniquement pour la gestion de vos rendez-vous. Elles ne seront jamais partagées avec des tiers. Les champs marqués d'un astérisque (*) sont obligatoires.</p>
          </div>
        </div>
      </div>
    </div>
  );

  // Rendu de l'étape 4 : Confirmation
  const renderEtapeConfirmation = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Confirmez votre rendez-vous</h2>
        <p className="text-gray-600 mt-2">
          Vérifiez les informations avant de valider votre réservation
        </p>
      </div>

      <div className="space-y-4">
        {/* Service sélectionné */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            Service sélectionné
          </h3>
          <div className="flex items-center gap-3">
            <div 
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: typeRdvSelectionne?.couleur }}
            ></div>
            <div>
              <div className="font-medium">{typeRdvSelectionne?.nom}</div>
              <div className="text-sm text-gray-600">
                {typeRdvSelectionne?.duree} minutes
                {typeRdvSelectionne?.prix && ` • ${typeRdvSelectionne.prix}€`}
              </div>
            </div>
          </div>
        </div>

        {/* Date et heure */}
        {creneauSelectionne && (
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              Date et heure
            </h3>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span>
                {creneauSelectionne.date.toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })} à {creneauSelectionne.heure}
              </span>
            </div>
          </div>
        )}

        {/* Informations client */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Vos informations
          </h3>
          <div className="space-y-1 text-sm">
            <div>{informationsClient.prenom} {informationsClient.nom}</div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-gray-500" />
              {informationsClient.email}
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-500" />
              {informationsClient.telephone}
            </div>
            {informationsClient.commentaires && (
              <div className="mt-2 p-2 bg-gray-50 rounded text-gray-600">
                <strong>Commentaires :</strong> {informationsClient.commentaires}
              </div>
            )}
          </div>
        </div>
      </div>

      {erreur && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{erreur}</p>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Important :</strong> Vous recevrez un email de confirmation avec tous les détails de votre rendez-vous. 
          Merci d'arriver 5 minutes avant l'heure prévue.
        </p>
      </div>
    </div>
  );

  // Si réservation réussie, affichage de la confirmation
  if (reservationReussie && rendezVousConfirme) {
    return (
      <ConfirmationReservationComplete
        rendezVous={rendezVousConfirme}
        onPrendre={() => {
          // Réinitialiser les états pour une nouvelle réservation
          setReservationReussie(false);
          setRendezVousConfirme(null);
          setTypeRdvSelectionne(null);
          setCreneauSelectionne(null);
          setDateSelectionnee(new Date());
          setInformationsClient({
            prenom: '',
            nom: '',
            email: '',
            telephone: ''
          });
          setEtapeActuelle(1);
        }}
      />
    );
  }
  
  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Modal d'erreur */}
      <ErrorModal
        isOpen={errorModalOpen}
        onClose={() => setErrorModalOpen(false)}
        title={errorModalTitle}
        message={errorModalMessage}
      />
      
      {/* Indicateur d'étapes */}
      <div className="mb-8">
        <div className="hidden sm:flex items-center justify-between">
          {etapes.map((etape, index) => {
            const EstActif = etapeActuelle === etape.numero;
            const EstComplete = etapeActuelle > etape.numero;
            const IconeEtape = etape.icone;
            
            return (
              <div key={etape.numero} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  EstComplete 
                    ? 'bg-green-500 border-green-500 text-white'
                    : EstActif
                    ? 'bg-blue-500 border-blue-500 text-white'
                    : 'bg-white border-gray-300 text-gray-500'
                }`}>
                  {EstComplete ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <IconeEtape className="w-5 h-5" />
                  )}
                </div>
                <div className="ml-3">
                  <div className={`text-sm font-medium ${
                    EstActif ? 'text-blue-600' : EstComplete ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    Étape {etape.numero}
                  </div>
                  <div className={`text-xs ${
                    EstActif ? 'text-blue-600' : EstComplete ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {etape.titre}
                  </div>
                </div>
                
                {index < etapes.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-4 ${
                    EstComplete ? 'bg-green-500' : 'bg-gray-300'
                  }`}></div>
                )}
              </div>
            );
          })}
        </div>
        
        {/* Version mobile des étapes */}
        <div className="sm:hidden">
          <div className="flex items-center justify-center gap-2 mb-4">
            {etapes.map((etape) => {
              const EstActif = etapeActuelle === etape.numero;
              const EstComplete = etapeActuelle > etape.numero;
              
              return (
                <div 
                  key={etape.numero} 
                  className={`w-2 h-2 rounded-full ${
                    EstActif 
                      ? 'bg-blue-500'
                      : EstComplete 
                      ? 'bg-green-500' 
                      : 'bg-gray-300'
                  }`}
                ></div>
              );
            })}
          </div>
          <div className="text-center mb-2">
            <span className="text-sm font-medium text-gray-500">Étape {etapeActuelle} sur {etapes.length}</span>
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-blue-700">{etapes[etapeActuelle - 1].titre}</h2>
          </div>
        </div>
      </div>

      {/* Contenu de l'étape */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-8">
        {etapeActuelle === 1 && renderEtapeTypeRdv()}
        {etapeActuelle === 2 && renderEtapeCreneau()}
        {etapeActuelle === 3 && renderEtapeInformations()}
        {etapeActuelle === 4 && renderEtapeConfirmation()}
      </div>

      {/* Boutons de navigation */}
      <div className="flex items-center justify-between mt-8">
        {etapeActuelle === 1 ? (
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Retour à l'accueil</span>
            <span className="sm:hidden">Retour</span>
          </button>
        ) : (
          <button
            onClick={allerEtapePrecedente}
            className="flex items-center gap-2 px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Précédent</span>
            <span className="sm:hidden">Retour</span>
          </button>
        )}

        {etapeActuelle < 4 ? (
          <button
            onClick={allerEtapeSuivante}
            disabled={!etapeValide()}
            className={`flex items-center gap-2 px-6 py-2 rounded-md ${
              etapeValide()
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <span className="hidden sm:inline">Suivant</span>
            <span className="sm:hidden">Continuer</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={confirmerReservation}
            disabled={loading}
            className={`flex items-center gap-2 px-6 py-2 rounded-md ${
              loading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">Confirmation...</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Confirmer le rendez-vous</span>
                <span className="sm:hidden">Confirmer</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default ReservationWorkflow;
