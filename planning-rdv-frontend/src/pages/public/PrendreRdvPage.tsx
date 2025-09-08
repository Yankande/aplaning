import React, { useState, useEffect } from 'react';
import apiService from '@/services/api.service';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar, Clock, User, ArrowRight, CheckCircle } from 'lucide-react';

// Interface pour les réponses API
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  total?: number;
  [key: string]: any;
}

interface TypeRendezVous {
  _id: string;
  nom: string;
  description: string;
  duree: number;
  couleur: string;
  actif: boolean;
  formulaireId?: string;
}

interface Creneau {
  _id: string;
  dateDebut: string;
  dateFin: string;
  disponible: boolean;
}

interface FormData {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  typeRdvId: string;
  creneauId: string;
  notes: string;
}

const PrendreRdvPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [typesRendezVous, setTypesRendezVous] = useState<TypeRendezVous[]>([]);
  const [creneauxDisponibles, setCreneauxDisponibles] = useState<Creneau[]>([]);
  const [selectedType, setSelectedType] = useState<TypeRendezVous | null>(null);
  // Formulaire par défaut si aucun n'est trouvé
  const defaultForm = {
    _id: "default-form",
    nom: "Informations sur votre rendez-vous",
    description: "Merci de fournir les informations suivantes pour compléter votre réservation",
    champs: [
      {
        nom: "message",
        type: "textarea",
        label: "Message ou notes pour votre rendez-vous",
        obligatoire: false,
        placeholder: "Ajoutez des détails ou questions concernant votre rendez-vous..."
      },
      {
        nom: "raison",
        type: "text",
        label: "Motif du rendez-vous",
        obligatoire: true,
        placeholder: "Précisez la raison principale de votre visite"
      }
    ],
    actif: true
  };
  
  const [formulaireDynamique, setFormulaireDynamique] = useState<any>(defaultForm);
  const [formData, setFormData] = useState<FormData>({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    typeRdvId: '',
    creneauId: '',
    notes: ''
  });
  const [champsDynamiques, setChampsDynamiques] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchTypesRendezVous();
  }, []);

  const fetchTypesRendezVous = async () => {
    try {
      const res = await apiService.getTypesRdv() as ApiResponse<TypeRendezVous[]>;
      const types = res?.data || [];
      setTypesRendezVous(types);
    } catch (error) {
      console.error('Erreur lors du chargement des types de RDV:', error);
      setTypesRendezVous([]);
    }
  };

  const fetchCreneaux = async (typeId: string) => {
    try {
      setIsLoading(true);
      const today = new Date().toISOString().split('T')[0];
      const res = await apiService.get(`/rdv/creneaux-disponibles?typeRdv=${typeId}&date=${today}`) as ApiResponse<Creneau[]>;
      const creneaux = res?.data || [];
      setCreneauxDisponibles(creneaux);
    } catch (error) {
      console.error('Erreur lors du chargement des créneaux:', error);
      setCreneauxDisponibles([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTypeSelection = (type: TypeRendezVous) => {
    setSelectedType(type);
    setFormData(prev => ({ ...prev, typeRdvId: type._id }));
    fetchCreneaux(type._id);
    setStep(2);
  };

  const handleCreneauSelection = async (creneauId: string) => {
    setFormData(prev => ({ ...prev, creneauId }));
    console.log(`Créneau sélectionné: ${creneauId}`);
    
    // Récupérer le formulaire associé au créneau sélectionné
    try {
      setIsLoading(true);
      console.log(`[DIAG] ÉTAPE 1: Tentative d'appel API pour-creneau: /formulaires/pour-creneau/${creneauId}`);
      
      // Essayer d'abord de récupérer depuis l'API pour-creneau
      try {
        const res = await apiService.get(`/formulaires/pour-creneau/${creneauId}`) as ApiResponse;
        console.log("[DIAG] ÉTAPE 1 Résultat:", res?.success ? "SUCCÈS" : "ÉCHEC", 
          "Status:", res?.status, "Data exists:", !!res?.data);
        
        if (res && res.success && res.data) {
          console.log("[DIAG] ÉTAPE 1 SUCCÈS - Formulaire trouvé via créneau");
          setFormulaireDynamique(res.data);
          // Passer à l'étape 3 (informations/formulaire)
          setStep(3);
          setIsLoading(false);
          return; // Sortir de la fonction car nous avons déjà trouvé le formulaire
        } else {
          console.log("[DIAG] ÉTAPE 1 ÉCHEC - Aucun formulaire via créneau");
        }
      } catch (creneauError) {
        console.error("[DIAG] ÉTAPE 1 ERREUR:", creneauError);
      }
      
      // ÉTAPE 2: Essayer via le type de rendez-vous
      console.log("[DIAG] ÉTAPE 2: Tentative via type RDV");
      if (selectedType && selectedType.formulaireId) {
        console.log(`[DIAG] ÉTAPE 2 - Type RDV a formulaireId: ${selectedType.formulaireId}`);
        try {
          const formRes = await apiService.get(`/formulaires/${selectedType.formulaireId}`) as ApiResponse;
          console.log("[DIAG] ÉTAPE 2 Résultat:", formRes?.success ? "SUCCÈS" : "ÉCHEC");
          
          if (formRes && formRes.success && formRes.data) {
            console.log("[DIAG] ÉTAPE 2 SUCCÈS - Formulaire trouvé via type RDV");
            setFormulaireDynamique(formRes.data);
            // Passer à l'étape 3 (informations/formulaire)
            setStep(3);
            setIsLoading(false);
            return;
          } else {
            console.log("[DIAG] ÉTAPE 2 ÉCHEC - Aucun formulaire via type RDV");
          }
        } catch (formError) {
          console.error("[DIAG] ÉTAPE 2 ERREUR:", formError);
        }
      } else {
        console.log("[DIAG] ÉTAPE 2 IGNORÉE - Type RDV n'a pas de formulaireId");
      }
      
      // ÉTAPE 3: Utiliser le formulaire par défaut défini au niveau des états
      console.log("[DIAG] ÉTAPE 3: Utilisation du formulaire par défaut prédéfini");
      // Pas besoin de setFormulaireDynamique car on a déjà initialisé l'état avec defaultForm
      
      // Passer à l'étape suivante dans tous les cas
      console.log("[DIAG] Passage à l'étape 3 (formulaire)");
      setStep(3);
    } catch (error) {
      console.error("[DIAG] Erreur générale:", error);
      // En cas d'erreur, passer quand même à l'étape 3
      setStep(3);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Effacer l'erreur pour ce champ
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
  
  const handleDynamicInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setChampsDynamiques(prev => ({ ...prev, [name]: value }));
    
    // Effacer l'erreur pour ce champ
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    console.log("[VALIDATION] Début validation du formulaire");

    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!formData.prenom.trim()) newErrors.prenom = 'Le prénom est requis';
    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    if (!formData.telephone.trim()) {
      newErrors.telephone = 'Le téléphone est requis';
    } else if (!/^[0-9+\-\s()]{8,}$/.test(formData.telephone)) {
      newErrors.telephone = 'Numéro de téléphone invalide';
    }
    
    // Valider les champs du formulaire dynamique si présent
    if (formulaireDynamique && formulaireDynamique.champs) {
      console.log("[VALIDATION] Validation des champs dynamiques:", formulaireDynamique.champs.length);
      formulaireDynamique.champs.forEach((champ: any) => {
        if (champ.obligatoire && !champsDynamiques[champ.nom]) {
          newErrors[champ.nom] = `Le champ ${champ.label} est requis`;
        }
      });
    }
    
    // Si pas de champ dynamique, vérifier au moins le champ forcé "raison_rdv"
    if ((!formulaireDynamique || !formulaireDynamique.champs || formulaireDynamique.champs.length === 0)) {
      console.log("[VALIDATION] Validation du champ forcé raison_rdv:", !!champsDynamiques["raison_rdv"]);
      if (!champsDynamiques["raison_rdv"]) {
        newErrors["raison_rdv"] = "Le motif du rendez-vous est requis";
      }
    }

    console.log("[VALIDATION] Erreurs trouvées:", Object.keys(newErrors).length, newErrors);
    // IMPORTANT: Il faut mettre à jour les erreurs AVANT de retourner le résultat
    setErrors(newErrors);
    
    // Retourne true si aucune erreur, false sinon
    const isValid = Object.keys(newErrors).length === 0;
    console.log("[VALIDATION] Formulaire valide:", isValid);
    return isValid;
  };

  const handleSubmit = async () => {
    console.log("[SUBMIT] Validation du formulaire...");
    const isValid = validateForm();
    console.log("[SUBMIT] Résultat validation:", isValid ? "VALIDE" : "INVALIDE", "Erreurs:", Object.keys(errors).length);
    
    if (!isValid) {
      console.log("[SUBMIT] Formulaire invalide - Arrêt de la soumission");
      return; // Sortir de la fonction si le formulaire n'est pas valide
    }

    try {
      console.log("[SUBMIT] Formulaire valide - Début de la soumission");
      setIsLoading(true);
      
      // Créer l'objet complet avec les données standard et les champs dynamiques
      const rdvData = {
        ...formData,
        champsDynamiques,
        dateRdv: creneauxDisponibles.find(c => c._id === formData.creneauId)?.dateDebut,
        statut: 'confirme',
        formulaireId: formulaireDynamique?._id
      };

      console.log('[SUBMIT] Création du RDV avec formulaire:', rdvData);
      
      // Appel API réel pour créer le rendez-vous
      const response = await apiService.post('/rdv/reserver', rdvData) as ApiResponse;
      
      if (response && response.success) {
        console.log('[SUBMIT] Rendez-vous créé avec succès:', response.data);
        setStep(4); // Étape de confirmation uniquement en cas de succès
      } else {
        console.error('[SUBMIT] Erreur lors de la création du RDV:', response?.message || 'Erreur inconnue');
        setErrors(prev => ({ ...prev, general: response?.message || 'Une erreur est survenue' }));
        // On reste sur l'étape 3 en cas d'erreur, pas besoin de setStep(3) explicitement
      }
    } catch (error) {
      console.error('[SUBMIT] Exception lors de la création du RDV:', error);
      setErrors(prev => ({ ...prev, general: 'Une erreur est survenue lors de la prise de rendez-vous' }));
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const selectedCreneau = creneauxDisponibles.find(c => c._id === formData.creneauId);

  return (
  <div className="min-h-screen w-full h-full bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col m-0 p-0">
      <div className="max-w-4xl mx-auto px-4">
        {/* En-tête avec progression */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Prendre un rendez-vous</h1>
          <div className="flex items-center justify-center space-x-4">
            {[1, 2, 3, 4].map((stepNumber) => (
              <React.Fragment key={stepNumber}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= stepNumber 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step > stepNumber ? <CheckCircle className="w-5 h-5" /> : stepNumber}
                </div>
                {stepNumber < 4 && (
                  <div className={`w-12 h-0.5 ${
                    step > stepNumber ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
          <div className="flex justify-center space-x-8 mt-2 text-sm text-gray-600">
            <span className={step >= 1 ? 'text-blue-600' : ''}>Type de RDV</span>
            <span className={step >= 2 ? 'text-blue-600' : ''}>Créneaux</span>
            <span className={step >= 3 ? 'text-blue-600' : ''}>Formulaire</span>
            <span className={step >= 4 ? 'text-blue-600' : ''}>Confirmation</span>
          </div>
        </div>

        {/* Étape 1: Sélection du type de RDV */}
        {step === 1 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Choisissez le type de rendez-vous
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {typesRendezVous.map((type) => (
                    <div
                      key={type._id}
                      onClick={() => handleTypeSelection(type)}
                      className="p-4 border rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: type.couleur }}
                          />
                          <div>
                            <h3 className="font-medium">{type.nom}</h3>
                            <p className="text-sm text-gray-600">{type.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Clock className="w-4 h-4" />
                          <span>{type.duree} min</span>
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Étape 2: Sélection du créneau */}
        {step === 2 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="w-5 h-5 mr-2" />
                  Choisissez un créneau pour "{selectedType?.nom}"
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">Chargement des créneaux...</div>
                ) : (
                  <div className="grid gap-3">
                    {creneauxDisponibles.map((creneau) => (
                      <div
                        key={creneau._id}
                        onClick={() => handleCreneauSelection(creneau._id)}
                        className="p-4 border rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{formatDate(creneau.dateDebut)}</p>
                            <p className="text-sm text-gray-600">
                              {formatTime(creneau.dateDebut)} - {formatTime(creneau.dateFin)}
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setStep(1)}
                  >
                    Retour
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Étape 3: Informations personnelles et formulaire dynamique */}
        {step === 3 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Vos informations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Débogage visible en haut de la page */}
                <div className="bg-red-100 p-3 mb-4 rounded-md border border-red-300">
                  <h4 className="text-md font-bold text-red-800">ÉTAPE 3: FORMULAIRE D'INFORMATIONS</h4>
                  <p className="text-sm text-red-700 font-semibold">
                    Veuillez remplir ce formulaire avant de confirmer votre rendez-vous.
                  </p>
                  <p className="text-xs text-gray-700 mt-2">
                    Étape actuelle: {step}/4 | Type RDV ID: {formData.typeRdvId} | Créneau ID: {formData.creneauId}
                  </p>
                  {(() => {
                    console.log("[DEBUG RENDER] État du formulaire dynamique:", 
                      JSON.stringify({
                        formulaireDynamique,
                        hasFormulaire: !!formulaireDynamique,
                        hasChamps: formulaireDynamique && formulaireDynamique.champs && formulaireDynamique.champs.length > 0,
                        champsCount: formulaireDynamique?.champs?.length || 0
                      })
                    );
                    return null;
                  })()}
                </div>
                <div className="bg-blue-50 p-4 rounded-lg mb-6">
                  <h3 className="font-medium text-blue-900">Récapitulatif</h3>
                  <p className="text-blue-700">{selectedType?.nom}</p>
                  {selectedCreneau && (
                    <p className="text-blue-700">
                      {formatDate(selectedCreneau.dateDebut)} à {formatTime(selectedCreneau.dateDebut)}
                    </p>
                  )}
                </div>
                
                {/* Message d'erreur général */}
                {errors.general && (
                  <div className="bg-red-50 p-3 rounded-lg border border-red-200">
                    <p className="text-red-600 text-sm">{errors.general}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="prenom">Prénom *</Label>
                    <Input
                      id="prenom"
                      name="prenom"
                      value={formData.prenom}
                      onChange={handleInputChange}
                      className={errors.prenom ? 'border-red-500' : ''}
                    />
                    {errors.prenom && <p className="text-red-500 text-sm">{errors.prenom}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="nom">Nom *</Label>
                    <Input
                      id="nom"
                      name="nom"
                      value={formData.nom}
                      onChange={handleInputChange}
                      className={errors.nom ? 'border-red-500' : ''}
                    />
                    {errors.nom && <p className="text-red-500 text-sm">{errors.nom}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={errors.email ? 'border-red-500' : ''}
                  />
                  {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telephone">Téléphone *</Label>
                  <Input
                    id="telephone"
                    name="telephone"
                    type="tel"
                    value={formData.telephone}
                    onChange={handleInputChange}
                    className={errors.telephone ? 'border-red-500' : ''}
                  />
                  {errors.telephone && <p className="text-red-500 text-sm">{errors.telephone}</p>}
                </div>

                {/* Formulaire dynamique - Toujours afficher une section avec des champs */}
                <div className="mt-6">
                  <h3 className="text-lg font-medium mb-4 pt-4 border-t bg-blue-50 p-3 rounded-md">
                    {formulaireDynamique?.nom || "Informations complémentaires"}
                  </h3>
                  {formulaireDynamique?.description && (
                    <p className="text-sm text-gray-600 mb-4 bg-blue-50 p-2 rounded-md">
                      {formulaireDynamique.description}
                    </p>
                  )}
                  
                  {/* Forcer l'affichage même s'il n'y a pas de formulaire */}
                  {(!formulaireDynamique || !formulaireDynamique.champs || formulaireDynamique.champs.length === 0) && (
                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 mb-4">
                      <p className="text-yellow-700">
                        Poursuivez votre réservation en remplissant vos informations personnelles ci-dessus.
                      </p>
                      {/* Ajouter un champ de formulaire forcé */}
                      <div className="mt-4 space-y-2">
                        <Label htmlFor="raison_rdv">Motif du rendez-vous *</Label>
                        <Input
                          id="raison_rdv"
                          name="raison_rdv"
                          value={champsDynamiques["raison_rdv"] || ''}
                          onChange={handleDynamicInputChange}
                          placeholder="Merci de préciser la raison de votre rendez-vous"
                        />
                      </div>
                    </div>
                  )}
                  
                  {/* Afficher les champs du formulaire s'ils existent */}
                  {formulaireDynamique && formulaireDynamique.champs && formulaireDynamique.champs.length > 0 && (
                    <div className="space-y-4">
                      {formulaireDynamique.champs.map((champ: any, index: number) => (
                        <div key={`${champ.nom}-${index}`} className="space-y-2">
                          <Label htmlFor={champ.nom}>
                            {champ.label} {champ.obligatoire && <span className="text-red-500">*</span>}
                          </Label>
                          
                          {champ.type === 'textarea' ? (
                            <textarea
                              id={champ.nom}
                              name={champ.nom}
                              value={champsDynamiques[champ.nom] || ''}
                              onChange={handleDynamicInputChange}
                              rows={3}
                              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                errors[champ.nom] ? 'border-red-500' : 'border-gray-300'
                              }`}
                              placeholder={champ.placeholder || ''}
                            />
                          ) : champ.type === 'select' ? (
                            <select
                              id={champ.nom}
                              name={champ.nom}
                              value={champsDynamiques[champ.nom] || ''}
                              onChange={handleDynamicInputChange}
                              className={`w-full px-3 py-2 border rounded-md ${
                                errors[champ.nom] ? 'border-red-500' : 'border-gray-300'
                              }`}
                            >
                              <option value="">Sélectionnez</option>
                              {champ.options && champ.options.map((option: string, i: number) => (
                                <option key={i} value={option}>{option}</option>
                              ))}
                            </select>
                          ) : (
                            <Input
                              id={champ.nom}
                              name={champ.nom}
                              type={champ.type}
                              value={champsDynamiques[champ.nom] || ''}
                              onChange={handleDynamicInputChange}
                              className={errors[champ.nom] ? 'border-red-500' : ''}
                              placeholder={champ.placeholder || ''}
                            />
                          )}
                          
                          {errors[champ.nom] && (
                            <p className="text-red-500 text-sm">{errors[champ.nom]}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes supplémentaires (optionnel)</Label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Informations complémentaires..."
                  />
                </div>

                <div className="flex space-x-4 pt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setStep(2)}
                  >
                    Retour
                  </Button>
                  <Button 
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="flex-1"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Confirmation...
                      </>
                    ) : (
                      'Confirmer le rendez-vous'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Étape 4: Confirmation */}
        {step === 4 && (
          <div className="space-y-6">
            <Card>
              <CardContent className="text-center py-8">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-green-900 mb-2">
                  Rendez-vous confirmé !
                </h2>
                <p className="text-gray-600 mb-6">
                  Votre rendez-vous a été enregistré avec succès.
                </p>

                <div className="bg-green-50 p-6 rounded-lg mb-6">
                  <h3 className="font-semibold text-green-900 mb-3">Détails du rendez-vous</h3>
                  <div className="space-y-2 text-sm">
                    <p><strong>Type :</strong> {selectedType?.nom}</p>
                    <p><strong>Patient :</strong> {formData.prenom} {formData.nom}</p>
                    {selectedCreneau && (
                      <>
                        <p><strong>Date :</strong> {formatDate(selectedCreneau.dateDebut)}</p>
                        <p><strong>Heure :</strong> {formatTime(selectedCreneau.dateDebut)}</p>
                      </>
                    )}
                    <p><strong>Email :</strong> {formData.email}</p>
                    <p><strong>Téléphone :</strong> {formData.telephone}</p>
                    
                    {/* Afficher les champs dynamiques */}
                    {formulaireDynamique && formulaireDynamique.champs && formulaireDynamique.champs.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-green-200">
                        <p className="font-semibold mb-2">Informations complémentaires :</p>
                        {formulaireDynamique.champs.map((champ: any) => 
                          champsDynamiques[champ.nom] ? (
                            <p key={champ.nom}>
                              <strong>{champ.label} :</strong> {champsDynamiques[champ.nom]}
                            </p>
                          ) : null
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Un email de confirmation a été envoyé à votre adresse.
                  </p>
                  
                  <div className="flex space-x-4 justify-center">
                    <Button onClick={() => navigate('/')}>
                      Retour à l'accueil
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => window.print()}
                    >
                      Imprimer
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default PrendreRdvPage;