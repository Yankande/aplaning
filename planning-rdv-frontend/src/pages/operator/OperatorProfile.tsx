import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAppSelector } from '@/store/hooks/redux';
import apiService from '@/services/api.service';
import { Loader2, Save, User, MapPin, Mail, Phone, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface OperatorProfileData {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  adresse?: string;
  bio?: string;
}

const OperatorProfile: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const { toast } = useToast();
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<OperatorProfileData>({
    _id: '',
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    adresse: '',
    bio: '',
  });

  useEffect(() => {
    const fetchOperatorProfile = async () => {
      if (!user || !user._id) {
        setError("Vous devez être connecté pour accéder à cette page");
        setLoading(false);
        return;
      }

      try {
        // Utiliser la méthode getUserProfile
        const response: any = await apiService.getUserProfile();
        if (response.success && response.data) {
          setProfileData({
            _id: response.data._id,
            nom: response.data.nom || '',
            prenom: response.data.prenom || '',
            email: response.data.email || '',
            telephone: response.data.telephone || '',
            adresse: response.data.adresse || '',
            bio: response.data.bio || '',
          });
        } else {
          setError("Impossible de récupérer les données du profil");
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des données du profil", error);
        setError("Erreur lors de la récupération des données du profil");
      } finally {
        setLoading(false);
      }
    };

    fetchOperatorProfile();
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Préparer les données à envoyer à l'API
      const updatedData = {
        nom: profileData.nom,
        prenom: profileData.prenom,
        email: profileData.email,
        telephone: profileData.telephone,
        adresse: profileData.adresse,
        bio: profileData.bio
      };

      // Appel API pour mettre à jour le profil
      const response: any = await apiService.updateUserProfile(updatedData);
      
      if (response.success) {
        toast({
          title: "Profil mis à jour",
          description: "Votre profil a été mis à jour avec succès",
          variant: "default",
        });
      } else {
        throw new Error(response.message || "Erreur lors de la mise à jour du profil");
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour du profil", error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour votre profil. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="max-w-2xl mx-auto my-8">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Erreur</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="container max-w-4xl py-10">
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <div className="bg-blue-100 p-3 rounded-full">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <CardTitle>Mon profil opérateur</CardTitle>
              <CardDescription>Gérez vos informations personnelles et professionnelles</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Informations personnelles */}
            <div>
              <h3 className="text-lg font-medium mb-4">Informations personnelles</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="prenom">Prénom</Label>
                  <Input
                    id="prenom"
                    name="prenom"
                    value={profileData.prenom}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom</Label>
                  <Input
                    id="nom"
                    name="nom"
                    value={profileData.nom}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Coordonnées */}
            <div>
              <h3 className="text-lg font-medium mb-4">Coordonnées</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email professionnel
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={profileData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="telephone" className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Téléphone
                    </Label>
                    <Input
                      id="telephone"
                      name="telephone"
                      value={profileData.telephone}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adresse" className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Adresse professionnelle
                  </Label>
                  <Textarea
                    id="adresse"
                    name="adresse"
                    value={profileData.adresse}
                    onChange={handleInputChange}
                    placeholder="Votre adresse professionnelle complète"
                    rows={3}
                  />
                  <p className="text-sm text-gray-500">
                    Cette adresse sera visible par les clients qui prennent rendez-vous avec vous.
                  </p>
                </div>
              </div>
            </div>

            {/* Bio / Présentation */}
            <div>
              <h3 className="text-lg font-medium mb-4">À propos de moi</h3>
              <div className="space-y-2">
                <Label htmlFor="bio">Bio / Présentation</Label>
                <Textarea
                  id="bio"
                  name="bio"
                  value={profileData.bio}
                  onChange={handleInputChange}
                  placeholder="Présentez-vous brièvement aux clients"
                  rows={5}
                />
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={() => window.history.back()}>Annuler</Button>
          <Button 
            onClick={handleSubmit} 
            disabled={saving}
            className="flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Enregistrement...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Enregistrer les modifications
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default OperatorProfile;
