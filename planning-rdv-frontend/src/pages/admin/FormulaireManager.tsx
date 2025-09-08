import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  FileText, 
  Send, 
  Archive,
  Copy,
  History
} from 'lucide-react';
import CreateurFormulaires from '@/components/CreateurFormulaires';

interface ChampFormulaire {
  id: string;
  type: 'text' | 'email' | 'tel' | 'select' | 'checkbox' | 'radio' | 'file' | 'textarea' | 'date' | 'number';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
  conditional?: {
    dependsOn: string;
    value: any;
  };
  ordre: number;
}

interface FormulaireDynamique {
  id: string;
  nom: string;
  description?: string;
  typeRendezVous: {
    id: string;
    nom: string;
    couleur: string;
  };
  champs: ChampFormulaire[];
  statut: 'BROUILLON' | 'PUBLIE' | 'ARCHIVE';
  version: number;
  dateCreation: string;
  dateModification: string;
  createdBy: {
    nom: string;
    prenom: string;
  };
  parametres: {
    couleurTheme?: string;
    logoUrl?: string;
    messageAccueil?: string;
    messageConfirmation?: string;
    redirectionUrl?: string;
    notificationEmail?: boolean;
    notificationSms?: boolean;
  };
}

interface TypeRendezVous {
  id: string;
  nom: string;
  couleur: string;
  icone: string;
}

const FormulaireManager: React.FC = () => {
  const [formulaires, setFormulaires] = useState<FormulaireDynamique[]>([]);
  const [typesRdv, setTypesRdv] = useState<TypeRendezVous[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtreStatut, setFiltreStatut] = useState<string>('tous');
  const [recherche, setRecherche] = useState('');
  const [formulaireSelectionne, setFormulaireSelectionne] = useState<FormulaireDynamique | null>(null);
  const [modeCreation, setModeCreation] = useState(false);

  // États pour le créateur de formulaires
  const [nouveauFormulaire, setNouveauFormulaire] = useState({
    nom: '',
    description: '',
    typeRendezVous: '',
    champs: [] as ChampFormulaire[],
    parametres: {
      couleurTheme: '#0066CC',
      messageAccueil: '',
      messageConfirmation: '',
      notificationEmail: true,
      notificationSms: false
    }
  });

  useEffect(() => {
    chargerFormulaires();
    chargerTypesRdv();
  }, []);

  const chargerFormulaires = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/formulaires', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setFormulaires(data.data);
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les formulaires",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const chargerTypesRdv = async () => {
    try {
      const response = await fetch('/api/types-rdv', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTypesRdv(data.data);
      }
    } catch (error) {
      console.error('Erreur chargement types RDV:', error);
    }
  };

  const publierFormulaire = async (id: string) => {
    try {
      const response = await fetch(`/api/formulaires/${id}/publier`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Formulaire publié avec succès"
        });
        chargerFormulaires();
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de publier le formulaire",
        variant: "destructive"
      });
    }
  };

  const depublierFormulaire = async (id: string) => {
    try {
      const response = await fetch(`/api/formulaires/${id}/depublier`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Formulaire dépublié avec succès"
        });
        chargerFormulaires();
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de dépublier le formulaire",
        variant: "destructive"
      });
    }
  };

  const supprimerFormulaire = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce formulaire ?')) return;

    try {
      const response = await fetch(`/api/formulaires/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Formulaire supprimé avec succès"
        });
        chargerFormulaires();
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le formulaire",
        variant: "destructive"
      });
    }
  };

  const creerFormulaire = async () => {
    try {
      if (!nouveauFormulaire.nom || !nouveauFormulaire.typeRendezVous) {
        toast({
          title: "Erreur",
          description: "Veuillez remplir tous les champs obligatoires",
          variant: "destructive"
        });
        return;
      }

      const response = await fetch('/api/formulaires', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(nouveauFormulaire)
      });

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Formulaire créé avec succès"
        });
        setModeCreation(false);
        setNouveauFormulaire({
          nom: '',
          description: '',
          typeRendezVous: '',
          champs: [],
          parametres: {
            couleurTheme: '#0066CC',
            messageAccueil: '',
            messageConfirmation: '',
            notificationEmail: true,
            notificationSms: false
          }
        });
        chargerFormulaires();
      } else {
        const errorData = await response.json();
        toast({
          title: "Erreur",
          description: errorData.message || "Erreur lors de la création",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de créer le formulaire",
        variant: "destructive"
      });
    }
  };

  const getStatutBadge = (statut: string) => {
    const styles = {
      BROUILLON: "bg-gray-100 text-gray-800",
      PUBLIE: "bg-green-100 text-green-800",
      ARCHIVE: "bg-orange-100 text-orange-800"
    };

    return (
      <Badge className={styles[statut as keyof typeof styles]}>
        {statut}
      </Badge>
    );
  };

  const formulairesFiltres = formulaires.filter(formulaire => {
    const matchStatut = filtreStatut === 'tous' || formulaire.statut === filtreStatut;
    const matchRecherche = formulaire.nom.toLowerCase().includes(recherche.toLowerCase()) ||
                          formulaire.description?.toLowerCase().includes(recherche.toLowerCase());
    return matchStatut && matchRecherche;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestionnaire de Formulaires</h1>
          <p className="text-gray-600 mt-2">Créez et gérez les formulaires dynamiques pour vos types de rendez-vous</p>
        </div>
        
        <Dialog open={modeCreation} onOpenChange={setModeCreation}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Nouveau Formulaire
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" aria-describedby="create-form-description">
            <DialogHeader>
              <DialogTitle>Créer un nouveau formulaire</DialogTitle>
              <DialogDescription id="create-form-description">
                Configurez un formulaire dynamique pour un type de rendez-vous
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Informations de base */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom du formulaire *</Label>
                  <Input
                    id="nom"
                    value={nouveauFormulaire.nom}
                    onChange={(e) => setNouveauFormulaire(prev => ({
                      ...prev,
                      nom: e.target.value
                    }))}
                    placeholder="Ex: Formulaire Visa Tourisme"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="typeRdv">Type de rendez-vous *</Label>
                  <Select
                    value={nouveauFormulaire.typeRendezVous}
                    onValueChange={(value: string) => setNouveauFormulaire(prev => ({
                      ...prev,
                      typeRendezVous: value
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un type" />
                    </SelectTrigger>
                    <SelectContent>
                      {typesRdv.map(type => (
                        <SelectItem key={type.id} value={type.id}>
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: type.couleur }}
                            />
                            {type.nom}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={nouveauFormulaire.description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNouveauFormulaire(prev => ({
                    ...prev,
                    description: e.target.value
                  }))}
                  placeholder="Description du formulaire..."
                  rows={3}
                />
              </div>

              {/* Créateur de champs - Composant complexe */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Champs du formulaire</h3>
                <CreateurFormulaires
                  champsInitiaux={nouveauFormulaire.champs}
                  onSave={(champs: ChampFormulaire[]) => {
                    setNouveauFormulaire(prev => ({
                      ...prev,
                      champs: champs
                    }));
                  }}
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setModeCreation(false)}
                >
                  Annuler
                </Button>
                <Button onClick={creerFormulaire}>
                  Créer le formulaire
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-full sm:w-auto">
              <Input
                placeholder="Rechercher un formulaire..."
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                className="min-w-[300px]"
              />
            </div>
            
            <Select value={filtreStatut} onValueChange={setFiltreStatut}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tous">Tous les statuts</SelectItem>
                <SelectItem value="BROUILLON">Brouillon</SelectItem>
                <SelectItem value="PUBLIE">Publié</SelectItem>
                <SelectItem value="ARCHIVE">Archivé</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Liste des formulaires */}
      <div className="grid gap-6">
        {formulairesFiltres.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-semibold text-gray-900">Aucun formulaire</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Commencez par créer votre premier formulaire dynamique.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          formulairesFiltres.map((formulaire) => (
            <Card key={formulaire.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-xl">{formulaire.nom}</CardTitle>
                      {getStatutBadge(formulaire.statut)}
                      <Badge variant="outline">v{formulaire.version}</Badge>
                    </div>
                    
                    <CardDescription>
                      {formulaire.description || 'Aucune description'}
                    </CardDescription>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: formulaire.typeRendezVous.couleur }}
                        />
                        {formulaire.typeRendezVous.nom}
                      </div>
                      <span>•</span>
                      <span>{formulaire.champs.length} champs</span>
                      <span>•</span>
                      <span>Créé par {formulaire.createdBy.prenom} {formulaire.createdBy.nom}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFormulaireSelectionne(formulaire)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>

                    {formulaire.statut === 'BROUILLON' && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {/* Ouvrir éditeur */}}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => publierFormulaire(formulaire.id)}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => supprimerFormulaire(formulaire.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}

                    {formulaire.statut === 'PUBLIE' && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {/* Créer nouvelle version */}}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => depublierFormulaire(formulaire.id)}
                        >
                          <Archive className="h-4 w-4" />
                        </Button>
                      </>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {/* Voir historique versions */}}
                    >
                      <History className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>

      {/* Modal de prévisualisation */}
      {formulaireSelectionne && (
        <Dialog open={!!formulaireSelectionne} onOpenChange={() => setFormulaireSelectionne(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" aria-describedby="preview-form-description">
            <DialogHeader>
              <DialogTitle>Prévisualisation : {formulaireSelectionne.nom}</DialogTitle>
              <DialogDescription id="preview-form-description">
                Aperçu du formulaire tel qu'il apparaîtra aux utilisateurs
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Aperçu du formulaire */}
              <div className="border rounded-lg p-6 bg-gray-50">
                <h3 className="text-lg font-semibold mb-4">{formulaireSelectionne.nom}</h3>
                {formulaireSelectionne.description && (
                  <p className="text-gray-600 mb-6">{formulaireSelectionne.description}</p>
                )}
                
                <div className="space-y-4">
                  {formulaireSelectionne.champs.map((champ) => (
                    <div key={champ.id} className="space-y-2">
                      <Label>
                        {champ.label}
                        {champ.required && <span className="text-red-500 ml-1">*</span>}
                      </Label>
                      
                      {champ.type === 'text' && (
                        <Input placeholder={champ.placeholder} disabled />
                      )}
                      {champ.type === 'textarea' && (
                        <Textarea placeholder={champ.placeholder} disabled rows={3} />
                      )}
                      {champ.type === 'select' && (
                        <Select disabled>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner une option" />
                          </SelectTrigger>
                        </Select>
                      )}
                      {/* Autres types de champs à implémenter */}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default FormulaireManager;
