import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  Calendar, Clock, FileText, CheckCircle, ArrowRight, ArrowLeft, 
  Mail, Phone, CheckSquare, Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import SelecteurCreneau from '@/components/calendrier/SelecteurCreneau.fixed';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import ErrorModal from '@/components/ui/error-modal';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import apiService from '@/services/api.service';

interface TypeRendezVous {
  _id: string;
  nom: string;
  description: string;
  duree: number;
  couleur: string;
  prix: number;
  actif: boolean;
  operateur?: string;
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

interface Operateur {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
}

const PriseRdvSharedLink: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  const [etapeActuelle, setEtapeActuelle] = useState(1);
  const [typesRendezVous, setTypesRendezVous] = useState<TypeRendezVous[]>([]);
  const [typeSelectionne, setTypeSelectionne] = useState<TypeRendezVous | null>(null);
  const [dateSelectionnee, setDateSelectionnee] = useState<string>('');
  const [heureSelectionnee, setHeureSelectionnee] = useState<string>('');
  const [formulaireData, setFormulaireData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [etapeFormulaire, setEtapeFormulaire] = useState(0);
  const [donneesFormulaire, setDonneesFormulaire] = useState<Record<string, any>>({});
  const [erreurChamps, setErreurChamps] = useState<Record<string, string>>({});
  const [errorModalVisible, setErrorModalVisible] = useState<boolean>(false);
  const [errorTitle, setErrorTitle] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [tokenValid, setTokenValid] = useState<boolean>(false);
  const [operateur, setOperateur] = useState<Operateur | null>(null);
  const [tokenErrorMessage, setTokenErrorMessage] = useState<string>("");
  
  // Informations de base du client (à remplir lors de la prise de RDV)
  const [clientInfo, setClientInfo] = useState({
    nom: searchParams.get('nom') || "",
    prenom: searchParams.get('prenom') || "",
    email: searchParams.get('email') || "",
    telephone: searchParams.get('telephone') || "",
  });
  const [clientInfoErrors, setClientInfoErrors] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
  });

  // Vérifier la validité du token et charger les données associées
  useEffect(() => {
    const verifierToken = async () => {
      if (!token) {
        setTokenErrorMessage("Lien de rendez-vous invalide. Veuillez contacter votre opérateur.");
        return;
      }
      
      try {
        setLoading(true);
        const response = await apiService.verifySharedToken(token);
        if (response.success && response.data) {
          setTokenValid(true);
          setOperateur(response.data.operateur);
          // Si des types de RDV sont fournis dans la réponse
          if (response.data.typesRdv) {
            setTypesRendezVous(response.data.typesRdv);
            // Si l'opérateur a seulement un type de rendez-vous, le présélectionner mais rester à l'étape 1
            if (response.data.typesRdv.length === 1) {
              setTypeSelectionne(response.data.typesRdv[0]);
            }
          }
        } else {
          setTokenErrorMessage(response.message || "Lien de rendez-vous invalide ou expiré.");
        }
      } catch (error) {
        setTokenErrorMessage("Erreur lors de la vérification du lien. Veuillez contacter votre opérateur.");
      } finally {
        setLoading(false);
      }
    };
    
    verifierToken();
  }, [token]);

  // Charger les types de rendez-vous si ce n'est pas déjà fait via le token
  useEffect(() => {
    if (tokenValid && typesRendezVous.length === 0 && operateur) {
      chargerTypesRendezVous();
    }
  }, [tokenValid, operateur, typesRendezVous.length]);

  const chargerTypesRendezVous = async () => {
    if (!operateur?._id) return;
    
    try {
      setLoading(true);
      const response = await apiService.getOperateurTypesRdvPublic(operateur._id);
      if (response.success && response.data) {
        setTypesRendezVous(response.data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des types de RDV:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectionnerType = (type: TypeRendezVous) => {
    setTypeSelectionne(type);
    setEtapeActuelle(2);
  };

  const handleClientInfoChange = (field: string, value: string) => {
    setClientInfo(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Effacer l'erreur si l'utilisateur commence à taper
    if (value) {
      setClientInfoErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  };

  const validateClientInfo = () => {
    const errors = {
      nom: "",
      prenom: "",
      email: "",
      telephone: ""
    };
    let isValid = true;
    
    if (!clientInfo.nom.trim()) {
      errors.nom = "Le nom est obligatoire";
      isValid = false;
    }
    
    if (!clientInfo.prenom.trim()) {
      errors.prenom = "Le prénom est obligatoire";
      isValid = false;
    }
    
    if (!clientInfo.email.trim()) {
      errors.email = "L'email est obligatoire";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientInfo.email)) {
      errors.email = "Format d'email invalide";
      isValid = false;
    }
    
    if (!clientInfo.telephone.trim()) {
      errors.telephone = "Le numéro de téléphone est obligatoire";
      isValid = false;
    }
    
    setClientInfoErrors(errors);
    return isValid;
  };

  // Soumettre le formulaire et passer à l'étape de confirmation
  const soumettreFormulaire = (data: Record<string, any>) => {
    setFormulaireData(data);
    setEtapeActuelle(4);
  };

  // Confirmer le rendez-vous final
  const confirmerRendezVous = async () => {
    try {
      setLoading(true);
      
      if (!typeSelectionne || !dateSelectionnee || !heureSelectionnee) {
        throw new Error("Informations de rendez-vous incomplètes. Veuillez sélectionner un type et un créneau.");
      }
      
      // Transformer les données au format attendu par l'API
      const donneesAPourAPI = Object.entries(formulaireData).reduce((acc, [key, field]) => {
        const fieldData = field as { valeur: any, label: string, type: string };
        acc[key] = fieldData.valeur;
        return acc;
      }, {} as Record<string, any>);
      
      // Créer le corps de la requête
      const dateHeureStr = `${dateSelectionnee}T${heureSelectionnee}`;
      
      const rdvData = {
        typeRendezVous: typeSelectionne._id, // Changer typeRdvId en typeRendezVous pour correspondre au modèle backend
        dateHeure: new Date(dateHeureStr),
        duree: typeSelectionne.duree,
        operateur: operateur?._id,
        token: token, // Le token du lien partageable
        informationsClient: {
          nom: clientInfo.nom,
          prenom: clientInfo.prenom,
          email: clientInfo.email,
          telephone: clientInfo.telephone
        },
        formulaireReponses: donneesAPourAPI,
      };
      
      // Appel à l'API pour créer le rendez-vous
      const response = await apiService.createSharedLinkAppointment(rdvData);
      
      if (response.success) {
        // Rediriger vers une page de confirmation
        // Récupérer l'ID du rendez-vous créé depuis la structure correcte de la réponse
        const rdvId = response.data?.rendezVous?._id || "undefined";
        
        navigate(`/confirmation-rdv/${rdvId}`, {
          state: {
            message: 'Rendez-vous confirmé avec succès! Un compte a été créé automatiquement pour vous et les détails ont été envoyés à votre adresse email.',
            rdvDetails: response.data?.rendezVous || response.data,
            clientInfo: clientInfo
          }
        });
      } else {
        setErrorTitle("Erreur de traitement");
        setErrorMessage(response.message || 'Erreur lors de la création du rendez-vous.');
        setErrorModalVisible(true);
      }
    } catch (error: any) {
      console.error("Erreur lors de la confirmation du rendez-vous:", error);
      
      // Gérer spécifiquement l'erreur 409 Conflict pour les rendez-vous dupliqués
      if (error.statusCode === 409) {
        setErrorTitle("Rendez-vous non disponible");
        setErrorMessage(error.message || "Ce créneau n'est plus disponible.");
        setErrorModalVisible(true);
        return;
      }
      
      setErrorTitle("Erreur technique");
      setErrorMessage(error.message || "Une erreur est survenue lors de la création du rendez-vous.");
      setErrorModalVisible(true);
    } finally {
      setLoading(false);
    }
  };
  
  // Fonction pour gérer la mise à jour des champs du formulaire
  const handleInputChange = (fieldId: string, value: string) => {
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
    
    return !erreurTrouvee;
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
    // Réinitialiser l'étape du formulaire si on revient à l'étape 2
    if (etapeActuelle === 3) setEtapeFormulaire(0);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  if (tokenErrorMessage) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-lg mx-auto">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mb-6">
            <Info className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-red-800 mb-2">Lien invalide</h1>
          <p className="text-red-600 mb-6">{tokenErrorMessage}</p>
          <Button
            variant="outline"
            onClick={() => window.location.href = '/'}
            className="mt-2"
          >
            Retourner à l'accueil
          </Button>
        </div>
      </div>
    );
  }

  if (loading && etapeActuelle === 1) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-8 py-8">
      {/* Modal d'erreur */}
      <ErrorModal
        isOpen={errorModalVisible}
        onClose={() => setErrorModalVisible(false)}
        title={errorTitle}
        message={errorMessage}
      />
      
      {/* En-tête avec informations de l'opérateur */}
      {operateur && (
        <div className="mb-8">
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Prendre rendez-vous</h1>
                <p className="text-gray-600 mt-1">
                  Avec {operateur.prenom} {operateur.nom}
                </p>
              </div>
              {/* Contact de l'opérateur */}
              <div className="flex flex-col gap-1 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span>{operateur.email}</span>
                </div>
                {operateur.telephone && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span>{operateur.telephone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      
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
          <div className="relative flex items-center justify-between lg:justify-around">
            {[1, 2, 3, 4].map((etape) => (
              <div key={etape} className="flex flex-col items-center w-1/4">
                <div className={`
                  w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center text-sm lg:text-base font-medium
                  transition-all duration-300 ease-in-out z-10 shadow-md
                  ${etapeActuelle === etape 
                    ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white ring-4 ring-blue-100' 
                    : etapeActuelle > etape 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' 
                      : 'bg-white text-gray-500 border border-gray-300'}
                `}>
                  {etapeActuelle > etape ? <CheckCircle className="w-5 h-5 lg:w-6 lg:h-6" /> : etape}
                </div>
                <div className="mt-3 text-sm lg:text-base font-medium text-center">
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
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 text-center">Choisissez votre type de rendez-vous</h1>
          <p className="text-sm sm:text-base text-gray-500 text-center mb-6 sm:mb-8 max-w-xl mx-auto">Sélectionnez le service qui correspond à vos besoins pour commencer votre réservation</p>
          
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>
            </div>
          ) : typesRendezVous.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 sm:py-16 px-4 bg-gray-50 rounded-xl border border-gray-200 shadow-sm">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-2 text-center">Aucun rendez-vous disponible actuellement</h2>
              <p className="text-sm sm:text-base text-gray-600 text-center max-w-lg mb-4 sm:mb-6">
                Nous sommes désolés, mais il n'y a aucun type de rendez-vous disponible pour le moment. 
                Veuillez réessayer ultérieurement ou contacter directement l'opérateur pour plus d'informations.
              </p>
              <Button 
                variant="outline" 
                onClick={() => window.location.href = '/'}
                className="bg-white hover:bg-blue-50"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour à l'accueil
              </Button>
            </div>
          ) : typesRendezVous.length === 1 && typeSelectionne ? (
            <div className="flex flex-col items-center justify-center py-6 sm:py-8 px-3 sm:px-4 bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="mb-4 sm:mb-6 w-full max-w-lg">
                <Card className="overflow-hidden border-2 border-blue-200 shadow-md">
                  <div className="h-2" style={{ backgroundColor: typeSelectionne.couleur }}></div>
                  <CardHeader className="p-3 sm:p-5 pb-2 sm:pb-3 bg-blue-50">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg sm:text-xl font-semibold text-blue-800">{typeSelectionne.nom}</CardTitle>
                      <Badge 
                        variant="outline" 
                        className="text-xs sm:text-sm font-medium"
                        style={{ backgroundColor: `${typeSelectionne.couleur}25`, color: typeSelectionne.couleur, borderColor: `${typeSelectionne.couleur}50` }}
                      >
                        {typeSelectionne.duree} min
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 sm:p-5">
                    <p className="text-sm sm:text-base text-gray-700 mb-3 sm:mb-4">{typeSelectionne.description}</p>
                    <div className="flex items-center justify-between text-xs sm:text-sm mt-3 sm:mt-4">
                      <div className="flex items-center gap-1 sm:gap-2 bg-green-50 text-green-700 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-full">
                        <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
                        <span className="font-medium">Pré-sélectionné pour vous</span>
                      </div>
                      {typeSelectionne.prix > 0 && (
                        <Badge className="bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 px-2 sm:px-3 py-0.5 sm:py-1 font-medium text-xs sm:text-sm">
                          {typeSelectionne.prix}€
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Button 
                onClick={() => setEtapeActuelle(2)} 
                className="mt-3 sm:mt-4 px-4 sm:px-6 py-2 sm:py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md shadow-sm transition-all duration-200 flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
              >
                Continuer avec ce type de rendez-vous
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
              </Button>
              
              <div className="mt-3 sm:mt-4 text-center text-gray-500 text-xs sm:text-sm">
                Ce type de rendez-vous a été présélectionné basé sur le lien que vous avez suivi.
              </div>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {typesRendezVous.filter(type => type.actif === true).map((type) => (
                <div
                  key={type._id}
                  onClick={() => selectionnerType(type)}
                  className="p-6 border rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div 
                        className="w-6 h-6 rounded-full"
                        style={{ backgroundColor: type.couleur }}
                      />
                      <div>
                        <h3 className="font-medium text-lg xl:text-xl">{type.nom}</h3>
                        <p className="text-sm xl:text-base text-gray-600">{type.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 text-sm xl:text-base text-gray-500">
                      <Clock className="w-5 h-5 xl:w-6 xl:h-6" />
                      <span>{type.duree} min</span>
                      <ArrowRight className="w-5 h-5 xl:w-6 xl:h-6" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Étape 2: Sélection du créneau */}
      {etapeActuelle === 2 && typeSelectionne && (
        <div className="transition-all duration-300 py-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-3 sm:gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Choisissez un créneau
              </h1>
              <p className="text-sm sm:text-base text-gray-500 mt-1 flex items-center">
                <span className="mr-2">Pour votre rendez-vous :</span> 
                <Badge className="font-medium px-2 py-0.5 sm:px-2.5 sm:py-1 text-xs sm:text-sm" style={{ backgroundColor: `${typeSelectionne.couleur}25`, color: typeSelectionne.couleur, borderColor: `${typeSelectionne.couleur}50` }}>
                  {typeSelectionne.nom}
                </Badge>
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={etapePrecedente} 
              className="h-9 sm:h-10 px-3 sm:px-4 shadow-sm hover:shadow"
            >
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              Retour aux types
            </Button>
          </div>

          <Card className="shadow-md border border-gray-200 overflow-hidden mb-4 sm:mb-6 bg-white">
            <div className="h-1 sm:h-2" style={{ backgroundColor: typeSelectionne.couleur }}></div>
            <CardContent className="p-0">
              <div className="p-4 sm:p-5 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mr-2 sm:mr-3">
                      <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div>
                      <h3 className="font-medium text-sm sm:text-base">Durée de la séance</h3>
                      <p className="text-xs sm:text-sm text-gray-600">{typeSelectionne.duree} minutes</p>
                    </div>
                  </div>
                  
                  {typeSelectionne.prix > 0 && (
                    <div className="flex items-center bg-green-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-green-100">
                      <span className="font-medium text-xs sm:text-sm text-green-700">{typeSelectionne.prix}€</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="p-3 sm:p-4">
                <div className="bg-white rounded-lg">
                  <SelecteurCreneau
                    typeRdv={typeSelectionne._id}
                    dateSelectionnee={dateSelectionnee ? new Date(dateSelectionnee) : undefined}
                    onCreneauSelect={(creneau: { id: string, date: Date, heure: string, disponible: boolean, duree: number }) => {
                      // Clé locale "YYYY-MM-DD"
                      const d = creneau.date;
                      const y = d.getFullYear();
                      const m = String(d.getMonth() + 1).padStart(2, '0');
                      const dd = String(d.getDate()).padStart(2, '0');
                      const jourLocal = `${y}-${m}-${dd}`;

                      setDateSelectionnee(jourLocal);
                      setHeureSelectionnee(creneau.heure);
                      
                      // Passer à l'étape des informations client
                      setEtapeActuelle(3);
                    }}
                    creneauSelectionne={
                      dateSelectionnee && heureSelectionnee
                        ? { 
                            id: '', 
                            date: new Date(dateSelectionnee), 
                            heure: heureSelectionnee, 
                            disponible: true, 
                            duree: typeSelectionne.duree,
                            operateur: operateur?._id || ''
                          }
                        : undefined
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bandeau informatif */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 sm:p-4 rounded-lg border border-blue-100 flex items-start shadow-sm">
            <div className="text-blue-600 mr-2 sm:mr-3 mt-0.5">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="text-blue-800 font-medium text-sm sm:text-base">Comment choisir un créneau</h3>
              <p className="text-blue-700 text-xs sm:text-sm mt-1">
                Sélectionnez d'abord une date dans le calendrier, puis choisissez un horaire disponible parmi ceux proposés.
                Les créneaux affichés sont garantis disponibles en temps réel.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Étape 3: Informations du client et formulaire */}
      {etapeActuelle === 3 && typeSelectionne && (
        <div className="transition-all duration-300 py-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-3 sm:gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Vos informations</h1>
              <p className="text-sm sm:text-base text-gray-500 mt-1 flex items-center gap-1">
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
              className="h-9 sm:h-10 px-3 sm:px-4 shadow-sm hover:shadow"
            >
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              Retour au calendrier
            </Button>
          </div>

          <Alert className="mb-4 sm:mb-6 bg-blue-50 border-blue-200">
            <Info className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
            <AlertTitle className="text-blue-800 text-sm sm:text-base">Important à savoir</AlertTitle>
            <AlertDescription className="text-blue-700 text-xs sm:text-sm">
              En confirmant votre rendez-vous, un compte sera automatiquement créé pour vous avec les informations fournies.
              Vous recevrez vos identifiants par email, et le mot de passe par défaut sera "client123".
            </AlertDescription>
          </Alert>

          <Card className="shadow-md border border-gray-200 overflow-hidden mb-4 sm:mb-6">
            <div className="h-1 sm:h-2" style={{ backgroundColor: typeSelectionne.couleur }}></div>
            <CardHeader className="pb-1 sm:pb-2">
              <CardTitle className="text-base sm:text-lg">Vos informations personnelles</CardTitle>
              <CardDescription className="text-sm sm:text-base">
                Ces informations seront utilisées pour créer votre compte et vous contacter concernant votre rendez-vous.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2">
                <div className="space-y-1 sm:space-y-2">
                  <Label htmlFor="prenom" className="text-sm sm:text-base">
                    Prénom <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="prenom"
                    value={clientInfo.prenom}
                    onChange={(e) => handleClientInfoChange('prenom', e.target.value)}
                    placeholder="Votre prénom"
                    className={clientInfoErrors.prenom ? "border-red-300" : ""}
                  />
                  {clientInfoErrors.prenom && (
                    <p className="text-xs sm:text-sm text-red-600">{clientInfoErrors.prenom}</p>
                  )}
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <Label htmlFor="nom" className="text-sm sm:text-base">
                    Nom <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="nom"
                    value={clientInfo.nom}
                    onChange={(e) => handleClientInfoChange('nom', e.target.value)}
                    placeholder="Votre nom"
                    className={clientInfoErrors.nom ? "border-red-300" : ""}
                  />
                  {clientInfoErrors.nom && (
                    <p className="text-xs sm:text-sm text-red-600">{clientInfoErrors.nom}</p>
                  )}
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <Label htmlFor="email" className="text-sm sm:text-base">
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={clientInfo.email}
                    onChange={(e) => handleClientInfoChange('email', e.target.value)}
                    placeholder="votre.email@exemple.com"
                    className={clientInfoErrors.email ? "border-red-300" : ""}
                  />
                  {clientInfoErrors.email && (
                    <p className="text-xs sm:text-sm text-red-600">{clientInfoErrors.email}</p>
                  )}
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <Label htmlFor="telephone" className="text-sm sm:text-base">
                    Téléphone <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="telephone"
                    value={clientInfo.telephone}
                    onChange={(e) => handleClientInfoChange('telephone', e.target.value)}
                    placeholder="06 12 34 56 78"
                    className={clientInfoErrors.telephone ? "border-red-300" : ""}
                  />
                  {clientInfoErrors.telephone && (
                    <p className="text-xs sm:text-sm text-red-600">{clientInfoErrors.telephone}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Formulaire supplémentaire si nécessaire */}
          {typeSelectionne.formulaire?.champs && typeSelectionne.formulaire.champs.length > 0 && (
            <Card className="shadow-md border border-gray-200 overflow-hidden mb-4 sm:mb-6">
              <div className="h-1 sm:h-2" style={{ backgroundColor: typeSelectionne.couleur }}></div>
              <CardHeader className="pb-1 sm:pb-2">
                <CardTitle className="text-base sm:text-lg">Informations complémentaires</CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  Ces informations aideront à préparer votre rendez-vous.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 sm:space-y-5">
                  {typeSelectionne.formulaire.champs.map((champ) => (
                    <div key={champ.id} className="bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200">
                      <Label htmlFor={champ.id} className="block text-sm sm:text-base font-medium mb-1 sm:mb-2">
                        {champ.label}
                        {champ.requis && <span className="text-red-500 ml-0.5">*</span>}
                      </Label>
                      
                      {champ.type === 'text' && (
                        <Input
                          id={champ.id}
                          value={donneesFormulaire[champ.id] || ''}
                          onChange={(e) => handleInputChange(champ.id, e.target.value)}
                          placeholder={champ.placeholder}
                          className={erreurChamps[champ.id] ? "border-red-300" : ""}
                        />
                      )}
                      
                      {champ.type === 'textarea' && (
                        <Textarea
                          id={champ.id}
                          value={donneesFormulaire[champ.id] || ''}
                          onChange={(e) => handleInputChange(champ.id, e.target.value)}
                          placeholder={champ.placeholder}
                          className={erreurChamps[champ.id] ? "border-red-300" : ""}
                        />
                      )}
                      
                      {champ.type === 'select' && (
                        <Select
                          value={donneesFormulaire[champ.id] || ''}
                          onValueChange={(value) => handleInputChange(champ.id, value)}
                        >
                          <SelectTrigger className={erreurChamps[champ.id] ? "border-red-300" : ""}>
                            <SelectValue placeholder="Sélectionnez..." />
                          </SelectTrigger>
                          <SelectContent>
                            {champ.options?.map((option) => (
                              <SelectItem key={option} value={option} className="text-sm sm:text-base">
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      
                      {erreurChamps[champ.id] && (
                        <p className="text-xs sm:text-sm text-red-600 mt-1">{erreurChamps[champ.id]}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-between mt-6 sm:mt-8">
            <Button 
              variant="outline"
              onClick={etapePrecedente}
              className="shadow-sm text-sm sm:text-base"
            >
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              Retour
            </Button>
            <Button 
              onClick={() => {
                // Valider les informations du client
                if (!validateClientInfo()) {
                  return;
                }
                
                // Valider le formulaire complémentaire si présent
                if (typeSelectionne.formulaire?.champs && typeSelectionne.formulaire.champs.length > 0) {
                  if (!validerChampsRequis()) {
                    return;
                  }
                }
                
                // Formater les données du formulaire complémentaire
                const formattedData: Record<string, any> = {};
                if (typeSelectionne.formulaire?.champs) {
                  typeSelectionne.formulaire.champs.forEach(champ => {
                    if (donneesFormulaire[champ.id] !== undefined) {
                      formattedData[champ.id] = {
                        valeur: donneesFormulaire[champ.id],
                        label: champ.label,
                        type: champ.type
                      };
                    }
                  });
                }
                
                // Passer à l'étape de confirmation
                soumettreFormulaire(formattedData);
              }}
              className="bg-blue-600 hover:bg-blue-700 shadow-sm text-sm sm:text-base"
            >
              Continuer
              <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1 sm:ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* Étape 4: Confirmation */}
      {etapeActuelle === 4 && typeSelectionne && (
        <div className="transition-all duration-300 py-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-3 sm:gap-4">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Confirmez votre rendez-vous</h1>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={etapePrecedente} 
              className="h-9 sm:h-10 px-3 sm:px-4 shadow-sm hover:shadow"
            >
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              Retour
            </Button>
          </div>

          <Card className="shadow-md border border-gray-200 overflow-hidden mb-4 sm:mb-6">
            <div className="h-1 sm:h-2" style={{ backgroundColor: typeSelectionne.couleur }}></div>
            <CardHeader className="bg-gradient-to-r from-gray-50 to-white pb-3 sm:pb-4 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-gray-100">
              <CardTitle className="text-base sm:text-xl font-semibold flex items-center">
                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 mr-2" />
                Récapitulatif de votre rendez-vous
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2">
                <div className="space-y-4 sm:space-y-5">
                  <div className="flex items-start p-3 sm:p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                    <div className="bg-blue-100 p-2 rounded-full mr-3 sm:mr-4 mt-0.5">
                      <FileText className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm text-gray-500 font-medium">Type de rendez-vous</div>
                      <div className="font-semibold text-sm sm:text-lg text-gray-800">{typeSelectionne.nom}</div>
                      {typeSelectionne.description && (
                        <div className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2">{typeSelectionne.description}</div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-start p-3 sm:p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                    <div className="bg-indigo-100 p-2 rounded-full mr-3 sm:mr-4 mt-0.5">
                      <Calendar className="w-4 h-4 sm:w-6 sm:h-6 text-indigo-600" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm text-gray-500 font-medium">Date</div>
                      <div className="font-semibold text-sm sm:text-lg text-gray-800">{formatDate(dateSelectionnee)}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start p-3 sm:p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                    <div className="bg-purple-100 p-2 rounded-full mr-3 sm:mr-4 mt-0.5">
                      <Clock className="w-4 h-4 sm:w-6 sm:h-6 text-purple-600" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm text-gray-500 font-medium">Heure</div>
                      <div className="font-semibold text-sm sm:text-lg text-gray-800">
                        {heureSelectionnee}
                        <span className="text-xs sm:text-base font-normal text-gray-500 ml-1 sm:ml-2">({typeSelectionne.duree} minutes)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 sm:space-y-5">
                  <div className="bg-blue-50 p-3 sm:p-5 rounded-lg border border-blue-100">
                    <h3 className="font-medium text-blue-800 mb-2 sm:mb-3 text-sm sm:text-base">Informations personnelles</h3>
                    <div className="space-y-2 bg-white p-3 sm:p-4 rounded-lg border border-blue-100">
                      <div className="flex border-b border-gray-100 pb-2">
                        <span className="font-medium text-gray-700 text-xs sm:text-sm w-1/3">Nom:</span> 
                        <span className="text-gray-800 text-xs sm:text-sm ml-2">{clientInfo.nom}</span>
                      </div>
                      <div className="flex border-b border-gray-100 pb-2">
                        <span className="font-medium text-gray-700 text-xs sm:text-sm w-1/3">Prénom:</span> 
                        <span className="text-gray-800 text-xs sm:text-sm ml-2">{clientInfo.prenom}</span>
                      </div>
                      <div className="flex border-b border-gray-100 pb-2">
                        <span className="font-medium text-gray-700 text-xs sm:text-sm w-1/3">Email:</span> 
                        <span className="text-gray-800 text-xs sm:text-sm ml-2">{clientInfo.email}</span>
                      </div>
                      <div className="flex">
                        <span className="font-medium text-gray-700 text-xs sm:text-sm w-1/3">Téléphone:</span> 
                        <span className="text-gray-800 text-xs sm:text-sm ml-2">{clientInfo.telephone}</span>
                      </div>
                    </div>
                  </div>

                  {Object.keys(formulaireData).length > 0 && (
                    <div className="bg-green-50 p-3 sm:p-5 rounded-lg border border-green-100">
                      <h3 className="font-medium text-green-800 mb-2 sm:mb-3 flex items-center text-sm sm:text-base">
                        <CheckSquare className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 mr-2" />
                        Informations complémentaires
                      </h3>
                      <div className="space-y-2 bg-white p-3 sm:p-4 rounded-lg border border-green-100">
                        {Object.entries(formulaireData).map(([key, field]) => {
                          const fieldData = field as { valeur: any, label: string, type: string };
                          const valeur = fieldData.valeur;
                          const libelle = fieldData.label || key;
                          
                          return (
                            <div key={key} className="flex border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                              <span className="font-medium text-gray-700 text-xs sm:text-sm w-1/3">{libelle}:</span> 
                              <span className="text-gray-800 text-xs sm:text-sm ml-2">{String(valeur)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <Separator className="my-4 sm:my-6" />

              <div className="bg-blue-50 p-3 sm:p-4 rounded-lg border border-blue-100 mb-4 sm:mb-6">
                <div className="flex items-start">
                  <Info className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 mr-2 sm:mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="text-blue-800 font-medium text-sm sm:text-base">Création de compte</h3>
                    <p className="text-blue-700 text-xs sm:text-sm mt-1">
                      En confirmant ce rendez-vous, un compte sera automatiquement créé pour vous avec les informations fournies.
                      <br />Vous recevrez un email contenant vos identifiants de connexion. 
                      Le mot de passe par défaut sera <span className="font-semibold">client123</span>, que vous pourrez modifier après votre première connexion.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between mt-4 sm:mt-6">
                <div className="max-w-md">
                  <p className="text-xs sm:text-sm text-gray-600">
                    En confirmant ce rendez-vous, vous recevrez un email de confirmation avec tous les détails nécessaires.
                  </p>
                </div>
                <Button
                  onClick={confirmerRendezVous}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 sm:px-6 py-2 h-10 sm:h-12 rounded-md font-medium transition-all duration-200 ease-in-out text-sm sm:text-base"
                >
                  {loading ? (
                    <span className="flex items-center">
                      <div className="animate-spin w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                      Confirmation en cours...
                    </span>
                  ) : (
                    <span className="flex items-center">
                      Confirmer le rendez-vous
                      <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 ml-1 sm:ml-2" />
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

export default PriseRdvSharedLink;
