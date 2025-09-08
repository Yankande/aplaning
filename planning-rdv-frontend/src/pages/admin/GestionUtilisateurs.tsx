import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { apiService } from '@/services/api.service';
import { 
  Edit, 
  Trash2, 
  Search, 
  UserPlus
} from 'lucide-react';

interface Utilisateur {
  _id: string;
  email: string;
  nom: string;
  prenom: string;
  telephone?: string;
  role: 'ADMIN' | 'OPERATEUR' | 'CLIENT';
  actif: boolean;
  emailVerifie: boolean;
  dateCreation: string;
  derniereConnexion?: string;
}

const GestionUtilisateurs: React.FC = () => {
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [filtreRole, setFiltreRole] = useState<string>('all');
  const [filtreActif, setFiltreActif] = useState<string>('all');
  const [recherche, setRecherche] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  // État pour le formulaire de création/édition
  const [formData, setFormData] = useState({
    email: '',
    nom: '',
    prenom: '',
    telephone: '',
    role: 'CLIENT' as 'ADMIN' | 'OPERATEUR' | 'CLIENT',
    motDePasse: '',
    actif: true
  });

  // Chargement des utilisateurs
  const chargerUtilisateurs = async () => {
    try {
      setLoading(true);
      const response = await apiService.getUtilisateurs();
      const data = (response as { data?: Utilisateur[] }).data;
      setUtilisateurs(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les utilisateurs",
        variant: "destructive"
      });
      // Données de test en cas d'erreur API
      setUtilisateurs([
        {
          _id: '1',
          email: 'admin.test@example.com',
          nom: 'Admin',
          prenom: 'Super',
          telephone: '0123456789',
          role: 'ADMIN',
          actif: true,
          emailVerifie: true,
          dateCreation: '2024-01-01',
          derniereConnexion: '2024-08-04'
        },
        {
          _id: '2',
          email: 'operateur.test@example.com',
          nom: 'Martin',
          prenom: 'Jean',
          telephone: '0123456790',
          role: 'OPERATEUR',
          actif: true,
          emailVerifie: true,
          dateCreation: '2024-01-15',
          derniereConnexion: '2024-08-03'
        },
        {
          _id: '3',
          email: 'client.test@example.com',
          nom: 'Dupont',
          prenom: 'Marie',
          telephone: '0123456791',
          role: 'CLIENT',
          actif: true,
          emailVerifie: true,
          dateCreation: '2024-02-01'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerUtilisateurs();
  }, []);

  // Filtrage des utilisateurs
  const utilisateursFiltres = utilisateurs.filter(user => {
    const matchRecherche = user.nom.toLowerCase().includes(recherche.toLowerCase()) ||
                          user.prenom.toLowerCase().includes(recherche.toLowerCase()) ||
                          user.email.toLowerCase().includes(recherche.toLowerCase());
    
    const matchRole = filtreRole === 'all' || user.role === filtreRole;
    
    const matchActif = filtreActif === 'all' || 
                      (filtreActif === 'actif' && user.actif) ||
                      (filtreActif === 'inactif' && !user.actif);

    return matchRecherche && matchRole && matchActif;
  });

  // Créer un utilisateur
  const creerUtilisateur = async () => {
    try {
      await apiService.createUtilisateur(formData);
      toast({
        title: "Succès",
        description: "Utilisateur créé avec succès"
      });
      setShowCreateDialog(false);
      setFormData({ email: '', nom: '', prenom: '', telephone: '', role: 'CLIENT', motDePasse: '', actif: true });
      chargerUtilisateurs();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la création",
        variant: "destructive"
      });
    }
  };

  // Mettre à jour un utilisateur
  const mettreAJourUtilisateur = async () => {
    if (!editingUserId) return;
    
    try {
      // Créer un objet de mise à jour sans le mot de passe s'il est vide
      const updateData = {
        email: formData.email,
        nom: formData.nom,
        prenom: formData.prenom,
        telephone: formData.telephone,
        role: formData.role,
        actif: formData.actif
      };
      
      // Ajouter le mot de passe uniquement s'il est fourni
      if (formData.motDePasse) {
        Object.assign(updateData, { motDePasse: formData.motDePasse });
      }
      
      await apiService.updateUtilisateur(editingUserId, updateData);
      toast({
        title: "Succès",
        description: "Utilisateur mis à jour avec succès"
      });
      setShowEditDialog(false);
      setEditingUserId(null);
      setFormData({ email: '', nom: '', prenom: '', telephone: '', role: 'CLIENT', motDePasse: '', actif: true });
      chargerUtilisateurs();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la mise à jour",
        variant: "destructive"
      });
    }
  };

  // Basculer le statut actif d'un utilisateur
  const toggleActif = async (utilisateurId: string, nouvelEtat: boolean) => {
    try {
      await apiService.updateUtilisateurStatut(utilisateurId, nouvelEtat);
      toast({
        title: "Succès",
        description: `Utilisateur ${nouvelEtat ? 'activé' : 'désactivé'} avec succès`
      });
      chargerUtilisateurs();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: "Erreur lors de la modification du statut",
        variant: "destructive"
      });
    }
  };

  // Supprimer un utilisateur
  const supprimerUtilisateur = async (utilisateurId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return;
    }

    try {
      await apiService.deleteUtilisateur(utilisateurId);
      toast({
        title: "Succès",
        description: "Utilisateur supprimé avec succès"
      });
      chargerUtilisateurs();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: "Erreur lors de la suppression",
        variant: "destructive"
      });
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-red-100 text-red-800';
      case 'OPERATEUR': return 'bg-blue-100 text-blue-800';
      case 'CLIENT': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'Administrateur';
      case 'OPERATEUR': return 'Opérateur';
      case 'CLIENT': return 'Client';
      default: return role;
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Gestion des utilisateurs</h1>
          <p className="text-gray-600 mt-1 md:mt-2">Gérez les comptes utilisateurs de la plateforme</p>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto">
              <UserPlus className="w-4 h-4 mr-2" />
              <span className="sm:inline">Nouvel utilisateur</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md max-w-[95%] w-full overflow-y-auto max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>Créer un nouvel utilisateur</DialogTitle>
              <DialogDescription>
                Ajoutez un nouvel utilisateur à la plateforme
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nom">Nom</Label>
                  <Input
                    id="nom"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    placeholder="Nom de famille"
                  />
                </div>
                <div>
                  <Label htmlFor="prenom">Prénom</Label>
                  <Input
                    id="prenom"
                    value={formData.prenom}
                    onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                    placeholder="Prénom"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="email@exemple.com"
                />
              </div>
              
              <div>
                <Label htmlFor="telephone">Téléphone</Label>
                <Input
                  id="telephone"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                  placeholder="01 23 45 67 89"
                />
              </div>
              
              <div>
                <Label htmlFor="role">Rôle</Label>
                <Select value={formData.role} onValueChange={(value: any) => setFormData({ ...formData, role: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CLIENT">Client</SelectItem>
                    <SelectItem value="OPERATEUR">Opérateur</SelectItem>
                    <SelectItem value="ADMIN">Administrateur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="motDePasse">Mot de passe temporaire</Label>
                <Input
                  id="motDePasse"
                  type="password"
                  value={formData.motDePasse}
                  onChange={(e) => setFormData({ ...formData, motDePasse: e.target.value })}
                  placeholder="Mot de passe"
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.actif}
                  onCheckedChange={(checked) => setFormData({ ...formData, actif: checked })}
                />
                <Label htmlFor="actif">Compte actif</Label>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={creerUtilisateur}
                  className="flex-1"
                  disabled={!formData.email || !formData.nom || !formData.prenom}
                >
                  Créer l'utilisateur
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowCreateDialog(false)}
                  className="flex-1"
                >
                  Annuler
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Dialogue d'édition d'utilisateur */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-md max-w-[95%] w-full overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Modifier un utilisateur</DialogTitle>
            <DialogDescription>
              Modifiez les informations de cet utilisateur
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-nom">Nom</Label>
                <Input
                  id="edit-nom"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  placeholder="Nom de famille"
                />
              </div>
              <div>
                <Label htmlFor="edit-prenom">Prénom</Label>
                <Input
                  id="edit-prenom"
                  value={formData.prenom}
                  onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                  placeholder="Prénom"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@exemple.com"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-telephone">Téléphone</Label>
              <Input
                id="edit-telephone"
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                placeholder="01 23 45 67 89"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-role">Rôle</Label>
              <Select value={formData.role} onValueChange={(value: any) => setFormData({ ...formData, role: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CLIENT">Client</SelectItem>
                  <SelectItem value="OPERATEUR">Opérateur</SelectItem>
                  <SelectItem value="ADMIN">Administrateur</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="edit-motDePasse">Nouveau mot de passe (laisser vide pour ne pas modifier)</Label>
              <Input
                id="edit-motDePasse"
                type="password"
                value={formData.motDePasse}
                onChange={(e) => setFormData({ ...formData, motDePasse: e.target.value })}
                placeholder="Nouveau mot de passe"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.actif}
                onCheckedChange={(checked) => setFormData({ ...formData, actif: checked })}
              />
              <Label htmlFor="edit-actif">Compte actif</Label>
            </div>
            
            <div className="flex gap-2 pt-4">
              <Button 
                onClick={mettreAJourUtilisateur}
                className="flex-1"
                disabled={!formData.email || !formData.nom || !formData.prenom}
              >
                Mettre à jour
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowEditDialog(false);
                  setEditingUserId(null);
                }}
                className="flex-1"
              >
                Annuler
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Filtres et recherche - optimisé pour mobile */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="w-full">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par nom, prénom ou email..."
                  value={recherche}
                  onChange={(e) => setRecherche(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex flex-wrap sm:flex-nowrap gap-2 sm:gap-4 w-full sm:w-auto">
              <Select value={filtreRole} onValueChange={setFiltreRole}>
                <SelectTrigger className="w-full sm:w-40 md:w-48">
                  <SelectValue placeholder="Rôle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les rôles</SelectItem>
                  <SelectItem value="ADMIN">Administrateurs</SelectItem>
                  <SelectItem value="OPERATEUR">Opérateurs</SelectItem>
                  <SelectItem value="CLIENT">Clients</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filtreActif} onValueChange={setFiltreActif}>
                <SelectTrigger className="w-full sm:w-40 md:w-48">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="actif">Comptes actifs</SelectItem>
                  <SelectItem value="inactif">Comptes inactifs</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste des utilisateurs - optimisée pour mobile */}
      <Card>
        <CardHeader>
          <CardTitle>
            Utilisateurs ({utilisateursFiltres.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            {utilisateursFiltres.map((utilisateur) => (
              <div 
                key={utilisateur._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3 md:p-4 border rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center space-x-3 md:space-x-4 mb-3 sm:mb-0">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 font-semibold">
                      {utilisateur.prenom[0]}{utilisateur.nom[0]}
                    </span>
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="font-medium truncate">
                        {utilisateur.prenom} {utilisateur.nom}
                      </span>
                      <Badge className={`${getRoleBadgeColor(utilisateur.role)} text-xs`}>
                        {getRoleLabel(utilisateur.role)}
                      </Badge>
                      {!utilisateur.actif && (
                        <Badge variant="secondary" className="text-xs">Inactif</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 truncate">{utilisateur.email}</p>
                    {utilisateur.telephone && (
                      <p className="text-xs text-gray-500 truncate">{utilisateur.telephone}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto sm:space-x-2 pt-3 mt-3 border-t sm:mt-0 sm:pt-0 sm:border-t-0">
                  <div className="flex items-center">
                    <span className="text-xs text-gray-500 mr-2 hidden sm:block">Actif</span>
                    <Switch
                      checked={utilisateur.actif}
                      onCheckedChange={(checked) => toggleActif(utilisateur._id, checked)}
                      className="data-[state=checked]:bg-blue-600"
                    />
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        // Préparer les données pour l'édition
                        setFormData({
                          email: utilisateur.email,
                          nom: utilisateur.nom,
                          prenom: utilisateur.prenom,
                          telephone: utilisateur.telephone || '',
                          role: utilisateur.role,
                          motDePasse: '', // Laisser vide pour ne pas modifier
                          actif: utilisateur.actif
                        });
                        // Ouvrir le dialogue avec les données préremplies
                        setEditingUserId(utilisateur._id);
                        setShowEditDialog(true);
                      }}
                      title="Modifier"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-600 hover:text-red-700"
                      onClick={() => supprimerUtilisateur(utilisateur._id)}
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            
            {utilisateursFiltres.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                Aucun utilisateur trouvé avec ces critères de recherche
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GestionUtilisateurs;
