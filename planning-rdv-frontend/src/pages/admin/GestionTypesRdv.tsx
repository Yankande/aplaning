import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Calendar, 
  Clock, 
  Save, 
  X,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface TypeRdv {
  _id: string;
  nom: string;
  description: string;
  duree: number;
  couleur: string;
  actif: boolean;
  creneauxDisponibles: Array<{
    jourSemaine: number;
    heureDebut: string;
    heureFin: string;
    intervalleMinutes: number;
    actif: boolean;
  }>;
  formulaire?: {
    champs: Array<{
      nom: string;
      type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'date';
      label: string;
      obligatoire: boolean;
      options?: string[];
      placeholder?: string;
    }>;
  };
}

interface CreneauConfig {
  jourSemaine: number;
  heureDebut: string;
  heureFin: string;
  intervalleMinutes: number;
  actif: boolean;
}

const GestionTypesRdv: React.FC = () => {
  const [typesRdv, setTypesRdv] = useState<TypeRdv[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingType, setEditingType] = useState<TypeRdv | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const joursMapping = [
    { value: 0, label: 'Dimanche' },
    { value: 1, label: 'Lundi' },
    { value: 2, label: 'Mardi' },
    { value: 3, label: 'Mercredi' },
    { value: 4, label: 'Jeudi' },
    { value: 5, label: 'Vendredi' },
    { value: 6, label: 'Samedi' }
  ];

  const couleursPredefinies = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B',
    '#8B5CF6', '#F97316', '#06B6D4', '#84CC16',
    '#EC4899', '#6366F1', '#14B8A6', '#F43F5E'
  ];

  useEffect(() => {
    chargerTypesRdv();
  }, []);

  const chargerTypesRdv = async () => {
    try {
      setLoading(true);
      
      // Simulation de chargement des données
      setTimeout(() => {
        const typesSimules: TypeRdv[] = [
          {
            _id: '1',
            nom: 'Consultation Générale',
            description: 'Consultation médicale générale de 30 minutes',
            duree: 30,
            couleur: '#3B82F6',
            actif: true,
            creneauxDisponibles: [
              {
                jourSemaine: 1,
                heureDebut: '09:00',
                heureFin: '12:00',
                intervalleMinutes: 30,
                actif: true
              },
              {
                jourSemaine: 1,
                heureDebut: '14:00',
                heureFin: '17:00',
                intervalleMinutes: 30,
                actif: true
              }
            ]
          },
          {
            _id: '2',
            nom: 'Urgence',
            description: 'Rendez-vous urgents prioritaires',
            duree: 15,
            couleur: '#EF4444',
            actif: true,
            creneauxDisponibles: [
              {
                jourSemaine: 1,
                heureDebut: '08:00',
                heureFin: '18:00',
                intervalleMinutes: 15,
                actif: true
              }
            ]
          }
        ];
        
        setTypesRdv(typesSimules);
        setLoading(false);
      }, 1000);
      
    } catch (error) {
      console.error('Erreur lors du chargement des types RDV:', error);
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    const nouveauType: TypeRdv = {
      _id: Date.now().toString(),
      nom: '',
      description: '',
      duree: 30,
      couleur: couleursPredefinies[0],
      actif: true,
      creneauxDisponibles: []
    };
    
    setEditingType(nouveauType);
    setIsCreatingNew(true);
  };

  const handleEdit = (type: TypeRdv) => {
    setEditingType({ ...type });
    setIsCreatingNew(false);
  };

  const handleSave = async () => {
    if (!editingType) return;

    try {
      if (isCreatingNew) {
        setTypesRdv(prev => [...prev, editingType]);
      } else {
        setTypesRdv(prev =>
          prev.map(type =>
            type._id === editingType._id ? editingType : type
          )
        );
      }

      setEditingType(null);
      setIsCreatingNew(false);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce type de rendez-vous ?')) {
      try {
        setTypesRdv(prev => prev.filter(type => type._id !== id));
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  const handleCancel = () => {
    setEditingType(null);
    setIsCreatingNew(false);
  };

  const addCreneau = () => {
    if (!editingType) return;
    
    const nouveauCreneau: CreneauConfig = {
      jourSemaine: 1,
      heureDebut: '09:00',
      heureFin: '17:00',
      intervalleMinutes: 30,
      actif: true
    };

    setEditingType({
      ...editingType,
      creneauxDisponibles: [...editingType.creneauxDisponibles, nouveauCreneau]
    });
  };

  const updateCreneau = (index: number, creneau: CreneauConfig) => {
    if (!editingType) return;
    
    const nouveauxCreneaux = [...editingType.creneauxDisponibles];
    nouveauxCreneaux[index] = creneau;
    
    setEditingType({
      ...editingType,
      creneauxDisponibles: nouveauxCreneaux
    });
  };

  const removeCreneau = (index: number) => {
    if (!editingType) return;
    
    const nouveauxCreneaux = editingType.creneauxDisponibles.filter((_, i) => i !== index);
    
    setEditingType({
      ...editingType,
      creneauxDisponibles: nouveauxCreneaux
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Types de Rendez-vous</h1>
          <p className="text-gray-600">
            Gérez les différents types de rendez-vous et leurs créneaux disponibles
          </p>
        </div>
        
        <Button onClick={handleCreateNew} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Nouveau type
        </Button>
      </div>

      {/* Formulaire d'édition */}
      {editingType && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle>
              {isCreatingNew ? 'Créer un nouveau type de RDV' : 'Modifier le type de RDV'}
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nom">Nom du type de RDV</Label>
                <Input
                  id="nom"
                  value={editingType.nom}
                  onChange={(e) => setEditingType({ ...editingType, nom: e.target.value })}
                  placeholder="Ex: Consultation Générale"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="duree">Durée (minutes)</Label>
                <Input
                  id="duree"
                  type="number"
                  value={editingType.duree}
                  onChange={(e) => setEditingType({ ...editingType, duree: parseInt(e.target.value) || 30 })}
                  min="5"
                  max="240"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={editingType.description}
                onChange={(e) => setEditingType({ ...editingType, description: e.target.value })}
                placeholder="Description du type de rendez-vous"
                rows={3}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Couleur</Label>
              <div className="flex gap-2 flex-wrap">
                {couleursPredefinies.map(couleur => (
                  <button
                    key={couleur}
                    type="button"
                    className={`w-8 h-8 rounded-full border-2 ${
                      editingType.couleur === couleur 
                        ? 'border-gray-900 shadow-md' 
                        : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: couleur }}
                    onClick={() => setEditingType({ ...editingType, couleur })}
                  />
                ))}
              </div>
            </div>

            {/* Configuration des créneaux */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Créneaux disponibles</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addCreneau}
                  className="flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Ajouter
                </Button>
              </div>
              
              {editingType.creneauxDisponibles.map((creneau, index) => (
                <div key={index} className="p-4 border rounded-lg bg-white space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Créneau {index + 1}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeCreneau(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <Label className="text-xs">Jour</Label>
                      <select
                        value={creneau.jourSemaine}
                        onChange={(e) => updateCreneau(index, { 
                          ...creneau, 
                          jourSemaine: parseInt(e.target.value) 
                        })}
                        className="w-full px-2 py-1 border rounded text-sm"
                      >
                        {joursMapping.map(jour => (
                          <option key={jour.value} value={jour.value}>
                            {jour.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <Label className="text-xs">Début</Label>
                      <Input
                        type="time"
                        value={creneau.heureDebut}
                        onChange={(e) => updateCreneau(index, { 
                          ...creneau, 
                          heureDebut: e.target.value 
                        })}
                        className="text-sm"
                      />
                    </div>
                    
                    <div>
                      <Label className="text-xs">Fin</Label>
                      <Input
                        type="time"
                        value={creneau.heureFin}
                        onChange={(e) => updateCreneau(index, { 
                          ...creneau, 
                          heureFin: e.target.value 
                        })}
                        className="text-sm"
                      />
                    </div>
                    
                    <div>
                      <Label className="text-xs">Intervalle (min)</Label>
                      <Input
                        type="number"
                        value={creneau.intervalleMinutes}
                        onChange={(e) => updateCreneau(index, { 
                          ...creneau, 
                          intervalleMinutes: parseInt(e.target.value) || 30 
                        })}
                        min="5"
                        max="120"
                        className="text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={handleCancel}>
                <X className="w-4 h-4 mr-2" />
                Annuler
              </Button>
              <Button onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                Sauvegarder
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Liste des types de RDV */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {typesRdv.map(type => (
          <Card key={type._id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: type.couleur }}
                  />
                  <div>
                    <CardTitle className="text-lg">{type.nom}</CardTitle>
                    <CardDescription className="text-sm">
                      {type.description}
                    </CardDescription>
                  </div>
                </div>
                
                <Badge variant={type.actif ? 'default' : 'secondary'}>
                  {type.actif ? (
                    <CheckCircle className="w-3 h-3 mr-1" />
                  ) : (
                    <AlertCircle className="w-3 h-3 mr-1" />
                  )}
                  {type.actif ? 'Actif' : 'Inactif'}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {type.duree} min
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {type.creneauxDisponibles.length} créneaux
                </div>
              </div>
              
              {type.creneauxDisponibles.length > 0 && (
                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-1">Disponibilités :</p>
                  <div className="space-y-1">
                    {type.creneauxDisponibles.slice(0, 2).map((creneau, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {joursMapping.find(j => j.value === creneau.jourSemaine)?.label}
                        </span>
                        <span className="text-xs">
                          {creneau.heureDebut} - {creneau.heureFin}
                        </span>
                      </div>
                    ))}
                    {type.creneauxDisponibles.length > 2 && (
                      <p className="text-xs text-gray-500">
                        +{type.creneauxDisponibles.length - 2} autres...
                      </p>
                    )}
                  </div>
                </div>
              )}
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(type)}
                  className="flex-1"
                >
                  <Edit className="w-3 h-3 mr-1" />
                  Modifier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(type._id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Message si aucun type */}
      {typesRdv.length === 0 && !loading && (
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun type de rendez-vous
            </h3>
            <p className="text-gray-600 mb-6">
              Commencez par créer un premier type de rendez-vous pour votre organisation.
            </p>
            <Button onClick={handleCreateNew}>
              <Plus className="w-4 h-4 mr-2" />
              Créer le premier type
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GestionTypesRdv;
