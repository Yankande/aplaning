import React, { useState, useEffect } from 'react';
import { Plus, Edit2, ToggleLeft, ToggleRight, Trash2, Clock, Save, X } from 'lucide-react';
import { apiService } from '../../services/api.service';
import { useToast } from '../../hooks/use-toast';
import type { TypeRendezVousResponse } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';

interface FormData {
  nom: string;
  duree: number;
  description: string;
}

export const TypesCreneauxManager: React.FC = () => {
  const [types, setTypes] = useState<TypeRendezVousResponse[]>([]);
  const [filter, setFilter] = useState<'all' | 'actif' | 'inactif'>('all');
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    nom: '',
    duree: 30,
    description: ''
  });
  const { toast } = useToast();

  // Charger les types de créneaux
  const loadTypes = async () => {
    try {
      setLoading(true);
      const response = await apiService.getOperatorTypesRdv();
      if (response.success) {
        setTypes(response.data);
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les types de créneaux",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Créer un nouveau type
  const handleCreate = async () => {
    if (!formData.nom.trim() || formData.duree <= 0) {
      toast({
        title: "Erreur",
        description: "Le nom et la durée sont obligatoires",
        variant: "destructive"
      });
      return;
    }

    try {
      // Récupérer l'ID opérateur depuis le localStorage
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const operateurId = user?._id || user?.id;
      if (!operateurId || typeof operateurId !== 'string' || operateurId.length !== 24) {
        toast({
          title: "Erreur",
          description: "ID opérateur invalide ou manquant",
          variant: "destructive"
        });
        return;
      }
      const payload = {
        ...formData,
        operateur: operateurId,
        couleur: '#3B82F6', // couleur par défaut, à personnaliser si besoin
      };
      const response = await apiService.createOperatorTypeRdv(payload);
      if (response.success) {
        toast({
          title: "Succès",
          description: "Type de créneau créé avec succès"
        });
        setFormData({ nom: '', duree: 30, description: '' });
        setShowAddForm(false);
        loadTypes();
      }
    } catch (error: any) {
      let message = error?.message || "Erreur lors de la création";
      if (typeof message === 'string' && message.startsWith('Error: ')) {
        message = message.replace(/^Error: /, '');
      }
      toast({
        title: "Erreur",
        description: message,
        variant: "destructive"
      });
    }
  };

  // Mettre à jour un type
  const handleUpdate = async (id: string) => {
    try {
      const response = await apiService.updateOperatorTypeRdv(id, formData);
      if (response.success) {
        toast({
          title: "Succès",
          description: "Type de créneau modifié avec succès"
        });
        setEditingId(null);
        setFormData({ nom: '', duree: 30, description: '' });
        loadTypes();
      }
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la modification",
        variant: "destructive"
      });
    }
  };

  // Activer/désactiver un type
  const handleToggle = async (id: string) => {
    try {
      const response = await apiService.toggleOperatorTypeRdv(id);
      if (response.success) {
        toast({
          title: "Succès",
          description: "Statut modifié avec succès"
        });
        loadTypes();
      }
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors du changement de statut",
        variant: "destructive"
      });
    }
  };

  // Supprimer un type
  const handleDelete = async (id: string, nom: string) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer le type "${nom}" ? Cette action est irréversible.`)) {
      return;
    }

    try {
      const response = await apiService.deleteOperatorTypeRdv(id);
      
      // Vérifier la réponse
      if (response.success) {
        toast({
          title: "Succès",
          description: "Type de créneau supprimé avec succès"
        });
        loadTypes(); // Recharger la liste
      } else {
        // Si on a une réponse mais success est false
        toast({
          title: "Erreur",
          description: response.message || "Échec de la suppression",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      // Extraire le message d'erreur pour l'afficher
      let errorMessage = "Erreur lors de la suppression";
      
      if (error.message) {
        // Nettoyer le message d'erreur si besoin
        errorMessage = error.message.replace('Error: ', '');
      }
      
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive"
      });
    //  console.error("Erreur détaillée:", error);
    }
  };

  // Commencer l'édition
  const startEdit = (type: TypeRendezVousResponse) => {
    setEditingId(type._id);
    setFormData({
      nom: type.nom,
      duree: type.duree,
      description: type.description || ''
    });
  };

  // Annuler l'édition
  const cancelEdit = () => {
    setEditingId(null);
    setFormData({ nom: '', duree: 30, description: '' });
  };

  useEffect(() => {
    loadTypes();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Gestion des Types de Créneaux</h1>
        <Button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Nouveau Type
        </Button>
      </div>

      {/* Formulaire d'ajout */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Ajouter un Type de Créneau</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nom">Nom du type *</Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) => setFormData({...formData, nom: e.target.value})}
                  placeholder="Ex: Consultation, Urgence..."
                />
              </div>
              <div>
                <Label htmlFor="duree">Durée (minutes) *</Label>
                <Input
                  id="duree"
                  type="number"
                  min="1"
                  value={formData.duree}
                  onChange={(e) => setFormData({...formData, duree: parseInt(e.target.value) || 30})}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Description optionnelle du type de créneau"
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleCreate}>
                <Save className="h-4 w-4 mr-2" />
                Créer
              </Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                <X className="h-4 w-4 mr-2" />
                Annuler
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filtres d'affichage */}
      <div className="flex gap-2 mb-4">
        <Button variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>Tous</Button>
        <Button variant={filter === 'actif' ? 'default' : 'outline'} onClick={() => setFilter('actif')}>Actifs</Button>
        <Button variant={filter === 'inactif' ? 'default' : 'outline'} onClick={() => setFilter('inactif')}>Inactifs</Button>
      </div>
      {/* Liste des types */}
      <div className="grid gap-4">
        {loading ? (
          <div className="text-center py-8">Chargement...</div>
        ) : types.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">Aucun type de créneau trouvé</p>
              <Button 
                onClick={() => setShowAddForm(true)} 
                className="mt-4"
                variant="outline"
              >
                Créer votre premier type
              </Button>
            </CardContent>
          </Card>
        ) : (
          types
            .filter(type => {
              if (filter === 'all') return true;
              if (filter === 'actif') return type.actif;
              if (filter === 'inactif') return !type.actif;
              return true;
            })
            .map((type) => (
            <Card key={type._id}>
              <CardContent className="p-4">
                {editingId === type._id ? (
                  // Mode édition
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor={`edit-nom-${type._id}`}>Nom du type</Label>
                        <Input
                          id={`edit-nom-${type._id}`}
                          value={formData.nom}
                          onChange={(e) => setFormData({...formData, nom: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`edit-duree-${type._id}`}>Durée (minutes)</Label>
                        <Input
                          id={`edit-duree-${type._id}`}
                          type="number"
                          min="1"
                          value={formData.duree}
                          onChange={(e) => setFormData({...formData, duree: parseInt(e.target.value) || 30})}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor={`edit-description-${type._id}`}>Description</Label>
                      <Textarea
                        id={`edit-description-${type._id}`}
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        rows={2}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleUpdate(type._id)}>
                        <Save className="h-4 w-4 mr-2" />
                        Sauvegarder
                      </Button>
                      <Button size="sm" variant="outline" onClick={cancelEdit}>
                        <X className="h-4 w-4 mr-2" />
                        Annuler
                      </Button>
                    </div>
                  </div>
                ) : (
                  // Mode affichage
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{type.nom}</h3>
                        <Badge variant={type.actif ? "default" : "secondary"}>
                          {type.actif ? "Actif" : "Inactif"}
                        </Badge>
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Clock className="h-4 w-4" />
                          {type.duree} min
                        </div>
                      </div>
                      {type.description && (
                        <p className="text-gray-600 text-sm">{type.description}</p>
                      )}
                  <p className="text-xs text-gray-400 mt-1">
                    Créé le {type.createdAt && !isNaN(Date.parse(type.createdAt)) ? new Date(type.createdAt).toLocaleString() : 'Date inconnue'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(type)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggle(type._id)}
                      >
                        {type.actif ? (
                          <ToggleRight className="h-4 w-4 text-green-600" />
                        ) : (
                          <ToggleLeft className="h-4 w-4 text-gray-400" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(type._id, type.nom)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default TypesCreneauxManager;
