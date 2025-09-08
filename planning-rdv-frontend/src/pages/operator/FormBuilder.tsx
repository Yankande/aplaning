import { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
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
  Plus,
  Save,
  Eye,
  Settings,
  FileText,
  Edit3,
  Trash2,
  GripVertical,
  Type,
  Mail,
  Phone,
  Calendar,
  Check,
  List,
  Upload,
  Globe,
  Hash,
} from 'lucide-react';

// Composants UI simplifiés temporaires
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ children }: { children: React.ReactNode }) => (
  <div className="p-6 pb-4">{children}</div>
);

const CardTitle = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <h3 className={`text-lg font-semibold ${className}`}>{children}</h3>
);

const CardContent = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`p-6 pt-0 ${className}`}>{children}</div>
);

const Button = ({ children, onClick, className = "", size = "default", variant = "default", disabled = false, type = "button" }: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  size?: string;
  variant?: string;
  disabled?: boolean;
  type?: "button" | "submit";
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
      variant === "outline" 
        ? "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
        : variant === "ghost"
        ? "text-gray-700 hover:bg-gray-100"
        : "bg-blue-600 text-white hover:bg-blue-700"
    } ${size === "sm" ? "px-2 py-1 text-xs" : ""} ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
  >
    {children}
  </button>
);

const Input = ({ placeholder, value, onChange, disabled = false, type = "text", id, className = "" }: {
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  type?: string;
  id?: string;
  className?: string;
}) => (
  <input
    type={type}
    id={id}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    disabled={disabled}
    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${disabled ? "bg-gray-100" : ""} ${className}`}
  />
);

const Label = ({ children, htmlFor, className = "" }: { children: React.ReactNode; htmlFor?: string; className?: string }) => (
  <label htmlFor={htmlFor} className={`block text-sm font-medium text-gray-700 mb-1 ${className}`}>
    {children}
  </label>
);

const Badge = ({ children, variant = "default" }: { children: React.ReactNode; variant?: string }) => (
  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
    variant === "destructive" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"
  }`}>
    {children}
  </span>
);

const Textarea = ({ placeholder, value, onChange, disabled = false, id, className = "" }: {
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
}) => (
  <textarea
    id={id}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    disabled={disabled}
    rows={3}
    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${disabled ? "bg-gray-100" : ""} ${className}`}
  />
);

const Select = ({ children, disabled = false }: { children: React.ReactNode; disabled?: boolean }) => (
  <div className="relative">
    <select disabled={disabled} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
      {children}
    </select>
  </div>
);

const SelectTrigger = ({ children }: { children: React.ReactNode }) => <>{children}</>;
const SelectValue = ({ placeholder }: { placeholder: string }) => <option value="">{placeholder}</option>;
const SelectContent = ({ children }: { children: React.ReactNode }) => <>{children}</>;
const SelectItem = ({ children, value }: { children: React.ReactNode; value: string }) => <option value={value}>{children}</option>;

const Tabs = ({ children, value: _value, onValueChange: _onValueChange }: { children: React.ReactNode; value: string; onValueChange: (value: string) => void }) => (
  <div>{children}</div>
);

const TabsList = ({ children }: { children: React.ReactNode }) => (
  <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-4">
    {children}
  </div>
);

const TabsTrigger = ({ children, value: _value }: { children: React.ReactNode; value: string }) => (
  <button className="px-3 py-1 text-sm rounded-md bg-white shadow-sm border">
    {children}
  </button>
);

const TabsContent = ({ children, value: _value, className = "" }: { children: React.ReactNode; value: string; className?: string }) => (
  <div className={className}>{children}</div>
);

// Interface pour les champs de formulaire
interface FormField {
  id: string;
  type: 'text' | 'email' | 'phone' | 'date' | 'select' | 'checkbox' | 'textarea' | 'file' | 'url' | 'number';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
}

// Interface pour les templates de formulaire
interface FormTemplate {
  id: string;
  nom: string;
  description: string;
  typeRdv: string;
  fields: FormField[];
  statut: 'brouillon' | 'actif' | 'archive';
  dateCreation: Date;
  dateModification: Date;
}

// Composant pour un élément sortable
function SortableItem({ field, template, setTemplate }: { 
  field: FormField; 
  template: FormTemplate; 
  setTemplate: (template: FormTemplate) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const removeField = (fieldId: string) => {
    setTemplate({
      ...template,
      fields: template.fields.filter(f => f.id !== fieldId)
    });
  };

  const renderFieldPreview = (field: FormField) => {
    switch (field.type) {
      case 'text':
      case 'email':
      case 'phone':
      case 'url':
      case 'number':
        return <Input placeholder={field.placeholder} disabled />;
      case 'textarea':
        return <Textarea placeholder={field.placeholder} disabled />;
      case 'date':
        return <Input type="date" disabled />;
      case 'select':
        return (
          <Select disabled>
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner une option" />
            </SelectTrigger>
          </Select>
        );
      case 'checkbox':
        return (
          <div className="flex items-center space-x-2">
            <input type="checkbox" disabled />
            <Label>Option</Label>
          </div>
        );
      case 'file':
        return <Input type="file" disabled />;
      default:
        return <Input placeholder={field.placeholder} disabled />;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <div {...listeners} className="cursor-grab hover:cursor-grabbing">
            <GripVertical className="h-4 w-4 text-gray-400" />
          </div>
          <span className="text-sm font-medium">{field.label}</span>
          {field.required && <Badge variant="destructive">Requis</Badge>}
        </div>
        <div className="flex items-center space-x-1">
          <Button size="sm" variant="ghost">
            <Edit3 className="h-3 w-3" />
          </Button>
          <Button 
            size="sm" 
            variant="ghost"
            onClick={() => removeField(field.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
      <div className="text-xs text-gray-500 mb-2">Type: {field.type}</div>
      {renderFieldPreview(field)}
    </div>
  );
}

export default function FormBuilder() {
  const [templates, setTemplates] = useState<FormTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<FormTemplate | null>(null);
  const [activeTab, setActiveTab] = useState('templates');

  // Configuration drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;

    if (active.id !== over?.id && selectedTemplate) {
      const oldIndex = selectedTemplate.fields.findIndex((item) => item.id === active.id);
      const newIndex = selectedTemplate.fields.findIndex((item) => item.id === over.id);

      setSelectedTemplate({
        ...selectedTemplate,
        fields: arrayMove(selectedTemplate.fields, oldIndex, newIndex)
      });
    }
  };

  // Types de champs disponibles
  const fieldTypes: Array<{
    type: FormField['type'];
    label: string;
    icon: any;
  }> = [
    { type: 'text', label: 'Texte', icon: Type },
    { type: 'email', label: 'E-mail', icon: Mail },
    { type: 'phone', label: 'Téléphone', icon: Phone },
    { type: 'date', label: 'Date', icon: Calendar },
    { type: 'select', label: 'Liste déroulante', icon: List },
    { type: 'checkbox', label: 'Case à cocher', icon: Check },
    { type: 'textarea', label: 'Texte long', icon: FileText },
    { type: 'file', label: 'Fichier', icon: Upload },
    { type: 'url', label: 'URL', icon: Globe },
    { type: 'number', label: 'Nombre', icon: Hash },
  ];

  // Templates d'exemple
  useEffect(() => {
    const exampleTemplates: FormTemplate[] = [
      {
        id: '1',
        nom: 'Demande de passeport',
        description: 'Formulaire pour les demandes de passeport',
        typeRdv: 'passeport',
        statut: 'actif',
        dateCreation: new Date(),
        dateModification: new Date(),
        fields: [
          { id: 'nom', type: 'text', label: 'Nom de famille', required: true },
          { id: 'prenom', type: 'text', label: 'Prénom', required: true },
          { id: 'email', type: 'email', label: 'Adresse e-mail', required: true },
          { id: 'phone', type: 'phone', label: 'Téléphone', required: false },
          { id: 'date_naissance', type: 'date', label: 'Date de naissance', required: true },
        ]
      },
      {
        id: '2',
        nom: 'Visa touristique',
        description: 'Formulaire pour les demandes de visa touristique',
        typeRdv: 'visa',
        statut: 'brouillon',
        dateCreation: new Date(),
        dateModification: new Date(),
        fields: [
          { id: 'nom', type: 'text', label: 'Nom complet', required: true },
          { id: 'passeport', type: 'text', label: 'Numéro de passeport', required: true },
          { id: 'pays_destination', type: 'select', label: 'Pays de destination', required: true, options: ['France', 'Espagne', 'Italie'] },
        ]
      }
    ];
    setTemplates(exampleTemplates);
  }, []);

  const createNewTemplate = () => {
    const newTemplate: FormTemplate = {
      id: Date.now().toString(),
      nom: 'Nouveau formulaire',
      description: '',
      typeRdv: '',
      statut: 'brouillon',
      dateCreation: new Date(),
      dateModification: new Date(),
      fields: []
    };
    setTemplates([...templates, newTemplate]);
    setSelectedTemplate(newTemplate);
    setActiveTab('editor');
  };

  const addField = (type: FormField['type']) => {
    if (!selectedTemplate) return;

    const newField: FormField = {
      id: Date.now().toString(),
      type,
      label: `Nouveau champ ${type}`,
      required: false,
      placeholder: ''
    };

    setSelectedTemplate({
      ...selectedTemplate,
      fields: [...selectedTemplate.fields, newField]
    });
  };

  const saveTemplate = () => {
    if (!selectedTemplate) return;

    const updatedTemplates = templates.map(t => 
      t.id === selectedTemplate.id 
        ? { ...selectedTemplate, dateModification: new Date() }
        : t
    );
    setTemplates(updatedTemplates);
    alert('Template sauvegardé !');
  };

  const publishTemplate = () => {
    if (!selectedTemplate) return;

    const updatedTemplate = {
      ...selectedTemplate,
      statut: 'actif' as const,
      dateModification: new Date()
    };

    const updatedTemplates = templates.map(t => 
      t.id === selectedTemplate.id ? updatedTemplate : t
    );

    setTemplates(updatedTemplates);
    setSelectedTemplate(updatedTemplate);
    alert('Template publié !');
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Créateur de formulaires</h1>
          <p className="text-gray-600">Créez et gérez vos formulaires de prise de rendez-vous</p>
        </div>
        <Button onClick={createNewTemplate}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau formulaire
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="templates">Mes formulaires</TabsTrigger>
          <TabsTrigger value="editor">Éditeur</TabsTrigger>
          <TabsTrigger value="preview">Aperçu</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template) => (
              <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{template.nom}</CardTitle>
                    <Badge variant={template.statut === 'actif' ? 'default' : 'secondary'}>
                      {template.statut}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {template.fields.length} champs
                    </span>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setSelectedTemplate(template);
                          setActiveTab('editor');
                        }}
                      >
                        <Edit3 className="h-3 w-3" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setSelectedTemplate(template);
                          setActiveTab('preview');
                        }}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="editor" className="space-y-6">
          {selectedTemplate ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Panneau de configuration */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="template-name">Nom du formulaire</Label>
                    <Input
                      id="template-name"
                      value={selectedTemplate.nom}
                      onChange={(e) => setSelectedTemplate({
                        ...selectedTemplate,
                        nom: e.target.value
                      })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="template-description">Description</Label>
                    <Textarea
                      id="template-description"
                      value={selectedTemplate.description}
                      onChange={(e) => setSelectedTemplate({
                        ...selectedTemplate,
                        description: e.target.value
                      })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="template-type">Type de rendez-vous</Label>
                    <Input
                      id="template-type"
                      value={selectedTemplate.typeRdv}
                      onChange={(e) => setSelectedTemplate({
                        ...selectedTemplate,
                        typeRdv: e.target.value
                      })}
                      placeholder="Ex: passeport, visa, carte-identite"
                    />
                  </div>

                  <div className="border-t pt-4">
                    <h3 className="text-sm font-semibold mb-3">Ajouter un champ</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {fieldTypes.map(({ type, label, icon: Icon }) => (
                        <Button
                          key={type}
                          variant="outline"
                          size="sm"
                          onClick={() => addField(type)}
                          className="justify-start"
                        >
                          <Icon className="mr-2 h-3 w-3" />
                          {label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    <Button onClick={saveTemplate} className="w-full">
                      <Save className="mr-2 h-4 w-4" />
                      Sauvegarder
                    </Button>
                    <Button 
                      onClick={publishTemplate} 
                      variant="outline" 
                      className="w-full"
                      disabled={selectedTemplate.statut === 'actif'}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      {selectedTemplate.statut === 'actif' ? 'Publié' : 'Publier'}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Éditeur de formulaire */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Structure du formulaire</CardTitle>
                </CardHeader>
                <CardContent>
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={selectedTemplate.fields.map(f => f.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-3 min-h-[400px] p-4 border-2 border-dashed border-gray-300 rounded-lg">
                        {selectedTemplate.fields.map((field) => (
                          <SortableItem 
                            key={field.id} 
                            field={field} 
                            template={selectedTemplate} 
                            setTemplate={setSelectedTemplate} 
                          />
                        ))}
                        {selectedTemplate.fields.length === 0 && (
                          <div className="text-center py-12 text-gray-500">
                            <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                            <p>Ajoutez des champs pour construire votre formulaire</p>
                          </div>
                        )}
                      </div>
                    </SortableContext>
                  </DndContext>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun formulaire sélectionné</h3>
                <p className="text-gray-500 mb-4">Sélectionnez un formulaire existant ou créez-en un nouveau</p>
                <Button onClick={createNewTemplate}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nouveau formulaire
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="preview" className="space-y-6">
          {selectedTemplate ? (
            <Card>
              <CardHeader>
                <CardTitle>Aperçu - {selectedTemplate.nom}</CardTitle>
                <p className="text-sm text-gray-600">{selectedTemplate.description}</p>
              </CardHeader>
              <CardContent>
                <form className="space-y-6">
                  {selectedTemplate.fields.map((field) => (
                    <div key={field.id}>
                      <Label className="text-sm font-medium">
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </Label>
                      <div className="mt-1">
                        {field.type === 'textarea' ? (
                          <Textarea placeholder={field.placeholder} />
                        ) : field.type === 'select' ? (
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner une option" />
                            </SelectTrigger>
                            <SelectContent>
                              {field.options?.map((option, idx) => (
                                <SelectItem key={idx} value={option}>{option}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : field.type === 'checkbox' ? (
                          <div className="flex items-center space-x-2">
                            <input type="checkbox" id={field.id} />
                            <Label htmlFor={field.id}>J'accepte</Label>
                          </div>
                        ) : (
                          <Input 
                            type={field.type} 
                            placeholder={field.placeholder}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                  <Button type="submit" className="w-full">
                    Valider le formulaire
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Eye className="h-12 w-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun formulaire à prévisualiser</h3>
                <p className="text-gray-500">Sélectionnez un formulaire pour voir l'aperçu</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
