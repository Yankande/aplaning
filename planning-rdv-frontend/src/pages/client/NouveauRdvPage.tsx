import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import apiService from '@/services/api.service';
import { useAppSelector } from '@/store/hooks/redux';
import {
  Calendar, Clock, FileText, CheckCircle, ArrowRight, ArrowLeft, Mail, Phone,
  CheckSquare
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import SelecteurCreneau from '@/components/calendrier/SelecteurCreneau.fixed';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import ErrorModal from '@/components/ui/error-modal';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

interface TypeRendezVous {
  _id: string;
  nom: string;
  description: string;
  duree: number;
  couleur: string;
  prix: number;
  actif: boolean;
  formulaire?: {
    champs: Array<{
      id: string;
      type: string;
      label: string;
      requis: boolean;
      options?: string[];
      placeholder?: string;
    }>;
  };
}

const NouveauRdvPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, token, user } = useAppSelector((state) => state.auth);
  const [etapeActuelle, setEtapeActuelle] = useState(1);
  const [typesRendezVous, setTypesRendezVous] = useState<TypeRendezVous[]>([]);
  const [typeSelectionne, setTypeSelectionne] = useState<TypeRendezVous | null>(null);
  const [dateSelectionnee, setDateSelectionnee] = useState<string>(''); // "YYYY-MM-DD" local
  const [heureSelectionnee, setHeureSelectionnee] = useState<string>(''); // "HH:mm"
  const [formulaireData, setFormulaireData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  // États pour le stepper du formulaire
  const [etapeFormulaire, setEtapeFormulaire] = useState(0);
  const [donneesFormulaire, setDonneesFormulaire] = useState<Record<string, any>>({});
  const [erreurChamps, setErreurChamps] = useState<Record<string, string>>({});
  const [profilComplet, setProfilComplet] = useState<any>(null);
  const [errorModalVisible, setErrorModalVisible] = useState<boolean>(false);
  const [errorTitle, setErrorTitle] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Vérifier l'authentification au montage
  useEffect(() => {
    if (!isAuthenticated || !token) {
      navigate('/client/login', { state: { from: location.pathname } });
      return;
    }
    
    // Charger le profil complet de l'utilisateur
    const chargerProfilComplet = async () => {
      try {
        const response = await apiService.getClientProfileComplete();
        if (response && response.data) {
          setProfilComplet(response.data);
        }
      } catch (error) {
        // Plan B : essayer de récupérer le profil standard si le profil complet échoue
        try {
          const basicResponse = await apiService.getClientProfile();
          if (basicResponse && basicResponse.data) {
            setProfilComplet(basicResponse.data);
          }
        } catch (fallbackError) {
          // Erreur silencieuse en production
        }
      }
    };
    
    chargerProfilComplet();
    
    // Charger les types de rendez-vous si l'utilisateur est authentifié
    chargerTypesRendezVous();
  }, [isAuthenticated, token, navigate, location]);

  const chargerTypesRendezVous = async () => {
    try {
      setLoading(true);
      console.log('Chargement des types de rendez-vous pour le client...');
      const response = await apiService.getTypesRdv() as import('@/types').ApiResponse<any[]>;
      console.log('Réponse API types RDV:', response);
      
      const types = (response.data || []).map((type: any) => ({
        _id: type._id,
        nom: type.nom,
        description: type.description,
        duree: type.duree,
        couleur: type.couleur ?? '#0066CC',
        prix: type.prix ?? 0,
        actif: type.actif ?? true,
        formulaire: type.formulaire,
        operateur: type.operateur,
        categoryId: type.categoryId,
        instructions: type.instructions,
        createdAt: type.createdAt,
        updatedAt: type.updatedAt,
      }));
      
      console.log('Types de RDV filtrés côté client:', types);
      
      // Filtrer explicitement les types inactifs pour sécuriser
      const typesActifs = types.filter((type: any) => type.actif === true);
      console.log('Types de RDV actifs uniquement:', typesActifs);
      
      setTypesRendezVous(typesActifs);
    } catch (error) {
      console.error('Erreur lors du chargement des types de RDV:', error);
      setTypesRendezVous([]);
    } finally {
      setLoading(false);
    }
  };

  const selectionnerType = (type: TypeRendezVous) => {
    setTypeSelectionne(type);
    // on passe à l'étape 2 (choix du jour/heure)
    setEtapeActuelle(2);
  };

  // Enregistrer les données du formulaire et passer à l'étape de confirmation
  const soumettreFormulaire = (data: Record<string, any>) => {
    // Vérifie que les données sont complètes avant de les sauvegarder
    setFormulaireData(data);
    setEtapeActuelle(4);
  };

  // Fonction qui envoie réellement les données à l'API
  const confirmerRendezVous = async () => {
    try {
      setLoading(true);
      
      // Vérifie si l'utilisateur est authentifié
      const token = localStorage.getItem('token');
      if (!token) {
        console.error("Aucun token d'authentification trouvé");
        setErrorTitle("Authentification requise");
        setErrorMessage("Vous devez être connecté pour créer un rendez-vous. Veuillez vous connecter et réessayer.");
        setErrorModalVisible(true);
        navigate('/client/login', { state: { from: location.pathname } });
        return;
      }
      
      // Transformer les données au format attendu par l'API (juste les valeurs sans les métadonnées)
      const donneesAPourAPI = Object.entries(formulaireData).reduce((acc, [key, field]) => {
        const fieldData = field as { valeur: any, label: string, type: string };
        acc[key] = fieldData.valeur;
        return acc;
      }, {} as Record<string, any>);
      
      // Vérifier si on a l'ID de l'utilisateur
      if (!user || !user._id) {
        throw new Error("Impossible de récupérer vos informations utilisateur. Veuillez vous reconnecter.");
      }
      
      // Compose local sans 'Z' (Date() sérialisera en ISO UTC côté réseau)
      const dateHeureStr = `${dateSelectionnee}T${heureSelectionnee}`;
      
      // Vérifier si on a bien récupéré le profil avec l'opérateur
      if (!profilComplet || !profilComplet.operateur) {
        throw new Error("Votre compte client n'est pas correctement associé à un opérateur. Veuillez contacter l'administrateur.");
      }
      
      const creneauCourant = await apiService.getCreneauxDisponiblesClient(
        typeSelectionne?._id || '',
        { id: `${dateSelectionnee}T${heureSelectionnee}` }
      );

      if (!creneauCourant?.success || !creneauCourant.data?.[0]?.operateur) {
        throw new Error("Impossible de récupérer les informations du créneau. Il n'est peut-être plus disponible.");
      }

      const rdvData = {
        typeRendezVous: typeSelectionne?._id,
        dateHeure: new Date(dateHeureStr),
        duree: typeSelectionne?.duree,
        client: user._id, // ID du client connecté
        operateur: creneauCourant.data[0].operateur, // Utiliser l'opérateur du créneau sélectionné
        informationsClient: {  // Ajouter les informations du client pour le backend
          nom: user.nom || "",
          prenom: user.prenom || "",
          email: user.email || "",
          telephone: user.telephone || ""
        },
        formulaireReponses: donneesAPourAPI, // Utilise les données transformées
      };
      
      // Vérification finale du token avant envoi
      if (!token) {
        throw new Error("Vous n'êtes pas authentifié. Veuillez vous reconnecter.");
      }
      
      try {
        // Utiliser la nouvelle route pour la création de rendez-vous par les clients
        // qui envoie automatiquement des emails de confirmation
        const response = await apiService.post('/rdv/client', rdvData);
        
        if (response && (response as any).success) {
          navigate('/client/mes-rdv', {
            state: { 
              message: 'Rendez-vous confirmé avec succès! Un email de confirmation vous a été envoyé.', 
              emailSent: true,
              emailDetails: {
                recipient: user.email,
                subject: 'Confirmation de votre rendez-vous'
              }
            }
          });
        } else {
          setErrorTitle("Erreur de traitement");
          setErrorMessage('Erreur lors de la création du rendez-vous: La requête a échoué.');
          setErrorModalVisible(true);
        }
      } catch (apiError: any) {
        // Gérer spécifiquement l'erreur 409 Conflict pour les rendez-vous dupliqués
        if (apiError.response && apiError.response.status === 409) {
          const errorData = apiError.response.data;
          setErrorTitle("Rendez-vous non disponible");
          setErrorMessage(errorData.message || "Vous avez déjà un rendez-vous de ce type. Veuillez l'annuler avant d'en prendre un nouveau.");
          setErrorModalVisible(true);
          return;
        }
        
        // Pour les autres erreurs
        throw apiError;
      }
    } catch (error) {
      // Afficher un message d'erreur plus détaillé
      let errorMsg = 'Erreur lors de la création du rendez-vous.';
      if (error instanceof Error) {
        errorMsg += ' Détails: ' + error.message;
      }
      
      setErrorTitle("Erreur technique");
      setErrorMessage(errorMsg);
      setErrorModalVisible(true);
    } finally {
      setLoading(false);
    }
  };
  
  // Fonction pour gérer la mise à jour des champs du formulaire
  const handleInputChange = (fieldId: string, value: string) => {
    // Mettre à jour les données du formulaire
    setDonneesFormulaire(prev => ({
      ...prev,
      [fieldId]: value
    }));
    
    // Effacer le message d'erreur pour ce champ si une valeur est saisie
    if (value && erreurChamps[fieldId]) {
      setErreurChamps(prev => {
        const newErrors = { ...prev };
        delete newErrors[fieldId];
        return newErrors;
      });
    }
  };

  // Fonction pour valider les champs requis de l'étape actuelle
  const validerChampsRequis = () => {
    if (!typeSelectionne?.formulaire?.champs) return true;
    
    const champsEtapeActuelle = getFormSteps(typeSelectionne.formulaire.champs)[etapeFormulaire] || [];
    const champsRequis = champsEtapeActuelle.filter(champ => champ.requis);
    
    // Réinitialiser les erreurs
    const nouvellesErreurs: Record<string, string> = {};
    
    // Vérifier si tous les champs requis sont remplis
    let erreurTrouvee = false;
    
    champsRequis.forEach(champ => {
      const valeur = donneesFormulaire[champ.id];
      if (!valeur || (typeof valeur === 'string' && valeur.trim() === '')) {
        nouvellesErreurs[champ.id] = 'Ce champ est obligatoire';
        erreurTrouvee = true;
      }
    });
    
    // Mettre à jour l'état des erreurs
    setErreurChamps(nouvellesErreurs);
    
    if (erreurTrouvee) {
      return false;
    }
    
    return true;
  };
  
  // Fonction pour diviser les champs en groupes de 3 pour le stepper
  const getFormSteps = (champs: any[]) => {
    const steps = [];
    const champsPerStep = 3; // 3 champs par étape
    
    for (let i = 0; i < champs.length; i += champsPerStep) {
      steps.push(champs.slice(i, i + champsPerStep));
    }
    
    // S'assurer qu'il y a au moins une étape même si le formulaire est vide
    if (steps.length === 0) {
      steps.push([]);
    }
    
    return steps;
  };

  const etapePrecedente = () => {
    if (etapeActuelle > 1) setEtapeActuelle(etapeActuelle - 1);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
      {/* Modal d'erreur */}
      <ErrorModal
        isOpen={errorModalVisible}
        onClose={() => setErrorModalVisible(false)}
        title={errorTitle}
        message={errorMessage}
      />
      
      {/* Progress - Modern Version */}
      <div className="mb-10">
        <div className="relative">
          {/* Background Track */}
          <div className="absolute top-4 left-0 w-full h-1.5 bg-gray-200 rounded-full"></div>
          
          {/* Progress Track */}
          <div 
            className="absolute top-4 left-0 h-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500 ease-in-out"
            style={{ width: `${(etapeActuelle - 1) * (100 / 3)}%` }}
          ></div>
          
          {/* Steps */}
          <div className="relative flex items-center justify-between">
            {[1, 2, 3, 4].map((etape) => (
              <div key={etape} className="flex flex-col items-center">
                <div className={`
                  w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium
                  transition-all duration-300 ease-in-out z-10 shadow-md
                  ${etapeActuelle === etape 
                    ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white ring-4 ring-blue-100' 
                    : etapeActuelle > etape 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' 
                      : 'bg-white text-gray-500 border border-gray-300'}
                `}>
                  {etapeActuelle > etape ? <CheckCircle className="w-5 h-5" /> : etape}
                </div>
                <div className="mt-3 text-sm font-medium text-center">
                  <span className={`
                    px-3 py-1 rounded-full ${etapeActuelle === etape 
                      ? 'bg-blue-100 text-blue-800' 
                      : etapeActuelle > etape 
                        ? 'bg-green-100 text-green-800' 
                        : 'text-gray-500'
                    }`}
                  >
                    {etape === 1 ? 'Type de RDV' : 
                     etape === 2 ? 'Créneau' :
                     etape === 3 ? 'Informations' : 'Confirmation'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Étape 1: Type */}
      {etapeActuelle === 1 && (
        <div className="transition-all duration-300 py-2">
          <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">Choisissez votre type de rendez-vous</h1>
          <p className="text-gray-500 text-center mb-8 max-w-xl mx-auto">Sélectionnez le service qui correspond à vos besoins pour commencer votre réservation</p>
          
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>
            </div>
          ) : typesRendezVous.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 bg-gray-50 rounded-xl border border-gray-200 shadow-sm">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Calendar className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2 text-center">Aucun rendez-vous disponible actuellement</h2>
              <p className="text-gray-600 text-center max-w-lg mb-6">
                Nous sommes désolés, mais il n'y a aucun type de rendez-vous disponible pour le moment. 
                Veuillez réessayer ultérieurement ou contacter notre service client pour plus d'informations.
              </p>
              <Button 
                variant="outline" 
                onClick={() => window.location.href = '/client/dashboard'}
                className="bg-white hover:bg-blue-50"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour au tableau de bord
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4">
              {typesRendezVous.filter(type => type.actif === true).map((type) => (
                <Card
                  key={type._id}
                  className="overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300 border-gray-200 hover:border-blue-300 hover:translate-y-[-4px] relative group"
                  onClick={() => selectionnerType(type)}
                >
                  <div className="h-2" style={{ backgroundColor: type.couleur }}></div>
                  <CardHeader className="p-5 pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl font-semibold group-hover:text-blue-600 transition-colors">{type.nom}</CardTitle>
                      <Badge 
                        variant="outline" 
                        className="text-sm font-medium transition-all duration-300 group-hover:bg-blue-50"
                        style={{ borderColor: type.couleur, color: type.couleur }}
                      >
                        {type.duree} min
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-5 pt-0">
                    <p className="text-gray-600 text-sm mb-4 min-h-[3rem]">{type.description}</p>
                    <div className="flex items-center justify-between text-sm mt-4">
                      <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-2.5 py-1.5 rounded-full">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <span className="font-medium">Disponible</span>
                      </div>
                      {type.prix > 0 && (
                        <Badge className="bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 px-3 py-1 font-medium text-sm">
                          {type.prix}€
                        </Badge>
                      )}
                    </div>
                    
                    {/* Bouton pour sélectionner ce type de RDV */}
                    <div className="mt-4 text-center">
                      <Button 
                        variant="outline"
                        className="w-full mt-2 border-gray-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all duration-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          selectionnerType(type);
                        }}
                      >
                        Sélectionner
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Étape 2: Sélection du créneau */}
      {etapeActuelle === 2 && typeSelectionne && (
        <div className="transition-all duration-300 py-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Choisissez un créneau
              </h1>
              <p className="text-gray-500 mt-1 flex items-center">
                <span className="mr-2">Pour votre rendez-vous :</span> 
                <Badge className="font-medium px-2.5 py-1 text-sm" style={{ backgroundColor: `${typeSelectionne.couleur}25`, color: typeSelectionne.couleur, borderColor: `${typeSelectionne.couleur}50` }}>
                  {typeSelectionne.nom}
                </Badge>
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={etapePrecedente} 
              className="h-10 px-4 shadow-sm hover:shadow"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour aux types
            </Button>
          </div>

          <Card className="shadow-md border border-gray-200 overflow-hidden mb-6 bg-white">
            <div className="h-2" style={{ backgroundColor: typeSelectionne.couleur }}></div>
            <CardContent className="p-0">
              <div className="p-5 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mr-3">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-medium">Durée de la séance</h3>
                      <p className="text-sm text-gray-600">{typeSelectionne.duree} minutes</p>
                    </div>
                  </div>
                  
                  {typeSelectionne.prix > 0 && (
                    <div className="flex items-center bg-green-50 px-3 py-1.5 rounded-lg border border-green-100">
                      <span className="font-medium text-green-700">{typeSelectionne.prix}€</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="p-0 md:p-4">
                <div className="bg-white rounded-lg">
                  <SelecteurCreneau
                    typeRdv={typeSelectionne._id}
                    dateSelectionnee={dateSelectionnee ? new Date(dateSelectionnee) : undefined}
                    onCreneauSelect={async (creneau: { id: string, date: Date, heure: string, disponible: boolean, duree: number }) => {
                      // Clé locale "YYYY-MM-DD"
                      const d = creneau.date;
                      const y = d.getFullYear();
                      const m = String(d.getMonth() + 1).padStart(2, '0');
                      const dd = String(d.getDate()).padStart(2, '0');
                      const jourLocal = `${y}-${m}-${dd}`;

                      setDateSelectionnee(jourLocal);
                      setHeureSelectionnee(creneau.heure);
                      
                      try {
                        setLoading(true);
                        // Récupérer le formulaire associé au créneau
                        const response = await apiService.get(`/formulaires/pour-creneau/${creneau.id}`) as any;
                        
                        if (response && response.success && response.data) {
                          // Adapter le format du formulaire au format attendu par notre interface
                          const formulaireRecupere = {
                            champs: (response.data.champs || []).map((champ: any) => ({
                              id: champ.nom || champ.id,
                              type: champ.type,
                              label: champ.label,
                              requis: champ.obligatoire || champ.requis || false,
                              options: champ.options,
                              placeholder: champ.placeholder
                            }))
                          };
                          
                          // Mettre à jour le type sélectionné avec le formulaire récupéré
                          setTypeSelectionne(prev => prev ? {
                            ...prev,
                            formulaire: formulaireRecupere
                          } : null);
                          
                          setEtapeActuelle(3); // Afficher l'étape du formulaire
                        } else {
                          // Si pas de formulaire dans le créneau, vérifier si le type de RDV a un formulaire
                          if (typeSelectionne?.formulaire?.champs?.length) {
                            setEtapeActuelle(3); // Afficher l'étape du formulaire
                          } else {
                            setFormulaireData({}); // Données de formulaire vides
                            setEtapeActuelle(4); // Passer à l'étape de confirmation
                          }
                        }
                      } catch (error) {
                        // En cas d'erreur, vérifier si le type de RDV a un formulaire
                        if (typeSelectionne?.formulaire?.champs?.length) {
                          setEtapeActuelle(3);
                        } else {
                          setFormulaireData({});
                          setEtapeActuelle(4);
                        }
                      } finally {
                        setLoading(false);
                      }
                    }}
                    creneauSelectionne={
                      dateSelectionnee && heureSelectionnee
                        ? { 
                            id: '', 
                            date: new Date(dateSelectionnee), 
                            heure: heureSelectionnee, 
                            disponible: true, 
                            duree: typeSelectionne.duree, 
                            operateur: profilComplet?.operateur || '' 
                          }
                        : undefined
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bandeau informatif */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100 flex items-start shadow-sm">
            <div className="text-blue-600 mr-3 mt-0.5">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-blue-800 font-medium">Comment choisir un créneau</h3>
              <p className="text-blue-700 text-sm mt-1">
                Sélectionnez d'abord une date dans le calendrier, puis choisissez un horaire disponible parmi ceux proposés.
                Les créneaux affichés sont garantis disponibles en temps réel.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Étape 3: Formulaire (affiché uniquement si le type a un formulaire) */}
      {etapeActuelle === 3 && typeSelectionne && typeSelectionne.formulaire?.champs && typeSelectionne.formulaire.champs.length > 0 && (
        <div className="transition-all duration-300 py-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Informations complémentaires</h1>
              <p className="text-gray-500 mt-1 flex items-center gap-1">
                <span>Rendez-vous le</span>
                <span className="font-medium text-gray-700">{formatDate(dateSelectionnee)}</span>
                <span>à</span>
                <span className="font-medium text-gray-700">{heureSelectionnee}</span>
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={etapePrecedente} 
              className="h-10 px-4 shadow-sm hover:shadow"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour au calendrier
            </Button>
          </div>

          {/* Bandeau d'information moderne */}
          <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 p-5 mb-6 rounded-lg border border-blue-100 shadow-sm">
            <div className="flex items-start">
              <div className="bg-white p-2.5 rounded-full text-blue-600 mr-4 shadow-sm border border-blue-100">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-blue-800 font-medium text-lg">Informations nécessaires</h3>
                <p className="text-blue-700 text-sm mt-1">
                  Veuillez remplir ces informations pour nous aider à préparer votre rendez-vous.
                  Les champs marqués d'un <span className="text-red-500 font-medium">*</span> sont obligatoires.
                </p>
              </div>
            </div>
          </div>

          <Card className="shadow-md border border-gray-200 overflow-hidden">
            <div className="h-2" style={{ backgroundColor: typeSelectionne.couleur }}></div>
            <CardContent className="p-6">
              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>
                </div>
              ) : (
                <>
                  {typeSelectionne.formulaire?.champs && (
                    <>
                      {/* Indicateur d'étape du formulaire - Version moderne */}
                      <div className="mb-8 px-4">
                        <div className="relative">
                          {/* Background Track */}
                          <div className="absolute top-3 left-0 w-full h-1 bg-gray-200 rounded-full"></div>
                          
                          {/* Progress Track */}
                          <div 
                            className="absolute top-3 left-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500 ease-in-out"
                            style={{ width: `${etapeFormulaire * (100 / (getFormSteps(typeSelectionne.formulaire.champs).length - 1))}%` }}
                          ></div>
                          
                          {/* Steps */}
                          <div className="relative flex items-center justify-between">
                            {typeSelectionne.formulaire?.champs && getFormSteps(typeSelectionne.formulaire.champs).map((_, index) => (
                              <div key={index} className="flex flex-col items-center">
                                <div className={`
                                  w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium
                                  transition-all duration-300 ease-in-out z-10 shadow-sm
                                  ${etapeFormulaire === index 
                                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white ring-4 ring-blue-100' 
                                    : etapeFormulaire > index 
                                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' 
                                      : 'bg-white text-gray-500 border border-gray-300'}
                                `}>
                                  {etapeFormulaire > index ? <CheckCircle className="w-4 h-4" /> : index + 1}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="mt-4 text-center">
                          <span className="text-sm font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full inline-flex items-center">
                            <span className="w-4 h-4 rounded-full bg-blue-600 text-white inline-flex items-center justify-center text-xs mr-1.5">{etapeFormulaire + 1}</span>
                            sur {typeSelectionne.formulaire?.champs ? getFormSteps(typeSelectionne.formulaire.champs).length : 1}
                          </span>
                        </div>
                      </div>

                      {/* Formulaire par étapes */}
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        
                        // Vérifier que tous les champs obligatoires sont remplis
                        if (!validerChampsRequis()) {
                          return;
                        }
                        
                        // Si c'est la dernière étape, soumettre le formulaire
                        if (typeSelectionne.formulaire?.champs && etapeFormulaire === getFormSteps(typeSelectionne.formulaire.champs).length - 1) {
                          // S'assurer que les données du formulaire sont complètes et au bon format
                          // pour la transmission à l'API
                          const formattedData: Record<string, any> = {};
                          
                          // Récupérer tous les champs du formulaire, pas seulement ceux de l'étape actuelle
                          if (typeSelectionne.formulaire?.champs) {
                            typeSelectionne.formulaire.champs.forEach(champ => {
                              // Si la valeur est définie, l'ajouter au formulaire final
                              if (donneesFormulaire[champ.id] !== undefined) {
                                formattedData[champ.id] = {
                                  valeur: donneesFormulaire[champ.id],
                                  label: champ.label,
                                  type: champ.type
                                };
                              }
                            });
                          }
                          soumettreFormulaire(formattedData);
                        } else {
                          // Sinon, passer à l'étape suivante
                          setEtapeFormulaire(etapeFormulaire + 1);
                        }
                      }}>
                        <div className="space-y-5">
                          {/* Afficher seulement les champs de l'étape actuelle avec les composants UI */}
                          {typeSelectionne.formulaire?.champs && getFormSteps(typeSelectionne.formulaire.champs)[etapeFormulaire]?.map((champ: any) => (
                            <div key={champ.id} className="transition-all duration-300 bg-gradient-to-r from-gray-50 to-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md">
                              <div className="mb-2">
                                <div className="flex items-center space-x-2 mb-2">
                                  <div className="bg-blue-100 p-1.5 rounded-full">
                                    {champ.type === 'text' && <FileText className="h-4 w-4 text-blue-600" />}
                                    {champ.type === 'email' && <Mail className="h-4 w-4 text-blue-600" />}
                                    {champ.type === 'tel' && <Phone className="h-4 w-4 text-blue-600" />}
                                    {(champ.type === 'textarea' || champ.type === 'select') && 
                                      <FileText className="h-4 w-4 text-blue-600" />}
                                  </div>
                                  <label className="block text-sm font-medium text-gray-800">
                                    {champ.label}
                                    {champ.requis && <span className="text-red-500 ml-0.5">*</span>}
                                  </label>
                                </div>
                                
                                {champ.type === 'text' && (
                                  <>
                                    <Input
                                      type="text"
                                      id={champ.id}
                                      name={champ.id}
                                      value={donneesFormulaire[champ.id] || ''}
                                      onChange={(e) => handleInputChange(champ.id, e.target.value)}
                                      required={champ.requis}
                                      placeholder={champ.placeholder}
                                      className={`h-11 text-sm px-4 py-2 shadow-sm ${erreurChamps[champ.id] ? 'border-red-300 focus:ring-red-300 focus:border-red-300' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-300'}`}
                                    />
                                    {erreurChamps[champ.id] && (
                                      <p className="text-xs text-red-600 mt-2 flex items-center">
                                        <span className="bg-red-100 p-0.5 rounded-full mr-1.5">!</span>
                                        {erreurChamps[champ.id]}
                                      </p>
                                    )}
                                  </>
                                )}
                                
                                {champ.type === 'email' && (
                                  <>
                                    <Input
                                      type="email"
                                      id={champ.id}
                                      name={champ.id}
                                      value={donneesFormulaire[champ.id] || ''}
                                      onChange={(e) => handleInputChange(champ.id, e.target.value)}
                                      required={champ.requis}
                                      placeholder={champ.placeholder}
                                      className={`h-11 text-sm px-4 py-2 shadow-sm ${erreurChamps[champ.id] ? 'border-red-300 focus:ring-red-300 focus:border-red-300' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-300'}`}
                                    />
                                    {erreurChamps[champ.id] && (
                                      <p className="text-xs text-red-600 mt-2 flex items-center">
                                        <span className="bg-red-100 p-0.5 rounded-full mr-1.5">!</span>
                                        {erreurChamps[champ.id]}
                                      </p>
                                    )}
                                  </>
                                )}
                                
                                {champ.type === 'tel' && (
                                  <>
                                    <Input
                                      type="tel"
                                      id={champ.id}
                                      name={champ.id}
                                      value={donneesFormulaire[champ.id] || ''}
                                      onChange={(e) => handleInputChange(champ.id, e.target.value)}
                                      required={champ.requis}
                                      placeholder={champ.placeholder || "Ex: 06 12 34 56 78"}
                                      className={`h-11 text-sm px-4 py-2 shadow-sm ${erreurChamps[champ.id] ? 'border-red-300 focus:ring-red-300 focus:border-red-300' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-300'}`}
                                    />
                                    {erreurChamps[champ.id] && (
                                      <p className="text-xs text-red-600 mt-2 flex items-center">
                                        <span className="bg-red-100 p-0.5 rounded-full mr-1.5">!</span>
                                        {erreurChamps[champ.id]}
                                      </p>
                                    )}
                                  </>
                                )}
                                
                                {champ.type === 'textarea' && (
                                  <>
                                    <Textarea
                                      id={champ.id}
                                      name={champ.id}
                                      value={donneesFormulaire[champ.id] || ''}
                                      onChange={(e) => handleInputChange(champ.id, e.target.value)}
                                      required={champ.requis}
                                      placeholder={champ.placeholder}
                                      className={`text-sm min-h-[100px] px-4 py-3 shadow-sm ${erreurChamps[champ.id] ? 'border-red-300 focus:ring-red-300 focus:border-red-300' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-300'}`}
                                      rows={4}
                                    />
                                    {erreurChamps[champ.id] && (
                                      <p className="text-xs text-red-600 mt-2 flex items-center">
                                        <span className="bg-red-100 p-0.5 rounded-full mr-1.5">!</span>
                                        {erreurChamps[champ.id]}
                                      </p>
                                    )}
                                  </>
                                )}
                                
                                {champ.type === 'select' && 'options' in champ && (
                                  <>
                                    <Select
                                      value={donneesFormulaire[champ.id] || ''}
                                      onValueChange={(value) => handleInputChange(champ.id, value)}
                                    >
                                      <SelectTrigger 
                                        className={`h-11 text-sm shadow-sm ${erreurChamps[champ.id] ? 'border-red-300 focus:ring-red-300 focus:border-red-300' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-300'}`}
                                      >
                                        <SelectValue placeholder="Sélectionnez..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {champ.options?.map((option: string) => (
                                          <SelectItem key={option} value={option} className="text-sm">
                                            {option}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    {erreurChamps[champ.id] && (
                                      <p className="text-xs text-red-600 mt-2 flex items-center">
                                        <span className="bg-red-100 p-0.5 rounded-full mr-1.5">!</span>
                                        {erreurChamps[champ.id]}
                                      </p>
                                    )}
                                  </>
                                )}
                                
                                {/* Description du champ si nécessaire */}
                                {champ.description && !erreurChamps[champ.id] && (
                                  <p className="mt-2 text-xs text-gray-500">{champ.description}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="flex justify-between mt-8 pt-5 border-t border-gray-200">
                          {etapeFormulaire > 0 && (
                            <Button 
                              type="button" 
                              variant="outline"
                              onClick={() => setEtapeFormulaire(etapeFormulaire - 1)}
                              className="text-sm h-11 px-5 font-medium shadow-sm"
                            >
                              <ArrowLeft className="w-4 h-4 mr-2" />
                              Précédent
                            </Button>
                          )}
                          
                          <div className={etapeFormulaire === 0 ? "ml-auto" : ""}>
                            <Button 
                              type="submit"
                              className={`text-sm h-11 px-5 font-medium shadow-sm ${
                                typeSelectionne.formulaire?.champs && 
                                etapeFormulaire === getFormSteps(typeSelectionne.formulaire.champs).length - 1 
                                  ? "bg-green-600 hover:bg-green-700" 
                                  : "bg-blue-600 hover:bg-blue-700"
                              }`}
                            >
                              {typeSelectionne.formulaire?.champs && 
                               etapeFormulaire === getFormSteps(typeSelectionne.formulaire.champs).length - 1 
                                ? 'Terminer' 
                                : 'Suivant'}
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                          </div>
                        </div>
                      </form>
                    </>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Étape 4: Confirmation */}
      {etapeActuelle === 4 && typeSelectionne && (
        <div className="transition-all duration-300 py-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
            <h1 className="text-2xl font-bold text-gray-900">Confirmez votre rendez-vous</h1>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={etapePrecedente} 
              className="h-10 px-4 shadow-sm hover:shadow"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour
            </Button>
          </div>

          <Card className="shadow-md border border-gray-200 overflow-hidden">
            <div className="h-2" style={{ backgroundColor: typeSelectionne.couleur }}></div>
            <CardHeader className="bg-gradient-to-r from-gray-50 to-white pb-4 pt-5 px-6 border-b border-gray-100">
              <CardTitle className="text-xl font-semibold flex items-center">
                <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                Récapitulatif de votre rendez-vous
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-5">
                  <div className="flex items-start p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                    <div className="bg-blue-100 p-2.5 rounded-full mr-4 mt-1">
                      <FileText className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-500 font-medium">Type de rendez-vous</div>
                      <div className="font-semibold text-lg text-gray-800">{typeSelectionne.nom}</div>
                      {typeSelectionne.description && (
                        <div className="text-sm text-gray-600 mt-1 line-clamp-2">{typeSelectionne.description}</div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-start p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                    <div className="bg-indigo-100 p-2.5 rounded-full mr-4 mt-1">
                      <Calendar className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-500 font-medium">Date</div>
                      <div className="font-semibold text-lg text-gray-800">{formatDate(dateSelectionnee)}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                    <div className="bg-purple-100 p-2.5 rounded-full mr-4 mt-1">
                      <Clock className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-500 font-medium">Heure</div>
                      <div className="font-semibold text-lg text-gray-800">
                        {heureSelectionnee}
                        <span className="text-base font-normal text-gray-500 ml-2">({typeSelectionne.duree} minutes)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {Object.keys(formulaireData).length > 0 && (
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-lg border border-blue-100 shadow-sm">
                    <h3 className="font-medium text-blue-800 mb-4 flex items-center text-lg">
                      <CheckSquare className="w-5 h-5 text-green-500 mr-2" />
                      Informations complémentaires
                    </h3>
                    <div className="space-y-3 bg-white p-4 rounded-lg border border-blue-100">
                      {Object.entries(formulaireData).map(([key, field]) => {
                        const fieldData = field as { valeur: any, label: string, type: string };
                        const valeur = fieldData.valeur;
                        const libelle = fieldData.label || key;
                        
                        return (
                          <div key={key} className="flex border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                            <span className="font-medium text-gray-700 text-sm w-1/3">{libelle}:</span> 
                            <span className="text-gray-800 text-sm ml-2">{String(valeur)}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between mt-8 pt-5 border-t border-gray-200">
                <div className="max-w-md">
                  <p className="text-sm text-gray-600">
                    En confirmant ce rendez-vous, vous recevrez un email de confirmation avec tous les détails nécessaires.
                  </p>
                </div>
                <Button
                  onClick={confirmerRendezVous}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 h-12 rounded-md font-medium transition-all duration-200 ease-in-out"
                >
                  {loading ? (
                    <span className="flex items-center">
                      <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                      Confirmation en cours...
                    </span>
                  ) : (
                    <span className="flex items-center">
                      Confirmer le rendez-vous
                      <CheckCircle className="w-5 h-5 ml-2" />
                    </span>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default NouveauRdvPage;
