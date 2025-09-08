import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  Eye,
  Type,
  Mail,
  Phone,
  Calendar,
  FileText,
  CheckSquare,
  Circle,
  List,
  Upload,
  Hash,
  GripVertical,
  MousePointer,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface FormField {
  id: string;
  type: 'text' | 'email' | 'tel' | 'date' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'file' | 'number';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
}

interface FormTemplate {
  id: string;
  titre: string;
  description: string;
  typeRdv: string;
  statut: 'brouillon' | 'actif';
  etapes: {
    id: string;
    titre: string;
    description: string;
    fields: FormField[];
  }[];
  dateCreation: Date;
  dateModification: Date;
}

const FIELD_TYPES = [
  { value: 'text', label: 'Texte', icon: Type },
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'tel', label: 'Téléphone', icon: Phone },
  { value: 'date', label: 'Date', icon: Calendar },
  { value: 'textarea', label: 'Zone de texte', icon: FileText },
  { value: 'select', label: 'Liste déroulante', icon: List },
  { value: 'radio', label: 'Boutons radio', icon: Circle },
  { value: 'checkbox', label: 'Cases à cocher', icon: CheckSquare },
  { value: 'file', label: 'Fichier', icon: Upload },
  { value: 'number', label: 'Nombre', icon: Hash },
];

interface FormBuilderProps {
  template?: FormTemplate;
  onSave: (template: FormTemplate) => void;
  onCancel: () => void;
}

const FormBuilder: React.FC<FormBuilderProps> = ({ template, onSave, onCancel }) => {
  const [formData, setFormData] = useState<FormTemplate>(
    template || {
      id: Date.now().toString(),
      titre: 'Nouveau formulaire',
      description: '',
      typeRdv: '',
      statut: 'brouillon',
      etapes: [
        {
          id: 'etape-1',
          titre: 'Informations personnelles',
          description: 'Veuillez renseigner vos informations personnelles',
          fields: []
        }
      ],
      dateCreation: new Date(),
      dateModification: new Date(),
    }
  );

  const [activeStep, setActiveStep] = useState(0);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [draggedField, setDraggedField] = useState<FormField | null>(null);
  const [draggedFromPalette, setDraggedFromPalette] = useState<string | null>(null);
  const [dropZoneActive, setDropZoneActive] = useState(false);

  const updateFormTitle = (titre: string) => {
    setFormData({ ...formData, titre, dateModification: new Date() });
  };

  const updateFormDescription = (description: string) => {
    setFormData({ ...formData, description, dateModification: new Date() });
  };

  const addStep = () => {
    const newStep = {
      id: `etape-${Date.now()}`,
      titre: `Étape ${formData.etapes.length + 1}`,
      description: 'Description de l\'étape',
      fields: []
    };
    setFormData({
      ...formData,
      etapes: [...formData.etapes, newStep],
      dateModification: new Date()
    });
  };

  const updateStep = (stepIndex: number, updates: Partial<typeof formData.etapes[0]>) => {
    const newEtapes = [...formData.etapes];
    newEtapes[stepIndex] = { ...newEtapes[stepIndex], ...updates };
    setFormData({ ...formData, etapes: newEtapes, dateModification: new Date() });
  };

  const deleteStep = (stepIndex: number) => {
    if (formData.etapes.length > 1) {
      const newEtapes = formData.etapes.filter((_, index) => index !== stepIndex);
      setFormData({ ...formData, etapes: newEtapes, dateModification: new Date() });
      if (activeStep >= newEtapes.length) {
        setActiveStep(newEtapes.length - 1);
      }
    }
  };

  const addField = (stepIndex: number, fieldType: FormField['type'] = 'text') => {
    const newField: FormField = {
      id: `field-${Date.now()}`,
      type: fieldType,
      label: FIELD_TYPES.find(t => t.value === fieldType)?.label || 'Nouveau champ',
      placeholder: '',
      required: false,
    };

    const newEtapes = [...formData.etapes];
    newEtapes[stepIndex].fields.push(newField);
    setFormData({ ...formData, etapes: newEtapes, dateModification: new Date() });
    setEditingField(newField.id);
  };

  const updateField = (stepIndex: number, fieldId: string, updates: Partial<FormField>) => {
    const newEtapes = [...formData.etapes];
    const fieldIndex = newEtapes[stepIndex].fields.findIndex(f => f.id === fieldId);
    if (fieldIndex !== -1) {
      newEtapes[stepIndex].fields[fieldIndex] = { 
        ...newEtapes[stepIndex].fields[fieldIndex], 
        ...updates 
      };
      setFormData({ ...formData, etapes: newEtapes, dateModification: new Date() });
    }
  };

  const deleteField = (stepIndex: number, fieldId: string) => {
    const newEtapes = [...formData.etapes];
    newEtapes[stepIndex].fields = newEtapes[stepIndex].fields.filter(f => f.id !== fieldId);
    setFormData({ ...formData, etapes: newEtapes, dateModification: new Date() });
  };

  // Fonctions Drag & Drop
  const handleDragStart = (e: React.DragEvent, field: FormField) => {
    setDraggedField(field);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', field.id);
  };

  const handleDragStartFromPalette = (e: React.DragEvent, fieldType: string) => {
    setDraggedFromPalette(fieldType);
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/html', fieldType);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDropZoneActive(true);
  };

  const handleDragLeave = () => {
    setDropZoneActive(false);
  };

  const handleDrop = (e: React.DragEvent, targetStepIndex: number, targetIndex?: number) => {
    e.preventDefault();
    setDropZoneActive(false);

    if (draggedFromPalette) {
      // Ajouter un nouveau champ depuis la palette
      const fieldType = FIELD_TYPES.find(t => t.value === draggedFromPalette);
      if (fieldType) {
        const newField: FormField = {
          id: `field-${Date.now()}`,
          type: draggedFromPalette as FormField['type'],
          label: fieldType.label,
          placeholder: '',
          required: false,
        };

        const newEtapes = [...formData.etapes];
        if (targetIndex !== undefined) {
          newEtapes[targetStepIndex].fields.splice(targetIndex, 0, newField);
        } else {
          newEtapes[targetStepIndex].fields.push(newField);
        }
        setFormData({ ...formData, etapes: newEtapes, dateModification: new Date() });
        setEditingField(newField.id);
      }
      setDraggedFromPalette(null);
    } else if (draggedField) {
      // Réorganiser un champ existant
      const sourceStepIndex = formData.etapes.findIndex(step => 
        step.fields.some(f => f.id === draggedField.id)
      );
      
      if (sourceStepIndex !== -1) {
        const newEtapes = [...formData.etapes];
        const sourceFieldIndex = newEtapes[sourceStepIndex].fields.findIndex(f => f.id === draggedField.id);
        
        // Retirer le champ de sa position actuelle
        const [removedField] = newEtapes[sourceStepIndex].fields.splice(sourceFieldIndex, 1);
        
        // L'ajouter à la nouvelle position
        const insertIndex = targetIndex !== undefined ? targetIndex : newEtapes[targetStepIndex].fields.length;
        newEtapes[targetStepIndex].fields.splice(insertIndex, 0, removedField);
        
        setFormData({ ...formData, etapes: newEtapes, dateModification: new Date() });
      }
      setDraggedField(null);
    }
  };

  const moveField = (stepIndex: number, fieldIndex: number, direction: 'up' | 'down') => {
    const newEtapes = [...formData.etapes];
    const fields = newEtapes[stepIndex].fields;
    
    if (direction === 'up' && fieldIndex > 0) {
      [fields[fieldIndex], fields[fieldIndex - 1]] = [fields[fieldIndex - 1], fields[fieldIndex]];
    } else if (direction === 'down' && fieldIndex < fields.length - 1) {
      [fields[fieldIndex], fields[fieldIndex + 1]] = [fields[fieldIndex + 1], fields[fieldIndex]];
    }
    
    setFormData({ ...formData, etapes: newEtapes, dateModification: new Date() });
  };

  const renderFieldEditor = (stepIndex: number, field: FormField) => {
    const isEditing = editingField === field.id;
    
    if (!isEditing) {
      return (
        <Card 
          key={field.id} 
          className={`mb-4 ${dropZoneActive ? 'bg-blue-50 border-blue-300' : ''}`}
          draggable
          onDragStart={(e) => handleDragStart(e, field)}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, stepIndex)}
        >
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <GripVertical className="h-4 w-4 text-gray-400 cursor-grab flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 sm:mb-2 flex-wrap">
                    {FIELD_TYPES.find(t => t.value === field.type)?.icon && 
                      React.createElement(FIELD_TYPES.find(t => t.value === field.type)!.icon, 
                        { className: "w-4 h-4 text-gray-500 flex-shrink-0" }
                      )
                    }
                    <span className="font-medium truncate">{field.label}</span>
                    {field.required && <Badge variant="secondary" className="text-xs">Requis</Badge>}
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600">
                    Type: {FIELD_TYPES.find(t => t.value === field.type)?.label}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 ml-6 sm:ml-0 mt-2 sm:mt-0">
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => moveField(stepIndex, formData.etapes[stepIndex].fields.findIndex(f => f.id === field.id), 'up')}
                    disabled={formData.etapes[stepIndex].fields.findIndex(f => f.id === field.id) === 0}
                  >
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => moveField(stepIndex, formData.etapes[stepIndex].fields.findIndex(f => f.id === field.id), 'down')}
                    disabled={formData.etapes[stepIndex].fields.findIndex(f => f.id === field.id) === formData.etapes[stepIndex].fields.length - 1}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => setEditingField(field.id)}
                  >
                    <Edit3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => deleteField(stepIndex, field.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card key={field.id} className="mb-4 border-blue-200">
        <CardContent className="p-3 sm:p-4">
          <div className="space-y-3 sm:space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <Label htmlFor={`label-${field.id}`} className="text-sm">Libellé du champ</Label>
                <Input
                  id={`label-${field.id}`}
                  value={field.label}
                  onChange={(e) => updateField(stepIndex, field.id, { label: e.target.value })}
                  placeholder="Entrez le libellé"
                  className="mt-1 h-9 sm:h-10 text-sm"
                />
              </div>
              <div>
                <Label htmlFor={`type-${field.id}`} className="text-sm">Type de champ</Label>
                <Select
                  value={field.type}
                  onValueChange={(value) => updateField(stepIndex, field.id, { type: value as FormField['type'] })}
                >
                  <SelectTrigger className="mt-1 h-9 sm:h-10 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper" className="max-h-[300px]">
                    {FIELD_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <type.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          <span className="text-sm">{type.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor={`placeholder-${field.id}`} className="text-sm">Texte d'aide (placeholder)</Label>
              <Input
                id={`placeholder-${field.id}`}
                value={field.placeholder || ''}
                onChange={(e) => updateField(stepIndex, field.id, { placeholder: e.target.value })}
                placeholder="Texte affiché dans le champ vide"
                className="mt-1 h-9 sm:h-10 text-sm"
              />
            </div>

            {(field.type === 'select' || field.type === 'radio' || field.type === 'checkbox') && (
              <div>
                <Label className="text-sm">Options (une par ligne)</Label>
                <Textarea
                  value={field.options?.join('\n') || ''}
                  onChange={(e) => updateField(stepIndex, field.id, { 
                    options: e.target.value.split('\n').filter(opt => opt.trim()) 
                  })}
                  placeholder="Option 1&#10;Option 2&#10;Option 3"
                  rows={4}
                  className="mt-1 text-sm"
                />
              </div>
            )}

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(e) => updateField(stepIndex, field.id, { required: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-xs sm:text-sm">Champ requis</span>
              </label>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                onClick={() => setEditingField(null)}
                variant="outline"
                className="w-full sm:w-auto"
              >
                <Save className="w-4 h-4 mr-2" />
                Sauvegarder
              </Button>
              <Button
                variant="outline"
                onClick={() => setEditingField(null)}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (showPreview) {
    return (
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Aperçu du formulaire</h2>
          <Button onClick={() => setShowPreview(false)} variant="outline">
            <Edit3 className="w-4 h-4 mr-2" />
            Retour à l'édition
          </Button>
        </div>
        
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>{formData.titre}</CardTitle>
              {formData.description && (
                <p className="text-gray-600">{formData.description}</p>
              )}
            </CardHeader>
            <CardContent>
              {/* Stepper */}
              <div className="flex items-center justify-between mb-8">
                {formData.etapes.map((etape, index) => (
                  <div key={etape.id} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      index === 0 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    <span className="ml-2 text-sm font-medium">{etape.titre}</span>
                    {index < formData.etapes.length - 1 && (
                      <div className="w-8 h-px bg-gray-300 mx-4" />
                    )}
                  </div>
                ))}
              </div>

              {/* Première étape pour la prévisualisation */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{formData.etapes[0]?.titre}</h3>
                <p className="text-gray-600">{formData.etapes[0]?.description}</p>
                
                {formData.etapes[0]?.fields.map((field) => (
                  <div key={field.id}>
                    <Label>
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </Label>
                    {field.type === 'textarea' ? (
                      <Textarea placeholder={field.placeholder} />
                    ) : field.type === 'select' ? (
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder={field.placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                          {field.options?.map((option, idx) => (
                            <SelectItem key={idx} value={option}>{option}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input type={field.type} placeholder={field.placeholder} />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 md:p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="w-full sm:w-auto">
          <Input
            value={formData.titre}
            onChange={(e) => updateFormTitle(e.target.value)}
            className="text-xl sm:text-2xl font-bold border-none p-0 h-auto focus:ring-0 w-full"
            placeholder="Titre du formulaire"
          />
          <Textarea
            value={formData.description}
            onChange={(e) => updateFormDescription(e.target.value)}
            placeholder="Description du formulaire"
            className="mt-2 border-none p-0 resize-none focus:ring-0 w-full"
            rows={2}
          />
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full sm:w-auto">
          <div className="flex items-center gap-2 mr-0 sm:mr-4 w-full sm:w-auto">
            <Label className="text-sm font-medium">Statut:</Label>
            <Select 
              value={formData.statut} 
              onValueChange={(value) => setFormData({ ...formData, statut: value as 'brouillon' | 'actif', dateModification: new Date() })}
            >
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="brouillon">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                    Brouillon
                  </div>
                </SelectItem>
                <SelectItem value="actif">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500"></span>
                    Actif
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button onClick={() => setShowPreview(true)} variant="outline" className="flex-1 sm:flex-auto">
              <Eye className="w-4 h-4 mr-2" />
              Aperçu
            </Button>
            <Button onClick={() => onSave(formData)} className="flex-1 sm:flex-auto">
              <Save className="w-4 h-4 mr-2" />
              Sauvegarder
            </Button>
            <Button onClick={onCancel} variant="outline" className="flex-1 sm:flex-auto">
              Annuler
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Liste des étapes */}
        <div className="col-span-12 md:col-span-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Étapes du formulaire</h3>
            <Button onClick={addStep} size="sm" variant="outline">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="space-y-2 mb-6">
            {formData.etapes.map((etape, index) => (
              <div
                key={etape.id}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  activeStep === index 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setActiveStep(index)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-sm flex items-center justify-center">
                      {index + 1}
                    </div>
                    <span className="font-medium text-sm">{etape.titre}</span>
                  </div>
                  {formData.etapes.length > 1 && (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteStep(index);
                      }}
                      size="sm"
                      variant="ghost"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Palette de types de champs */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3">Types de champs</h3>
            <div className="grid grid-cols-1 gap-2">
              {FIELD_TYPES.map((fieldType) => (
                <Button
                  key={fieldType.value}
                  variant="outline"
                  size="sm"
                  draggable
                  onDragStart={(e) => handleDragStartFromPalette(e, fieldType.value)}
                  onClick={() => addField(activeStep, fieldType.value as FormField['type'])}
                  className="h-10 text-xs cursor-grab active:cursor-grabbing flex items-center justify-start gap-2 hover:bg-blue-50 hover:border-blue-300"
                >
                  <fieldType.icon className="h-4 w-4" />
                  {fieldType.label}
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Glissez un type vers la zone d'édition ou cliquez pour l'ajouter
            </p>
          </Card>
        </div>

        {/* Éditeur d'étape */}
        <div className="col-span-12 md:col-span-9">
          {formData.etapes[activeStep] && (
            <div>
              <Card className="mb-6">
                <CardHeader>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm">Titre de l'étape</Label>
                      <Input
                        value={formData.etapes[activeStep].titre}
                        onChange={(e) => updateStep(activeStep, { titre: e.target.value })}
                        placeholder="Titre de l'étape"
                        className="h-9 sm:h-10 mt-1 text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-sm">Description de l'étape</Label>
                      <Textarea
                        value={formData.etapes[activeStep].description}
                        onChange={(e) => updateStep(activeStep, { description: e.target.value })}
                        placeholder="Description de l'étape"
                        rows={2}
                        className="mt-1 text-sm"
                      />
                    </div>
                  </div>
                </CardHeader>
              </Card>

              <div className="flex justify-between items-center mb-4">
                <h4 className="font-semibold">Champs de l'étape</h4>
                <Button onClick={() => addField(activeStep)} size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter un champ
                </Button>
              </div>

              <div className="space-y-4">
                {formData.etapes[activeStep].fields.map((field) => 
                  renderFieldEditor(activeStep, field)
                )}
                
                {formData.etapes[activeStep].fields.length === 0 && (
                  <Card 
                    className={`border-dashed ${dropZoneActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, activeStep)}
                  >
                    <CardContent className="p-4 sm:p-8 text-center">
                      <MousePointer className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
                      <p className="text-gray-500 mb-2 sm:mb-4 text-sm sm:text-base">
                        Aucun champ dans cette étape
                      </p>
                      <p className="text-xs sm:text-sm text-gray-400 mb-3 sm:mb-4">
                        Glissez un type de champ depuis la palette ou cliquez pour ajouter
                      </p>
                      <Button onClick={() => addField(activeStep)} variant="outline" className="text-xs sm:text-sm">
                        <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                        Ajouter le premier champ
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FormBuilder;
