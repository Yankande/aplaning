import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Type,
  Mail,
  Phone,
  List,
  CheckSquare,
  Circle,
  Upload,
  Calendar,
  Hash,
  GripVertical,
  Settings,
  Trash2,
  Copy,
  Eye,
  Save
} from 'lucide-react';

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

interface TypeChamp {
  type: ChampFormulaire['type'];
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

const typesChamps: TypeChamp[] = [
  { type: 'text', label: 'Texte simple', icon: Type, description: 'Champ texte libre' },
  { type: 'email', label: 'Email', icon: Mail, description: 'Adresse e-mail valide' },
  { type: 'tel', label: 'Téléphone', icon: Phone, description: 'Numéro de téléphone' },
  { type: 'textarea', label: 'Texte long', icon: Type, description: 'Zone de texte étendue' },
  { type: 'select', label: 'Liste déroulante', icon: List, description: 'Sélection parmi options' },
  { type: 'checkbox', label: 'Case à cocher', icon: CheckSquare, description: 'Choix multiple' },
  { type: 'radio', label: 'Bouton radio', icon: Circle, description: 'Choix unique' },
  { type: 'file', label: 'Fichier', icon: Upload, description: 'Upload de document' },
  { type: 'date', label: 'Date', icon: Calendar, description: 'Sélecteur de date' },
  { type: 'number', label: 'Nombre', icon: Hash, description: 'Valeur numérique' },
];

interface SortableChampProps {
  champ: ChampFormulaire;
  onEdit: (champ: ChampFormulaire) => void;
  onDelete: (id: string) => void;
  onDuplicate: (champ: ChampFormulaire) => void;
}

const SortableChamp: React.FC<SortableChampProps> = ({ champ, onEdit, onDelete, onDuplicate }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: champ.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getTypeIcon = (type: string) => {
    const typeData = typesChamps.find(t => t.type === type);
    if (!typeData) return Type;
    return typeData.icon;
  };

  const TypeIcon = getTypeIcon(champ.type);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3 flex-1">
          <div
            {...attributes}
            {...listeners}
            className="mt-1 cursor-grab hover:cursor-grabbing text-gray-400 hover:text-gray-600"
          >
            <GripVertical className="h-5 w-5" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <TypeIcon className="h-4 w-4 text-blue-600" />
              <span className="font-medium">{champ.label}</span>
              {champ.required && <Badge variant="destructive" className="text-xs">Requis</Badge>}
            </div>
            
            {champ.placeholder && (
              <p className="text-sm text-gray-500 mb-2">
                Placeholder: "{champ.placeholder}"
              </p>
            )}
            
            {champ.options && champ.options.length > 0 && (
              <div className="text-sm text-gray-500 mb-2">
                Options: {champ.options.join(', ')}
              </div>
            )}
            
            <div className="flex gap-1">
              <Badge variant="outline" className="text-xs">
                {typesChamps.find(t => t.type === champ.type)?.label || champ.type}
              </Badge>
              {champ.validation && (
                <Badge variant="outline" className="text-xs">
                  Validation
                </Badge>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(champ)}
          >
            <Settings className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDuplicate(champ)}
          >
            <Copy className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(champ.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

interface CreateurFormulairesProps {
  onSave: (champs: ChampFormulaire[]) => void;
  champsInitiaux?: ChampFormulaire[];
}

const CreateurFormulaires: React.FC<CreateurFormulairesProps> = ({ 
  onSave, 
  champsInitiaux = [] 
}) => {
  const [champs, setChamps] = useState<ChampFormulaire[]>(champsInitiaux);
  const [champEnCours, setChampEnCours] = useState<ChampFormulaire | null>(null);
  const [modeEdition, setModeEdition] = useState(false);
  const [previsualisation, setPrevisualisation] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const ajouterChamp = (type: ChampFormulaire['type']) => {
    const nouveauChamp: ChampFormulaire = {
      id: `champ_${Date.now()}`,
      type,
      label: `Nouveau champ ${typesChamps.find(t => t.type === type)?.label}`,
      required: false,
      ordre: champs.length,
    };

    if (type === 'select' || type === 'radio' || type === 'checkbox') {
      nouveauChamp.options = ['Option 1', 'Option 2'];
    }

    setChampEnCours(nouveauChamp);
    setModeEdition(true);
  };

  const modifierChamp = (champ: ChampFormulaire) => {
    setChampEnCours({ ...champ });
    setModeEdition(true);
  };

  const sauvegarderChamp = () => {
    if (!champEnCours) return;

    const champExistant = champs.find(c => c.id === champEnCours.id);
    if (champExistant) {
      // Modification
      setChamps(prev => prev.map(c => 
        c.id === champEnCours.id ? champEnCours : c
      ));
    } else {
      // Ajout
      setChamps(prev => [...prev, champEnCours]);
    }

    setChampEnCours(null);
    setModeEdition(false);
  };

  const supprimerChamp = (id: string) => {
    setChamps(prev => prev.filter(c => c.id !== id));
  };

  const dupliquerChamp = (champ: ChampFormulaire) => {
    const champDuplique: ChampFormulaire = {
      ...champ,
      id: `champ_${Date.now()}`,
      label: `${champ.label} (copie)`,
      ordre: champs.length,
    };
    setChamps(prev => [...prev, champDuplique]);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setChamps((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over?.id);

        const newItems = arrayMove(items, oldIndex, newIndex);
        return newItems.map((item, index) => ({ ...item, ordre: index }));
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
      {/* Palette de composants */}
      <div className="lg:col-span-1">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-lg">Composants</CardTitle>
            <CardDescription>Glissez-déposez pour ajouter</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {typesChamps.map((type) => {
              const IconComponent = type.icon;
              return (
                <Button
                  key={type.type}
                  variant="outline"
                  className="w-full justify-start h-auto py-3"
                  onClick={() => ajouterChamp(type.type)}
                >
                  <div className="flex items-center gap-3">
                    <IconComponent className="h-4 w-4" />
                    <div className="text-left">
                      <div className="font-medium">{type.label}</div>
                      <div className="text-xs text-gray-500">{type.description}</div>
                    </div>
                  </div>
                </Button>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Zone de construction */}
      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Constructeur de formulaire</CardTitle>
                <CardDescription>
                  {champs.length} champ{champs.length > 1 ? 's' : ''} configuré{champs.length > 1 ? 's' : ''}
                </CardDescription>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPrevisualisation(true)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Aperçu
                </Button>
                
                <Button
                  size="sm"
                  onClick={() => onSave(champs)}
                  disabled={champs.length === 0}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Sauvegarder
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            {champs.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Type className="mx-auto h-12 w-12 mb-4 text-gray-300" />
                <h3 className="font-medium mb-2">Aucun champ ajouté</h3>
                <p className="text-sm">
                  Sélectionnez un type de champ dans la palette pour commencer
                </p>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={champs.map(c => c.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3">
                    {champs.map((champ) => (
                      <SortableChamp
                        key={champ.id}
                        champ={champ}
                        onEdit={modifierChamp}
                        onDelete={supprimerChamp}
                        onDuplicate={dupliquerChamp}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Panneau de propriétés */}
      <div className="lg:col-span-1">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-lg">Propriétés</CardTitle>
            <CardDescription>
              {champEnCours ? 'Configuration du champ' : 'Sélectionnez un champ'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {champEnCours ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="label">Libellé *</Label>
                  <Input
                    id="label"
                    value={champEnCours.label}
                    onChange={(e) => setChampEnCours(prev => prev ? {
                      ...prev,
                      label: e.target.value
                    } : null)}
                  />
                </div>

                {['text', 'email', 'tel', 'textarea', 'number'].includes(champEnCours.type) && (
                  <div className="space-y-2">
                    <Label htmlFor="placeholder">Placeholder</Label>
                    <Input
                      id="placeholder"
                      value={champEnCours.placeholder || ''}
                      onChange={(e) => setChampEnCours(prev => prev ? {
                        ...prev,
                        placeholder: e.target.value
                      } : null)}
                    />
                  </div>
                )}

                {['select', 'radio', 'checkbox'].includes(champEnCours.type) && (
                  <div className="space-y-2">
                    <Label>Options</Label>
                    {champEnCours.options?.map((option, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...(champEnCours.options || [])];
                            newOptions[index] = e.target.value;
                            setChampEnCours(prev => prev ? {
                              ...prev,
                              options: newOptions
                            } : null);
                          }}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newOptions = champEnCours.options?.filter((_, i) => i !== index);
                            setChampEnCours(prev => prev ? {
                              ...prev,
                              options: newOptions
                            } : null);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newOptions = [...(champEnCours.options || []), 'Nouvelle option'];
                        setChampEnCours(prev => prev ? {
                          ...prev,
                          options: newOptions
                        } : null);
                      }}
                    >
                      Ajouter option
                    </Button>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="required"
                    checked={champEnCours.required}
                    onCheckedChange={(checked) => setChampEnCours(prev => prev ? {
                      ...prev,
                      required: !!checked
                    } : null)}
                  />
                  <Label htmlFor="required">Champ requis</Label>
                </div>

                <div className="pt-4 border-t">
                  <Button onClick={sauvegarderChamp} className="w-full">
                    {champs.find(c => c.id === champEnCours.id) ? 'Modifier' : 'Ajouter'} le champ
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Settings className="mx-auto h-8 w-8 mb-2 text-gray-300" />
                <p className="text-sm">
                  Cliquez sur un champ ou ajoutez-en un nouveau pour voir ses propriétés
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal d'édition */}
      <Dialog open={modeEdition} onOpenChange={setModeEdition}>
        <DialogContent className="max-w-[calc(100%-32px)] p-4 sm:p-6">
          <DialogHeader className="space-y-1 sm:space-y-2">
            <DialogTitle className="text-base sm:text-lg">
              {champEnCours && champs.find(c => c.id === champEnCours.id) ? 'Modifier' : 'Ajouter'} un champ
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Configurez les propriétés de votre champ de formulaire
            </DialogDescription>
          </DialogHeader>
          
          {/* Le contenu sera le même que dans le panneau de propriétés */}
          <div className="py-3 sm:py-4">
            <Button 
              onClick={sauvegarderChamp}
              className="w-full sm:w-auto text-sm"
            >
              Confirmer
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de prévisualisation */}
      <Dialog open={previsualisation} onOpenChange={setPrevisualisation}>
        <DialogContent className="max-w-2xl max-w-[calc(100%-32px)] p-4 sm:p-6">
          <DialogHeader className="space-y-1 sm:space-y-2">
            <DialogTitle className="text-base sm:text-lg">Aperçu du formulaire</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Voici comment votre formulaire apparaîtra aux utilisateurs
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {champs.map((champ) => (
              <div key={champ.id} className="space-y-2">
                <Label>
                  {champ.label}
                  {champ.required && <span className="text-red-500 ml-1">*</span>}
                </Label>
                
                {champ.type === 'text' && (
                  <Input placeholder={champ.placeholder} disabled />
                )}
                {champ.type === 'email' && (
                  <Input type="email" placeholder={champ.placeholder} disabled />
                )}
                {champ.type === 'tel' && (
                  <Input type="tel" placeholder={champ.placeholder} disabled />
                )}
                {champ.type === 'select' && (
                  <Select disabled>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une option" />
                    </SelectTrigger>
                    <SelectContent>
                      {champ.options?.map((option, index) => (
                        <SelectItem key={index} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {/* Autres types à implémenter */}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreateurFormulaires;
