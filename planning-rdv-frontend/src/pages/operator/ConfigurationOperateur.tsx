import React, { useState, useEffect } from 'react';
import { useToast } from '../../hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import OperateurNotifications from './OperateurNotifications';
import apiService from '@/services/api.service';
import { useAppSelector } from '@/store/hooks/redux';
import { 
  Settings, 
  User, 
  Bell, 
  Clock, 
  Save, 
  Eye, 
  EyeOff,
  Phone,
  Mail,
  MapPin,
  Loader2,
  AlertCircle
} from 'lucide-react';

interface OperatorConfig {
  // Informations personnelles
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  adresse: string;
  bio: string;
  
  // Préférences de travail
  heuresOuverture: {
    debut: string;
    fin: string;
  };
  joursOuverture: string[];
  dureeRdvDefaut: number;
  
  // Notifications
  notificationsEmail: boolean;
  notificationsSms: boolean;
  notificationsRappel: boolean;
  delaiRappel: number; // en heures
  
  // Affichage
  themeInterface: 'clair' | 'sombre';
  langueInterface: 'fr' | 'en';
}

const ConfigurationOperateur: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState('profil');
  
  const [config, setConfig] = useState<OperatorConfig>({
    _id: '',
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    adresse: '',
    bio: '',
    heuresOuverture: {
      debut: '08:00',
      fin: '18:00'
    },
    joursOuverture: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
    dureeRdvDefaut: 30,
    notificationsEmail: true,
    notificationsSms: false,
    notificationsRappel: true,
    delaiRappel: 24,
    themeInterface: 'clair',
    langueInterface: 'fr'
  });

  useEffect(() => {
    const fetchOperatorProfile = async () => {
      if (!user || !user._id) {
        setError("Vous devez être connecté pour accéder à cette page");
        setFetchLoading(false);
        return;
      }

      try {
        //console.log("Fetching user profile...");
        const response: any = await apiService.getUserProfile();
       // console.log("Profile API response:", response);
        
        if (response.success && response.data) {
          setConfig(prevConfig => ({
            ...prevConfig,
            _id: response.data._id,
            nom: response.data.nom || '',
            prenom: response.data.prenom || '',
            email: response.data.email || '',
            telephone: response.data.telephone || '',
            adresse: response.data.adresse || '',
            bio: response.data.bio || '',
          }));
         // console.log("Profile data successfully loaded");
        } else {
        //  console.error("API returned success=false or no data", response);
          setError("Impossible de récupérer les données du profil");
        }
      } catch (error) {
      //  console.error("Erreur lors de la récupération des données du profil", error);
        setError("Erreur lors de la récupération des données du profil");
      } finally {
        setFetchLoading(false);
      }
    };

    fetchOperatorProfile();
  }, [user]);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const joursAvailables = [
    { id: 'lundi', label: 'Lundi' },
    { id: 'mardi', label: 'Mardi' },
    { id: 'mercredi', label: 'Mercredi' },
    { id: 'jeudi', label: 'Jeudi' },
    { id: 'vendredi', label: 'Vendredi' },
    { id: 'samedi', label: 'Samedi' },
    { id: 'dimanche', label: 'Dimanche' }
  ];

  const tabs = [
    { id: 'profil', label: 'Profil', icon: User },
    { id: 'horaires', label: 'Horaires', icon: Clock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'interface', label: 'Interface', icon: Settings }
  ];

  // Sauvegarder la configuration
  const handleSaveConfig = async () => {
    try {
      setLoading(true);
      
      // Préparer les données à envoyer à l'API
      const updatedData = {
        nom: config.nom,
        prenom: config.prenom,
        email: config.email,
        telephone: config.telephone,
        adresse: config.adresse,
        bio: config.bio
      };
      
     // console.log("Saving profile data:", updatedData);
      
      // Appel API pour mettre à jour le profil
      const response: any = await apiService.updateUserProfile(updatedData);
    //  console.log("Update profile API response:", response);
      
      if (response.success) {
        toast({
          title: "Succès",
          description: "Configuration sauvegardée avec succès"
        });
      //  console.log("Profile updated successfully");
      } else {
      //  console.error("API returned success=false", response);
        throw new Error(response.message || "Erreur lors de la sauvegarde");
      }
    } catch (error: any) {
     // console.error("Error saving profile:", error);
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la sauvegarde",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Changer le mot de passe
  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Erreur",
        description: "Les mots de passe ne correspondent pas",
        variant: "destructive"
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: "Erreur",
        description: "Le mot de passe doit contenir au moins 6 caractères",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      // console.log("Tentative de changement de mot de passe:", {
      //   currentPassword: "***censored***",
      //   newPassword: "***censored***"
      // });

      // Appel API pour changer le mot de passe
      type ChangePasswordResponse = { success: boolean; message?: string };
      const response = await apiService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      }) as ChangePasswordResponse;
      
    //  console.log("Réponse changePassword:", response);
      
      if (response && response.success) {
        toast({
          title: "Succès",
          description: "Mot de passe modifié avec succès"
        });
        
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        throw new Error(response?.message || "Erreur lors du changement de mot de passe");
      }
    } catch (error: any) {
      //console.error("Erreur lors du changement de mot de passe:", error);
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors du changement de mot de passe",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleJourOuverture = (jour: string) => {
    setConfig(prev => ({
      ...prev,
      joursOuverture: prev.joursOuverture.includes(jour)
        ? prev.joursOuverture.filter(j => j !== jour)
        : [...prev.joursOuverture, jour]
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-auto">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Settings className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Configuration Opérateur
              </h1>
              <p className="text-gray-600">
                Personnalisez vos paramètres de travail et préférences d'interface
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-8">
        {/* Message d'erreur */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Erreur</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {/* État de chargement initial */}
        {fetchLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-2 text-lg text-blue-600">Chargement des données...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-8">
          {/* Navigation des onglets */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres</CardTitle>
              </CardHeader>
              <CardContent>
                <nav className="space-y-2">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg text-left transition-colors ${
                          activeTab === tab.id
                            ? 'bg-blue-50 border border-blue-200 text-blue-900'
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'}`} />
                        <span className="font-medium text-xs sm:text-sm">{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Contenu des onglets */}
          <div className="lg:col-span-3">
            {activeTab === 'profil' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Informations personnelles
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 sm:space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <Label htmlFor="prenom">Prénom</Label>
                      <Input
                        id="prenom"
                        value={config.prenom}
                        onChange={(e) => setConfig({...config, prenom: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="nom">Nom</Label>
                      <Input
                        id="nom"
                        value={config.nom}
                        onChange={(e) => setConfig({...config, nom: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        id="email"
                        type="email"
                        className="pl-10"
                        value={config.email}
                        onChange={(e) => setConfig({...config, email: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="telephone">Téléphone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        id="telephone"
                        type="tel"
                        className="pl-10"
                        value={config.telephone}
                        onChange={(e) => setConfig({...config, telephone: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="adresse">Adresse</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 text-gray-400 h-4 w-4" />
                      <Textarea
                        id="adresse"
                        name="adresse"
                        className="pl-10"
                        value={config.adresse}
                        onChange={(e) => setConfig({...config, adresse: e.target.value})}
                        rows={2}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="bio">Bio / Description</Label>
                    <Textarea
                      id="bio"
                      name="bio"
                      value={config.bio}
                      onChange={(e) => setConfig({...config, bio: e.target.value})}
                      placeholder="Décrivez votre expérience professionnelle..."
                      rows={3}
                    />
                  </div>

                  {/* Changement de mot de passe */}
                  <div className="border-t pt-4 sm:pt-6 mt-4 sm:mt-6">
                    <h3 className="text-base sm:text-lg font-medium mb-2 sm:mb-4">Changer le mot de passe</h3>
                    <div className="space-y-2 sm:space-y-4">
                      <div>
                        <Label htmlFor="currentPassword">Mot de passe actuel</Label>
                        <div className="relative">
                          <Input
                            id="currentPassword"
                            type={showPassword ? "text" : "password"}
                            value={passwordData.currentPassword}
                            onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 transform -translate-y-1/2"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                        <div>
                          <Label htmlFor="newPassword">Nouveau mot de passe</Label>
                          <Input
                            id="newPassword"
                            type={showPassword ? "text" : "password"}
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                          />
                        </div>
                        <div>
                          <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                          <Input
                            id="confirmPassword"
                            type={showPassword ? "text" : "password"}
                            value={passwordData.confirmPassword}
                            onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                          />
                        </div>
                      </div>
                      
                      <Button 
                        onClick={handlePasswordChange}
                        disabled={loading || !passwordData.currentPassword || !passwordData.newPassword}
                      >
                        Changer le mot de passe
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'horaires' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Horaires de travail
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 sm:space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <Label htmlFor="heureDebut">Heure d'ouverture</Label>
                      <Input
                        id="heureDebut"
                        type="time"
                        value={config.heuresOuverture.debut}
                        onChange={(e) => setConfig({
                          ...config,
                          heuresOuverture: {...config.heuresOuverture, debut: e.target.value}
                        })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="heureFin">Heure de fermeture</Label>
                      <Input
                        id="heureFin"
                        type="time"
                        value={config.heuresOuverture.fin}
                        onChange={(e) => setConfig({
                          ...config,
                          heuresOuverture: {...config.heuresOuverture, fin: e.target.value}
                        })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Jours d'ouverture</Label>
                    <div className="grid grid-cols-2 gap-1 sm:gap-2 mt-2">
                      {joursAvailables.map((jour) => (
                        <label key={jour.id} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.joursOuverture.includes(jour.id)}
                            onChange={() => toggleJourOuverture(jour.id)}
                            className="rounded border-gray-300"
                          />
                          <span className="text-xs sm:text-sm">{jour.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="dureeDefaut">Durée de RDV par défaut (minutes)</Label>
                    <Input
                      id="dureeDefaut"
                      type="number"
                      min="15"
                      max="120"
                      step="15"
                      value={config.dureeRdvDefaut}
                      onChange={(e) => setConfig({...config, dureeRdvDefaut: parseInt(e.target.value) || 30})}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'notifications' && (
              <OperateurNotifications />
            )}

            {activeTab === 'interface' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Préférences d'interface
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 sm:space-y-6">
                  <div>
                    <Label htmlFor="theme">Thème de l'interface</Label>
                    <select
                      id="theme"
                      className="w-full mt-1 block border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      value={config.themeInterface}
                      onChange={(e) => setConfig({...config, themeInterface: e.target.value as 'clair' | 'sombre'})}
                    >
                      <option value="clair">Clair</option>
                      <option value="sombre">Sombre</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="langue">Langue de l'interface</Label>
                    <select
                      id="langue"
                      className="w-full mt-1 block border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      value={config.langueInterface}
                      onChange={(e) => setConfig({...config, langueInterface: e.target.value as 'fr' | 'en'})}
                    >
                      <option value="fr">Français</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Bouton de sauvegarde */}
            <div className="mt-4 sm:mt-6 flex justify-end">
              <Button onClick={handleSaveConfig} disabled={loading}>
                <Save className="w-4 h-4 mr-2" />
                {loading ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
              </Button>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};

export default ConfigurationOperateur;
