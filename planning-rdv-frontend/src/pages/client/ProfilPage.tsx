import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  Edit,
  Save,
  X,
  Shield,
  Bell,
  // Calendar,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
// import { useAppSelector } from '@/store/hooks/redux';
import apiService from '@/services/api.service';

interface ProfilClient {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  dateInscription: string;
  dernierLogin: string;
  preferencesNotifications: {
    email: boolean;
    sms: boolean;
    rappels: boolean;
  };
}

const ProfilPage: React.FC = () => {
  // const { user } = useAppSelector((state) => state.auth);
  const [profil, setProfil] = useState<ProfilClient | null>(null);
  const [modeEdition, setModeEdition] = useState(false);
  const [profilModifie, setProfilModifie] = useState<ProfilClient | null>(null);
  const [loading, setLoading] = useState(true);
  const [sauvegarde, setSauvegarde] = useState(false);
  const [supprimerDialogOpen, setSupprimerDialogOpen] = useState(false);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);

  useEffect(() => {
    chargerProfil();
  }, []);

  const chargerProfil = async () => {
    try {
      setLoading(true);
      // Chargement du profil réel via l'API
      const response: any = await apiService.getClientProfile();
      const user = response.data;
      if (response.success && user) {
        setProfil(user);
        setProfilModifie({ ...user });
      }
      setLoading(false);
    } catch (error) {
      console.error('Erreur lors du chargement du profil:', error);
      setLoading(false);
    }
  };

  const sauvegarderProfil = async () => {
    if (!profilModifie) return;
    try {
      setSauvegarde(true);
      const response: import('@/types').ApiResponse<any> = await apiService.updateClientProfile(profilModifie);
      if (response.success) {
        setProfil({ ...profilModifie });
        setModeEdition(false);
        alert('Profil sauvegardé avec succès.');
      } else {
        alert('Erreur lors de la sauvegarde du profil.');
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      alert('Erreur lors de la sauvegarde du profil.');
    } finally {
      setSauvegarde(false);
    }
  };

  const annulerModifications = () => {
    if (profil) {
      setProfilModifie({ ...profil });
    }
    setModeEdition(false);
  };

  const modifierChamp = (champ: keyof ProfilClient, valeur: any) => {
    if (!profilModifie) return;
    setProfilModifie({
      ...profilModifie,
      [champ]: valeur
    });
  };

  const modifierPreferencesNotifications = (cle: keyof ProfilClient['preferencesNotifications'], valeur: boolean) => {
    if (!profilModifie) return;
    setProfilModifie({
      ...profilModifie,
      preferencesNotifications: {
        ...profilModifie.preferencesNotifications,
        [cle]: valeur
      }
    });
  };

  // Fonction pour supprimer le compte
  const supprimerCompte = async () => {
    try {
      setSuppressionEnCours(true);
      const response = await apiService.deleteClientAccount();
      
      if (response && response.success) {
        setSupprimerDialogOpen(false);
        alert('Votre compte a été supprimé avec succès.');
        // Rediriger vers la page de déconnexion pour effacer les tokens
        window.location.href = '/logout';
      } else {
        throw new Error('Erreur lors de la suppression du compte.');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du compte:', error);
      alert('Erreur lors de la suppression du compte: ' + 
            (error instanceof Error ? error.message : 'Erreur inconnue'));
    } finally {
      setSuppressionEnCours(false);
    }
  };

  // const formatDate = (dateStr: string) => {
  //   const date = new Date(dateStr);
  //   return date.toLocaleDateString('fr-FR', {
  //     year: 'numeric',
  //     month: 'long',
  //     day: 'numeric'
  //   });
  // };

  const formatDateHeure = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Chargement du profil...</div>
      </div>
    );
  }

  if (!profil || !profilModifie) {
    return (
      <div className="text-center text-red-600">
        Erreur lors du chargement du profil ou données utilisateur manquantes.
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Mon Profil</h1>
        {!modeEdition ? (
          <Button onClick={() => setModeEdition(true)}>
            <Edit className="w-4 h-4 mr-2" />
            Modifier
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              onClick={sauvegarderProfil}
              disabled={sauvegarde}
              className="bg-green-600 hover:bg-green-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {sauvegarde ? 'Sauvegarde...' : 'Sauvegarder'}
            </Button>
            <Button variant="outline" onClick={annulerModifications}>
              <X className="w-4 h-4 mr-2" />
              Annuler
            </Button>
          </div>
        )}
      </div>

      {/* Informations personnelles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="w-5 h-5 mr-2" />
            Informations personnelles
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prénom
              </label>
              {modeEdition ? (
                <input
                  type="text"
                  value={profilModifie.prenom}
                  onChange={(e) => modifierChamp('prenom', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <div className="p-3 bg-gray-50 rounded-md">{profil.prenom}</div>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom
              </label>
              {modeEdition ? (
                <input
                  type="text"
                  value={profilModifie.nom}
                  onChange={(e) => modifierChamp('nom', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <div className="p-3 bg-gray-50 rounded-md">{profil.nom}</div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            {modeEdition ? (
              <input
                type="email"
                value={profilModifie.email}
                onChange={(e) => modifierChamp('email', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            ) : (
              <div className="p-3 bg-gray-50 rounded-md flex items-center">
                <Mail className="w-4 h-4 mr-2 text-gray-400" />
                {profil.email}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Téléphone
            </label>
            {modeEdition ? (
              <input
                type="tel"
                value={profilModifie.telephone}
                onChange={(e) => modifierChamp('telephone', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            ) : (
              <div className="p-3 bg-gray-50 rounded-md flex items-center">
                <Phone className="w-4 h-4 mr-2 text-gray-400" />
                {profil.telephone}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Préférences de notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="w-5 h-5 mr-2" />
            Préférences de notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Notifications par email</p>
              <p className="text-sm text-gray-600">Recevoir les notifications importantes par email</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={profilModifie?.preferencesNotifications?.email ?? false}
                onChange={(e) => modifierPreferencesNotifications('email', e.target.checked)}
                disabled={!modeEdition}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Notifications SMS</p>
              <p className="text-sm text-gray-600">Recevoir des rappels par SMS</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={profilModifie?.preferencesNotifications?.sms ?? false}
                onChange={(e) => modifierPreferencesNotifications('sms', e.target.checked)}
                disabled={!modeEdition}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Rappels de rendez-vous</p>
              <p className="text-sm text-gray-600">Recevoir des rappels automatiques avant vos RDV</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={profilModifie?.preferencesNotifications?.rappels ?? false}
                onChange={(e) => modifierPreferencesNotifications('rappels', e.target.checked)}
                disabled={!modeEdition}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Informations du compte */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            Informations du compte
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2 text-gray-400" />
              <span className="font-medium">Date d'inscription:</span>
            </div>
            <span className="text-gray-600">{formatDate(profil.dateInscription)}</span>
          </div> */}

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-2 text-gray-400" />
              <span className="font-medium">Dernière connexion:</span>
            </div>
            <span className="text-gray-600">{formatDateHeure(profil.dernierLogin)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Actions du compte */}
      <Card>
        <CardHeader>
          <CardTitle>Actions du compte</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = '/reset-password'}>
            <Shield className="w-4 h-4 mr-2" />
            Changer le mot de passe
          </Button>
          
          <Button variant="outline" className="w-full justify-start">
            <Mail className="w-4 h-4 mr-2" />
            Modifier l'adresse email
          </Button>
          
          <Button
            variant="destructive"
            className="w-full justify-start"
            onClick={() => setSupprimerDialogOpen(true)}
          >
            <X className="w-4 h-4 mr-2" />
            Supprimer le compte
          </Button>
        </CardContent>
      </Card>

      {/* Dialogue de confirmation pour supprimer le compte */}
      <Dialog open={supprimerDialogOpen} onOpenChange={setSupprimerDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-red-500" />
              Supprimer votre compte
            </DialogTitle>
            <DialogDescription>
              Cette action est irréversible. Votre compte, vos données personnelles et vos rendez-vous seront définitivement supprimés.
            </DialogDescription>
          </DialogHeader>
          
          <div className="bg-amber-50 border border-amber-200 rounded-md p-4 mb-4">
            <p className="text-amber-800 text-sm">
              En supprimant votre compte :
            </p>
            <ul className="list-disc ml-5 mt-2 text-amber-800 text-sm">
              <li>Vos informations personnelles seront effacées</li>
              <li>Vos rendez-vous à venir seront annulés</li>
              <li>Votre historique de consultations sera supprimé</li>
              <li>Vous ne pourrez plus accéder à cette plateforme avec cet identifiant</li>
            </ul>
          </div>
          
          <DialogFooter className="flex flex-col sm:flex-row sm:justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSupprimerDialogOpen(false)}
              className="sm:w-auto w-full"
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={supprimerCompte}
              disabled={suppressionEnCours}
              className="sm:w-auto w-full"
            >
              {suppressionEnCours ? 'Suppression en cours...' : 'Confirmer la suppression'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProfilPage;
