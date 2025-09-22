import React, { useState, useEffect } from 'react';
import { Link, Copy, Trash2, Share2, RefreshCw, PlusCircle, ClipboardCopy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/components/ui/toast-exports';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import apiService from '@/services/api.service';

interface PartageableLien {
  _id: string;
  token: string;
  operateur: string;
  nom: string;
  dateCreation: string;
  dateExpiration: string | null;
  utilisations: number;
  actif: boolean;
  description: string;
  url: string;
}

const LiensPartagePage: React.FC = () => {
  const [liens, setLiens] = useState<PartageableLien[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [nomLien, setNomLien] = useState('');
  const [descriptionLien, setDescriptionLien] = useState('');
  const [dureeJours, setDureeJours] = useState('30');
  const [creatingLink, setCreatingLink] = useState(false);

  const chargerLiens = async () => {
    try {
      setLoading(true);
      const response = await apiService.getOperatorSharedLinks();
      if (response.success && response.data) {
        // Add URL to each link
        const liensAvecUrl = response.data.map(lien => ({
          ...lien,
          url: `${window.location.origin}/rdv-token/${lien.token}`
        }));
        setLiens(liensAvecUrl);
      }
    } catch (error) {
      //console.error('Erreur lors du chargement des liens:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les liens partageables',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerLiens();
  }, []);

  const creerNouveauLien = async () => {
    if (!nomLien.trim()) {
      toast({
        title: 'Champ requis',
        description: 'Veuillez donner un nom à ce lien',
        variant: 'destructive',
      });
      return;
    }

    try {
      setCreatingLink(true);
      const response = await apiService.createSharedLink({
        nom: nomLien,
        description: descriptionLien,
        dureeJours: parseInt(dureeJours) || 30,
      });

      if (response.success && response.data) {
        toast({
          title: 'Lien créé',
          description: 'Le lien partageable a été créé avec succès',
        });
        // Add URL to the new link
        const nouveauLienAvecUrl = {
          ...response.data,
          url: `${window.location.origin}/rdv-token/${response.data.token}`
        };
        setLiens([...liens, nouveauLienAvecUrl]);
        setOpenDialog(false);
        setNomLien('');
        setDescriptionLien('');
        setDureeJours('30');
        chargerLiens(); // Recharger la liste complète
      }
    } catch (error) {
      console.error('Erreur lors de la création du lien:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de créer le lien partageable',
        variant: 'destructive',
      });
    } finally {
      setCreatingLink(false);
    }
  };

  const copierLien = (url: string) => {
    navigator.clipboard.writeText(url).then(() => {
      toast({
        title: 'Lien copié',
        description: 'Le lien a été copié dans le presse-papiers',
      });
    });
  };

  const desactiverLien = async (id: string) => {
    try {
      const response = await apiService.toggleSharedLinkStatus(id);
      if (response.success) {
        toast({
          title: 'Lien désactivé',
          description: 'Le lien a été désactivé avec succès',
        });
        chargerLiens(); // Recharger la liste
      }
    } catch (error) {
      //console.error('Erreur lors de la désactivation du lien:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de désactiver ce lien',
        variant: 'destructive',
      });
    }
  };

  const supprimerLien = async (id: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce lien ?')) {
      return;
    }

    try {
      const response = await apiService.deleteSharedLink(id);
      if (response.success) {
        toast({
          title: 'Lien supprimé',
          description: 'Le lien a été supprimé avec succès',
        });
        setLiens(liens.filter(lien => lien._id !== id));
      }
    } catch (error) {
      //console.error('Erreur lors de la suppression du lien:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de supprimer ce lien',
        variant: 'destructive',
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const partagerLien = (url: string, nom: string) => {
    if (navigator.share) {
      navigator.share({
        title: 'Prendre rendez-vous',
        text: `Utilisez ce lien pour prendre rendez-vous: ${nom}`,
        url: url,
      }).catch(() => {
        //console.error('Erreur lors du partage:', error);
        copierLien(url);
      });
    } else {
      copierLien(url);
    }
  };

  const liensActifs = liens.filter(lien => lien.actif);
  const liensInactifs = liens.filter(lien => !lien.actif);

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Liens de rendez-vous partageables</h1>
          <p className="text-gray-500 mt-1">
            Créez et gérez des liens à partager avec vos clients pour leur permettre de prendre rendez-vous facilement.
          </p>
        </div>
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <PlusCircle className="h-4 w-4 mr-2" />
              Créer un nouveau lien
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[525px]">
            <DialogHeader>
              <DialogTitle>Créer un lien partageable</DialogTitle>
              <DialogDescription>
                Ce lien permettra à vos clients de prendre rendez-vous sans créer de compte au préalable.
                Un compte sera automatiquement créé lors de la confirmation du rendez-vous.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="nom" className="text-sm font-medium">
                  Nom du lien <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nom"
                  value={nomLien}
                  onChange={(e) => setNomLien(e.target.value)}
                  placeholder="Ex: Consultation initiale, Prise de RDV standard..."
                  className="col-span-3"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description" className="text-sm font-medium">
                  Description (optionnelle)
                </Label>
                <Textarea
                  id="description"
                  value={descriptionLien}
                  onChange={(e) => setDescriptionLien(e.target.value)}
                  placeholder="Une description pour vous aider à identifier ce lien"
                  className="col-span-3 min-h-[100px]"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="duree" className="text-sm font-medium">
                  Durée de validité (jours)
                </Label>
                <Input
                  id="duree"
                  type="number"
                  min="1"
                  max="365"
                  value={dureeJours}
                  onChange={(e) => setDureeJours(e.target.value)}
                  className="col-span-3"
                />
                <p className="text-sm text-gray-500">
                  Laissez 0 pour un lien sans date d'expiration
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setOpenDialog(false)}
                className="mr-2"
              >
                Annuler
              </Button>
              <Button 
                onClick={creerNouveauLien}
                className="bg-blue-600 hover:bg-blue-700" 
                disabled={creatingLink}
              >
                {creatingLink ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Création...
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Créer le lien
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="mb-8">
        <CardHeader className="pb-3">
          <CardTitle>Comment ça fonctionne</CardTitle>
          <CardDescription>
            Ces liens permettent à vos clients de prendre rendez-vous sans avoir besoin de créer un compte au préalable.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <div className="flex items-center mb-2">
                <div className="bg-blue-500 text-white h-6 w-6 rounded-full flex items-center justify-center text-sm font-bold mr-2">
                  1
                </div>
                <h3 className="font-medium text-blue-800">Créez un lien</h3>
              </div>
              <p className="text-sm text-blue-700">
                Générez un lien unique que vous pourrez partager avec vos clients.
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-100">
              <div className="flex items-center mb-2">
                <div className="bg-green-500 text-white h-6 w-6 rounded-full flex items-center justify-center text-sm font-bold mr-2">
                  2
                </div>
                <h3 className="font-medium text-green-800">Partagez-le</h3>
              </div>
              <p className="text-sm text-green-700">
                Envoyez le lien par email, SMS, ou intégrez-le sur votre site web.
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
              <div className="flex items-center mb-2">
                <div className="bg-purple-500 text-white h-6 w-6 rounded-full flex items-center justify-center text-sm font-bold mr-2">
                  3
                </div>
                <h3 className="font-medium text-purple-800">Vos clients réservent</h3>
              </div>
              <p className="text-sm text-purple-700">
                Ils choisissent un créneau et un compte est automatiquement créé pour eux.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="actifs" className="mb-8">
        <TabsList className="mb-4">
          <TabsTrigger value="actifs" className="relative">
            Liens actifs
            {liensActifs.length > 0 && (
              <Badge className="ml-2 bg-blue-500 hover:bg-blue-600">{liensActifs.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="inactifs">
            Liens inactifs
            {liensInactifs.length > 0 && (
              <Badge className="ml-2 bg-gray-500 hover:bg-gray-600">{liensInactifs.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="actifs">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          ) : liensActifs.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
              <Link className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-700 mb-2">Aucun lien actif</h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                Vous n'avez pas encore créé de liens partageables actifs. Créez-en un pour permettre à vos clients de prendre rendez-vous facilement.
              </p>
              <Button 
                onClick={() => setOpenDialog(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Créer mon premier lien
              </Button>
            </div>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Date de création</TableHead>
                    <TableHead>Expiration</TableHead>
                    <TableHead>Utilisations</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {liensActifs.map((lien) => (
                    <TableRow key={lien._id}>
                      <TableCell className="font-medium">
                        <div className="flex flex-col">
                          <span>{lien.nom}</span>
                          {lien.description && (
                            <span className="text-xs text-gray-500 mt-1 line-clamp-1">{lien.description}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(lien.dateCreation)}</TableCell>
                      <TableCell>
                        {lien.dateExpiration ? (
                          formatDate(lien.dateExpiration)
                        ) : (
                          <span className="text-sm text-gray-500">Sans expiration</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                          {lien.utilisations} {lien.utilisations > 1 ? 'utilisations' : 'utilisation'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button 
                            variant="outline" 
                            size="icon" 
                            onClick={() => copierLien(lien.url)}
                            title="Copier le lien"
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="icon"
                            onClick={() => partagerLien(lien.url, lien.nom)}
                            title="Partager le lien"
                          >
                            <Share2 className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="icon"
                            onClick={() => desactiverLien(lien._id)}
                            className="text-amber-600 border-amber-200 hover:bg-amber-50"
                            title="Désactiver le lien"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="inactifs">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          ) : liensInactifs.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
              <Trash2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-700 mb-2">Aucun lien inactif</h3>
              <p className="text-gray-500 max-w-md mx-auto">
                Vous n'avez pas de liens désactivés. Les liens que vous désactivez apparaîtront ici.
              </p>
            </div>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Date de création</TableHead>
                    <TableHead>Désactivé le</TableHead>
                    <TableHead>Utilisations</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {liensInactifs.map((lien) => (
                    <TableRow key={lien._id} className="opacity-70">
                      <TableCell className="font-medium text-gray-500">
                        <div className="flex flex-col">
                          <span>{lien.nom}</span>
                          {lien.description && (
                            <span className="text-xs text-gray-400 mt-1 line-clamp-1">{lien.description}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-500">{formatDate(lien.dateCreation)}</TableCell>
                      <TableCell className="text-gray-500">
                        {lien.dateExpiration ? (
                          formatDate(lien.dateExpiration)
                        ) : (
                          <span className="text-sm text-gray-400">N/A</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">
                          {lien.utilisations} {lien.utilisations > 1 ? 'utilisations' : 'utilisation'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button 
                            variant="outline" 
                            size="icon"
                            onClick={() => supprimerLien(lien._id)}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            title="Supprimer définitivement"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <Separator className="my-8" />

      <div className="mt-10">
        <h2 className="text-2xl font-bold mb-4">Comment partager ces liens avec vos clients</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <ClipboardCopy className="h-5 w-5 mr-2 text-blue-500" />
                Par email ou message
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Copiez le lien et envoyez-le directement à vos clients par email ou message.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-sm text-gray-700 font-medium mb-2">Message type:</p>
                <p className="text-sm text-gray-600 italic">
                  "Bonjour, pour prendre rendez-vous avec moi, veuillez utiliser ce lien: [LIEN]. 
                  Vous pourrez choisir directement un créneau disponible qui vous convient."
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Link className="h-5 w-5 mr-2 text-green-500" />
                Sur votre site web
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Intégrez le lien sur votre site web ou dans votre signature email.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-sm text-gray-700 font-medium mb-2">Code HTML:</p>
                <code className="text-xs bg-gray-100 p-2 rounded block overflow-x-auto">
                  {`<a href="[LIEN]" target="_blank" style="display:inline-block; padding:10px 20px; background-color:#3b82f6; color:white; text-decoration:none; border-radius:4px; font-weight:bold;">Prendre rendez-vous</a>`}
                </code>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default LiensPartagePage;
