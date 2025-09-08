import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Eye, Trash2, FileText, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FormBuilder from '@/components/forms/FormBuilder';
import StepperForm from '@/components/forms/StepperForm';
import { apiService } from '@/services/api.service';
import { useToast } from '@/hooks/use-toast';

import type { FormTemplate } from '@/types/FormulaireDynamique';
import { mapBackendFormToFrontend, mapFrontendFormToBackend } from '@/types/FormulaireDynamique';

const FormBuilderNew: React.FC = () => {
  const [templates, setTemplates] = useState<FormTemplate[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<FormTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<FormTemplate | null>(null);
  const [activeTab, setActiveTab] = useState('templates');
  const [isEditing, setIsEditing] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<FormTemplate | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'titre' | 'dateModification'>('dateModification');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const { toast } = useToast();

  // We're using the mapping functions imported from FormulaireDynamique.ts

  const fetchFormulaires = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiService.getFormulaires() as { 
        success: boolean; 
        data: any[]; 
        message?: string;
        total?: number;
      };
      
      if (response.success && Array.isArray(response.data)) {
        const mappedTemplates = response.data.map(mapBackendFormToFrontend);
        setTemplates(mappedTemplates);
      } else {
        setError('Erreur lors du chargement des formulaires');
        toast({
          title: "Erreur",
          description: "Impossible de charger les formulaires",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des formulaires:', error);
      setError('Impossible de charger les formulaires. Veuillez réessayer plus tard.');
      toast({
        title: "Erreur",
        description: "Impossible de charger les formulaires. Veuillez réessayer plus tard.",
        variant: "destructive",
      });
      
      // Fallback to example templates for demonstration
      setTemplates([
        {
          id: '1',
          titre: 'Demande de passeport (exemple)',
          description: 'Formulaire complet pour les demandes de passeport français',
          typeRdv: 'passeport',
          statut: 'actif',
          dateCreation: new Date(),
          dateModification: new Date(),
          etapes: [
            {
              id: 'etape-1',
              titre: 'Informations personnelles',
              description: 'Veuillez renseigner vos informations personnelles',
              fields: [
                { id: 'nom', type: 'text', label: 'Nom de famille', required: true },
                { id: 'prenom', type: 'text', label: 'Prénom', required: true },
                { id: 'dateNaissance', type: 'date', label: 'Date de naissance', required: true },
              ]
            }
          ]
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Exportation d'un formulaire au format JSON
  const exportTemplate = (template: FormTemplate) => {
    try {
      const dataStr = JSON.stringify(template, null, 2);
      const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
      
      const exportFileDefaultName = `${template.titre.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      
      toast({
        title: "Succès",
        description: "Formulaire exporté avec succès",
      });
    } catch (error) {
      console.error('Erreur lors de l\'exportation du formulaire:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'exporter le formulaire",
        variant: "destructive",
      });
    }
  };
  
  // Importation d'un formulaire JSON
  const importTemplate = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        const importedTemplate = JSON.parse(content) as FormTemplate;
        
        // Validation basique du format
        if (!importedTemplate.titre || !importedTemplate.etapes || !Array.isArray(importedTemplate.etapes)) {
          throw new Error("Format de fichier invalide");
        }
        
        // Attribuer un nouvel ID pour éviter les conflits
        const newTemplate: FormTemplate = {
          ...importedTemplate,
          id: Date.now().toString(),
          dateCreation: new Date(),
          dateModification: new Date()
        };
        
        // Sauvegarder le template importé
        await saveTemplate(newTemplate);
        
        toast({
          title: "Succès",
          description: "Formulaire importé avec succès",
        });
      } catch (error) {
        console.error('Erreur lors de l\'importation du formulaire:', error);
        toast({
          title: "Erreur",
          description: "Impossible d'importer le formulaire. Format invalide.",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  // Effet pour filtrer et trier les formulaires
  useEffect(() => {
    if (templates.length === 0) return;
    
    let result = [...templates];
    
    // Filtrage par statut
    if (activeTab === 'actifs') {
      result = result.filter(template => template.statut === 'actif');
    } else if (activeTab === 'brouillons') {
      result = result.filter(template => template.statut === 'brouillon');
    }
    
    // Filtrage par recherche
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(template => 
        template.titre.toLowerCase().includes(query) || 
        template.description.toLowerCase().includes(query)
      );
    }
    
    // Tri des formulaires
    result.sort((a, b) => {
      if (sortBy === 'titre') {
        return sortOrder === 'asc' 
          ? a.titre.localeCompare(b.titre) 
          : b.titre.localeCompare(a.titre);
      } else {
        // Tri par date de modification
        return sortOrder === 'asc'
          ? new Date(a.dateModification).getTime() - new Date(b.dateModification).getTime()
          : new Date(b.dateModification).getTime() - new Date(a.dateModification).getTime();
      }
    });
    
    setFilteredTemplates(result);
  }, [templates, searchQuery, sortBy, sortOrder, activeTab]);

  // Chargement initial des formulaires
  useEffect(() => {
    fetchFormulaires();
  }, []);

  const createNewTemplate = () => {
    setSelectedTemplate(null);
    setIsEditing(true);
    setActiveTab('editor');
  };

  const editTemplate = (template: FormTemplate) => {
    setSelectedTemplate(template);
    setIsEditing(true);
    setActiveTab('editor');
  };

  const previewFormTemplate = (template: FormTemplate) => {
    setPreviewTemplate(template);
    setActiveTab('preview');
  };

  // Demander confirmation avant suppression
  const confirmDeleteTemplate = (templateId: string) => {
    setDeleteConfirmationId(templateId);
  };
  
  // Annuler la suppression
  const cancelDeleteTemplate = () => {
    setDeleteConfirmationId(null);
  };
  
  // Exécuter la suppression après confirmation
  const deleteTemplate = async (templateId: string) => {
    setIsLoading(true);
    try {
      const response = await apiService.deleteFormulaire(templateId) as { success: boolean; message?: string };
      if (response.success) {
        setTemplates(templates.filter(t => t.id !== templateId));
        toast({
          title: "Succès",
          description: "Le formulaire a été supprimé avec succès",
        });
      } else {
        toast({
          title: "Erreur",
          description: "Impossible de supprimer le formulaire",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du formulaire:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la suppression du formulaire",
        variant: "destructive",
      });
    } finally {
      setDeleteConfirmationId(null);
      setIsLoading(false);
    }
  };

  const saveTemplate = async (template: FormTemplate) => {
    setIsLoading(true);
    
    try {
      const backendFormData = mapFrontendFormToBackend(template);
      
      if (selectedTemplate) {
        // Mise à jour
        const updateResponse = await apiService.updateFormulaire(selectedTemplate.id, backendFormData) as { 
          success: boolean; 
          data: any; 
          message?: string 
        };
        
        if (updateResponse.success) {
          setTemplates(templates.map(t => t.id === selectedTemplate.id ? mapBackendFormToFrontend(updateResponse.data) : t));
          toast({
            title: "Succès",
            description: "Le formulaire a été mis à jour avec succès",
          });
        }
      } else {
        // Création
        const createResponse = await apiService.createFormulaire(backendFormData) as { 
          success: boolean; 
          data: any; 
          message?: string 
        };
        
        if (createResponse.success) {
          const newTemplate = mapBackendFormToFrontend(createResponse.data);
          setTemplates([...templates, newTemplate]);
          toast({
            title: "Succès",
            description: "Le formulaire a été créé avec succès",
          });
        }
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du formulaire:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la sauvegarde du formulaire",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setIsEditing(false);
      setSelectedTemplate(null);
      setActiveTab('templates');
    }
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setSelectedTemplate(null);
    setActiveTab('templates');
  };

  if (activeTab === 'editor' && isEditing) {
    return (
      <FormBuilder
        template={selectedTemplate || undefined}
        onSave={saveTemplate}
        onCancel={cancelEditing}
      />
    );
  }

  if (activeTab === 'preview' && previewTemplate) {
    return (
      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-2 sm:gap-0">
          <h2 className="text-xl sm:text-2xl font-bold">Aperçu du formulaire</h2>
          <Button 
            onClick={() => setActiveTab('templates')} 
            variant="outline"
            className="w-full sm:w-auto"
          >
            Retour aux formulaires
          </Button>
        </div>
        <div className="overflow-x-hidden">
          <StepperForm
            template={previewTemplate}
            onSubmit={(data) => {
              console.log('Formulaire soumis:', data);
              toast({
                title: "Succès",
                description: "Formulaire soumis avec succès !",
              });
            }}
            onCancel={() => setActiveTab('templates')}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto overflow-hidden h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 flex-shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Créateur de formulaires
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Créez et gérez vos formulaires de prise de rendez-vous avec système d'étapes
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative">
            <input
              type="file"
              id="importFile"
              accept=".json"
              className="sr-only"
              onChange={importTemplate}
            />
            <Button 
              onClick={() => document.getElementById('importFile')?.click()}
              variant="outline"
              className="flex items-center gap-2 whitespace-nowrap"
              disabled={isLoading}
              size="sm"
              title="Importer un formulaire"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
              <span className="hidden sm:inline">Importer</span>
            </Button>
          </div>
          <Button 
            onClick={createNewTemplate} 
            className="flex items-center gap-2 flex-1 sm:flex-auto"
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span className="hidden sm:inline">Nouveau formulaire</span>
            <span className="sm:hidden">Nouveau</span>
          </Button>
        </div>
      </div>
      
      {/* Barre de recherche et filtres */}
      <div className="flex flex-col space-y-4 mb-6 flex-shrink-0">
        <div className="relative w-full">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder="Rechercher un formulaire..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <label htmlFor="filterStatut" className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">Statut:</label>
            <Select
              value={activeTab}
              onValueChange={(value) => setActiveTab(value)}
            >
              <SelectTrigger className="w-full sm:w-32 h-9 text-xs sm:text-sm">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="templates">Tous</SelectItem>
                <SelectItem value="actifs">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500"></span>
                    Actifs
                  </div>
                </SelectItem>
                <SelectItem value="brouillons">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                    Brouillons
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center gap-1">
            <label htmlFor="sortBy" className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">Trier:</label>
            <select
              id="sortBy"
              className="border border-gray-300 rounded-md text-xs sm:text-sm py-2 pl-2 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'titre' | 'dateModification')}
            >
              <option value="titre">Nom</option>
              <option value="dateModification">Date</option>
            </select>
          </div>
          
          <div className="col-span-2 sm:col-span-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="flex items-center justify-center gap-1 w-full sm:w-auto text-xs sm:text-sm"
            >
              {sortOrder === 'asc' ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 sm:w-4 sm:h-4">
                  <path d="M12 19V5M5 12l7-7 7 7"/>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 sm:w-4 sm:h-4">
                  <path d="M12 5v14M5 12l7 7 7-7"/>
                </svg>
              )}
              <span>
                {sortOrder === 'asc' ? 'Croissant' : 'Décroissant'}
              </span>
            </Button>
          </div>
        </div>
      </div>

      {/* Affichage des erreurs */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
          <p>{error}</p>
          <Button 
            onClick={fetchFormulaires} 
            variant="outline" 
            size="sm" 
            className="mt-2"
          >
            Réessayer
          </Button>
        </div>
      )}

      {/* Indicateur de chargement */}
      {isLoading && templates.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
          <p className="text-gray-600">Chargement des formulaires...</p>
        </div>
      )}
      
      {/* Dialog de confirmation de suppression */}
      <Dialog open={!!deleteConfirmationId} onOpenChange={(open) => !open && setDeleteConfirmationId(null)}>
        <DialogContent className="sm:max-w-[425px] max-w-[calc(100%-32px)] p-4 sm:p-6">
          <DialogHeader className="space-y-2 sm:space-y-3">
            <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Trash2 className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
              Confirmer la suppression
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Cette action est irréversible. Voulez-vous vraiment supprimer ce formulaire ?
              {deleteConfirmationId && (
                <div className="mt-2 p-2 bg-gray-100 rounded-md font-medium text-xs sm:text-sm">
                  {templates.find(t => t.id === deleteConfirmationId)?.titre}
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-0 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={cancelDeleteTemplate}
              className="w-full sm:w-auto"
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => deleteConfirmationId && deleteTemplate(deleteConfirmationId)}
              disabled={isLoading}
              className="w-full sm:w-auto"
            >
              {isLoading ? <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 animate-spin" /> : <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />}
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Liste des formulaires */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-h-[calc(100vh-20rem)] overflow-y-auto pr-2 pb-4 scrollbar-thin scrollbar-thumb-blue-200 scrollbar-track-transparent">
        {filteredTemplates.map((template) => (
          <Card key={template.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="p-4 sm:p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  <CardTitle className="text-base sm:text-lg truncate">{template.titre}</CardTitle>
                </div>
                <Badge variant={template.statut === 'actif' ? 'default' : 'outline'} className={`ml-2 flex-shrink-0 ${template.statut === 'actif' ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'}`}>
                  <div className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${template.statut === 'actif' ? 'bg-green-500' : 'bg-amber-500'}`}></span>
                    <span className="text-xs">
                      {template.statut === 'actif' ? 'Actif' : 'Brouillon'}
                    </span>
                  </div>
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {template.description}
              </p>
              
              <div className="flex flex-wrap justify-between mb-4 gap-2 text-xs sm:text-sm text-gray-500">
                <div>
                  <span className="font-medium">{template.etapes.length}</span> étape{template.etapes.length > 1 ? 's' : ''}
                </div>
                <div>
                  <span className="font-medium">
                    {template.etapes.reduce((total, etape) => total + etape.fields.length, 0)}
                  </span> champ{template.etapes.reduce((total, etape) => total + etape.fields.length, 0) > 1 ? 's' : ''}
                </div>
                <div className="w-full">
                  Modifié le {template.dateModification.toLocaleDateString('fr-FR')}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                <Button
                  onClick={() => editTemplate(template)}
                  variant="outline"
                  size="sm"
                  className="col-span-1 text-xs sm:text-sm flex-1 h-8 sm:h-9"
                  disabled={isLoading}
                >
                  <Edit className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                  <span className="sm:inline">Modifier</span>
                </Button>
                <Button
                  onClick={() => previewFormTemplate(template)}
                  variant="outline"
                  size="sm"
                  className="col-span-1 text-xs sm:text-sm flex-1 h-8 sm:h-9"
                  disabled={isLoading}
                >
                  <Eye className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                  <span className="sm:inline">Aperçu</span>
                </Button>
                
                <div className="col-span-2 flex justify-end gap-2 mt-2 sm:mt-0">
                  <Button
                    onClick={() => exportTemplate(template)}
                    variant="outline"
                    size="sm"
                    title="Exporter le formulaire"
                    disabled={isLoading}
                    className="h-8 w-8 sm:h-9 sm:w-9 p-0"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 sm:w-4 sm:h-4">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="7 10 12 15 17 10"></polyline>
                      <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                  </Button>
                  
                  <Button
                    onClick={() => confirmDeleteTemplate(template.id)}
                    variant="outline"
                    size="sm"
                    disabled={isLoading}
                    title="Supprimer le formulaire"
                    className="h-8 w-8 sm:h-9 sm:w-9 p-0"
                  >
                    <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {!isLoading && filteredTemplates.length === 0 && templates.length > 0 && (
          <Card className="col-span-full border-dashed">
            <CardContent className="p-8 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 text-gray-400">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Aucun formulaire trouvé
              </h3>
              <p className="text-gray-600 mb-4">
                Aucun formulaire ne correspond à votre recherche
              </p>
              <Button variant="outline" onClick={() => setSearchQuery('')}>
                Réinitialiser la recherche
              </Button>
            </CardContent>
          </Card>
        )}
        
        {!isLoading && templates.length === 0 && (
          <Card className="col-span-full border-dashed">
            <CardContent className="p-8 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Aucun formulaire créé
              </h3>
              <p className="text-gray-600 mb-4">
                Commencez par créer votre premier formulaire personnalisé
              </p>
              <Button onClick={createNewTemplate}>
                <Plus className="w-4 h-4 mr-2" />
                Créer mon premier formulaire
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default FormBuilderNew;
