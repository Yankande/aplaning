import React, { useState, useEffect } from 'react';
import { Calendar, Plus, X, Trash2, Edit } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import { apiService } from '../../lib/api';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

interface PlageCreneau {
  _id?: string;
  operateur?: string;
  typeRendezVous: any;
  formulaireId: any;
  dateDebut: string;
  dateFin: string;
  heureDebut: string;
  heureFin: string;
  dureeCreneau: number;
  frequence: number;
  nombreMaxRdvParCreneau: number;
  jours: number[];
  estRecurrent: boolean; // Nouveau champ pour indiquer si la plage est récurrente
  exceptions: string[];
  statut: 'ACTIF' | 'INACTIF';
  notes?: string;
}

interface PlagesCreneauxManagerProps {
  onCreated?: () => void;
}

const joursMap = [
  { value: 0, label: 'Dimanche' },
  { value: 1, label: 'Lundi' },
  { value: 2, label: 'Mardi' },
  { value: 3, label: 'Mercredi' },
  { value: 4, label: 'Jeudi' },
  { value: 5, label: 'Vendredi' },
  { value: 6, label: 'Samedi' },
];

const formatDate = (date: string | Date) => {
  if (!date) return '';
  const d = new Date(date);
  return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
};

const PlagesCreneauxManager: React.FC<PlagesCreneauxManagerProps> = ({ onCreated }) => {
  const { toast } = useToast();
  
  const [plages, setPlages] = useState<PlageCreneau[]>([]);
  const [typesRdv, setTypesRdv] = useState<any[]>([]);
  const [formulaires, setFormulaires] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Calculer l'heure de début par défaut (heure actuelle + 30min, arrondie au quart d'heure supérieur)
  const maintenant = new Date();
  let heureDebut = maintenant.getHours();
  let minutesDebut = maintenant.getMinutes() + 30;
  
  // Arrondir au quart d'heure supérieur
  minutesDebut = Math.ceil(minutesDebut / 15) * 15;
  
  // Ajuster si on dépasse 60 minutes
  if (minutesDebut >= 60) {
    heureDebut += Math.floor(minutesDebut / 60);
    minutesDebut = minutesDebut % 60;
  }
  
  // Si on dépasse minuit, rester à 23:45
  if (heureDebut >= 24) {
    heureDebut = 23;
    minutesDebut = 45;
  }
  
  const heureDebutStr = `${heureDebut.toString().padStart(2, '0')}:${minutesDebut.toString().padStart(2, '0')}`;
  
  // Calculer une heure de fin par défaut (heure de début + 8h, max 23:00)
  let heureFinValue = heureDebut + 8;
  if (heureFinValue >= 24) heureFinValue = 23;
  const heureFinStr = `${heureFinValue.toString().padStart(2, '0')}:00`;
  
  const [formData, setFormData] = useState<PlageCreneau>({
    typeRendezVous: '',
    formulaireId: '',
    dateDebut: new Date().toISOString().split('T')[0],
    dateFin: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0], // +30 jours
    heureDebut: heureDebutStr,
    heureFin: heureFinStr,
    dureeCreneau: 30,
    frequence: 30,
    nombreMaxRdvParCreneau: 1,
    jours: [1, 2, 3, 4, 5], // Lun-Ven par défaut
    estRecurrent: false, // Par défaut, une plage n'est pas récurrente
    exceptions: [],
    statut: 'ACTIF'
  });
  
  const [editMode, setEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState('actives');
  
  useEffect(() => {
    loadData();
  }, []);
  
  const loadData = async () => {
    setLoading(true);
    try {
      // Charger les types de rendez-vous
      const typesResponse = await apiService.getOperatorTypesRdv();
      if (typesResponse.success) {
        setTypesRdv(typesResponse.data.filter((t: any) => t.actif));
      }
      
      // Charger les formulaires
      const formulairesResponse = await apiService.getFormulaires({ actif: true });
      if ((formulairesResponse as any).success) {
        setFormulaires((formulairesResponse as any).data);
      }
      
      // Charger les plages de créneaux
      const plagesResponse = await apiService.getPlagesCreneaux();
      if ((plagesResponse as any).success) {
        setPlages((plagesResponse as any).data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les données',
        variant: 'destructive'
      });
      
      // Données de développement si l'API échoue
      setTypesRdv([
        { _id: 'type1', nom: 'Consultation standard', duree: 30, actif: true },
        { _id: 'type2', nom: 'Demande de visa', duree: 45, actif: true }
      ]);
      
      setFormulaires([
        { _id: 'form1', nom: 'Formulaire standard', description: 'Informations générales' },
        { _id: 'form2', nom: 'Formulaire visa', description: 'Données pour visa' }
      ]);
      
      setPlages([
        {
          _id: 'plage1',
          typeRendezVous: { _id: 'type1', nom: 'Consultation standard' },
          formulaireId: { _id: 'form1', nom: 'Formulaire standard' },
          dateDebut: '2025-08-01',
          dateFin: '2025-09-30',
          heureDebut: '09:00',
          heureFin: '12:00',
          dureeCreneau: 30,
          frequence: 30,
          nombreMaxRdvParCreneau: 1,
          jours: [1, 2, 3, 4, 5],
          estRecurrent: true,
          exceptions: [],
          statut: 'ACTIF'
        },
        {
          _id: 'plage2',
          typeRendezVous: { _id: 'type2', nom: 'Demande de visa' },
          formulaireId: { _id: 'form2', nom: 'Formulaire visa' },
          dateDebut: '2025-08-01',
          dateFin: '2025-09-30',
          heureDebut: '14:00',
          heureFin: '17:00',
          dureeCreneau: 45,
          frequence: 45,
          nombreMaxRdvParCreneau: 1,
          jours: [2, 4],
          estRecurrent: true,
          exceptions: ['2025-08-15'],
          statut: 'ACTIF'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCreatePlage = async () => {
    if (!formData.typeRendezVous || !formData.formulaireId) {
      toast({
        title: 'Erreur',
        description: 'Veuillez sélectionner un type de rendez-vous et un formulaire',
        variant: 'destructive'
      });
      return;
    }
    
    // Vérification que la date de début n'est pas dans le passé
    const aujourdHui = new Date();
    aujourdHui.setHours(0, 0, 0, 0);
    const dateDebutObj = new Date(formData.dateDebut);
    dateDebutObj.setHours(0, 0, 0, 0);
    
    if (dateDebutObj < aujourdHui) {
      toast({
        title: 'Erreur',
        description: 'La date de début ne peut pas être antérieure à aujourd\'hui',
        variant: 'destructive'
      });
      return;
    }
    
    // Si la date de début est aujourd'hui, vérifier que l'heure de début est au moins 30 min après l'heure actuelle
    if (dateDebutObj.toDateString() === aujourdHui.toDateString()) {
      const maintenant = new Date();
      const heureActuelle = maintenant.getHours();
      const minutesActuelles = maintenant.getMinutes();
      const minutesActuellesTotal = heureActuelle * 60 + minutesActuelles;
      
      const [heureDebutStr, minutesDebutStr] = formData.heureDebut.split(':');
      const heureDebut = parseInt(heureDebutStr);
      const minutesDebut = parseInt(minutesDebutStr);
      const minutesDebutTotal = heureDebut * 60 + minutesDebut;
      
      if (minutesDebutTotal < minutesActuellesTotal + 30) {
        toast({
          title: 'Erreur',
          description: 'L\'heure de début doit être au moins 30 minutes après l\'heure actuelle',
          variant: 'destructive'
        });
        return;
      }
    }
    
    setLoading(true);
    try {
      // Si la plage n'est pas récurrente, s'assurer que le jour de la semaine correspondant est dans le tableau jours
      let updatedFormData = { ...formData };
      if (!formData.estRecurrent && formData.dateDebut) {
        const jourSemaine = new Date(formData.dateDebut).getDay();
        // Pour une plage non récurrente, on force toujours le jour de la semaine correspondant
        updatedFormData.jours = [jourSemaine];
        console.log(`Plage non récurrente: jour ${jourSemaine} ajouté automatiquement`);
      }
      
      // Préparer le payload avec les données correctement formatées
      const payload = {
        ...updatedFormData,
        typeRendezVousId: typeof updatedFormData.typeRendezVous === 'object' ? updatedFormData.typeRendezVous._id : updatedFormData.typeRendezVous,
        formulaireId: typeof updatedFormData.formulaireId === 'object' ? updatedFormData.formulaireId._id : updatedFormData.formulaireId,
        // S'assurer que les dates sont au bon format
        dateDebut: updatedFormData.dateDebut ? new Date(updatedFormData.dateDebut).toISOString().split('T')[0] : '',
        dateFin: updatedFormData.dateFin ? new Date(updatedFormData.dateFin).toISOString().split('T')[0] : ''
      };
      
      console.log("Envoi des données de plage:", payload);
      
      let response;
      if (editMode && formData._id) {
        response = await apiService.updatePlageCreneau(formData._id, payload);
      } else {
        response = await apiService.createPlageCreneau(payload);
      }
      
      if ((response as any).success) {
        toast({
          title: 'Succès',
          description: editMode 
            ? 'Plage de créneaux mise à jour avec succès' 
            : 'Plage de créneaux créée avec succès'
        });
        setIsDialogOpen(false);
        resetForm();
        loadData();
        if (onCreated) onCreated();
      }
    } catch (error) {
      console.error('Erreur lors de la création/modification de la plage:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de sauvegarder la plage de créneaux',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeletePlage = async (plageId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette plage de créneaux ?')) {
      return;
    }
    
    setLoading(true);
    try {
      const response = await apiService.deletePlageCreneau(plageId);
      if ((response as any).success) {
        toast({
          title: 'Succès',
          description: 'Plage de créneaux supprimée avec succès'
        });
        loadData();
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de la plage:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de supprimer la plage de créneaux',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleEditPlage = (plage: PlageCreneau) => {
    try {
      // Vérifier les données de plage avant le formatage
      if (!plage) {
        console.error("Données de plage invalides:", plage);
        return;
      }
      
      // Formatage des dates au format YYYY-MM-DD pour les champs de type date
      let dateDebut = '';
      let dateFin = '';
      
      if (plage.dateDebut) {
        try {
          // Assurer que la date est valide
          const dateDebutObj = new Date(plage.dateDebut);
          if (!isNaN(dateDebutObj.getTime())) {
            dateDebut = dateDebutObj.toISOString().split('T')[0];
          } else {
            console.warn("Date de début invalide:", plage.dateDebut);
            dateDebut = new Date().toISOString().split('T')[0]; // Date par défaut
          }
        } catch (e) {
          console.error("Erreur lors du formatage de la date de début:", e);
          dateDebut = new Date().toISOString().split('T')[0]; // Date par défaut
        }
      } else {
        dateDebut = new Date().toISOString().split('T')[0]; // Date par défaut
      }
      
      if (plage.dateFin) {
        try {
          // Assurer que la date est valide
          const dateFinObj = new Date(plage.dateFin);
          if (!isNaN(dateFinObj.getTime())) {
            dateFin = dateFinObj.toISOString().split('T')[0];
          } else {
            console.warn("Date de fin invalide:", plage.dateFin);
            // Date par défaut: aujourd'hui + 30 jours
            dateFin = new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0];
          }
        } catch (e) {
          console.error("Erreur lors du formatage de la date de fin:", e);
          // Date par défaut: aujourd'hui + 30 jours
          dateFin = new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0];
        }
      } else {
        // Date par défaut: aujourd'hui + 30 jours
        dateFin = new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0];
      }
      
      // Formatage des heures au format HH:MM pour les champs de type time
      // Vérifier si les formats d'heure sont valides (HH:MM)
      const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
      
      let heureDebut = '09:00';
      if (plage.heureDebut && timeRegex.test(plage.heureDebut)) {
        heureDebut = plage.heureDebut;
      } else {
        console.warn("Format d'heure de début invalide, utilisation de la valeur par défaut:", plage.heureDebut);
      }
      
      let heureFin = '17:00';
      if (plage.heureFin && timeRegex.test(plage.heureFin)) {
        heureFin = plage.heureFin;
      } else {
        console.warn("Format d'heure de fin invalide, utilisation de la valeur par défaut:", plage.heureFin);
      }
      
      console.log("Édition de la plage avec les données formatées:", {
        dateDebut,
        dateFin,
        heureDebut,
        heureFin,
        originalPlage: plage
      });
      
      // Préparation des données pour le formulaire
      const typeRendezVousId = typeof plage.typeRendezVous === 'object' ? plage.typeRendezVous._id : plage.typeRendezVous;
      const formulaireId = typeof plage.formulaireId === 'object' ? plage.formulaireId._id : plage.formulaireId;
      
      // Vérifier que les jours sont correctement définis
      const jours = Array.isArray(plage.jours) ? plage.jours : [1, 2, 3, 4, 5];
      
      // Vérifier que les exceptions sont correctement définies
      const exceptions = Array.isArray(plage.exceptions) ? plage.exceptions : [];

      // Vérifier si la récurrence est définie
      const estRecurrent = plage.estRecurrent !== undefined ? plage.estRecurrent : (jours.length > 1);
      
      setFormData({
        ...plage,
        dateDebut,
        dateFin,
        heureDebut,
        heureFin,
        typeRendezVous: typeRendezVousId,
        formulaireId: formulaireId,
        jours,
        exceptions,
        estRecurrent,
        dureeCreneau: parseInt(plage.dureeCreneau.toString()) || 30,
        frequence: parseInt(plage.frequence.toString()) || 30,
        nombreMaxRdvParCreneau: parseInt(plage.nombreMaxRdvParCreneau.toString()) || 1
      });
      
      setEditMode(true);
      setIsDialogOpen(true);
    } catch (error) {
      console.error("Erreur lors de l'édition de la plage:", error);
      toast({
        title: 'Erreur',
        description: "Impossible d'éditer cette plage de créneaux",
        variant: 'destructive'
      });
    }
  };
  
  const resetForm = () => {
    // Calculer une heure de début par défaut (heure actuelle + 30min, arrondie au quart d'heure supérieur)
    const maintenant = new Date();
    let heureDebut = maintenant.getHours();
    let minutesDebut = maintenant.getMinutes() + 30;
    
    // Arrondir au quart d'heure supérieur
    minutesDebut = Math.ceil(minutesDebut / 15) * 15;
    
    // Ajuster si on dépasse 60 minutes
    if (minutesDebut >= 60) {
      heureDebut += Math.floor(minutesDebut / 60);
      minutesDebut = minutesDebut % 60;
    }
    
    // Si on dépasse minuit, rester à 23:45
    if (heureDebut >= 24) {
      heureDebut = 23;
      minutesDebut = 45;
    }
    
    const heureDebutStr = `${heureDebut.toString().padStart(2, '0')}:${minutesDebut.toString().padStart(2, '0')}`;
    
    // Calculer une heure de fin par défaut (heure de début + 8h, max 23:00)
    let heureFinValue = heureDebut + 8;
    if (heureFinValue >= 24) heureFinValue = 23;
    const heureFinStr = `${heureFinValue.toString().padStart(2, '0')}:00`;
    
    setFormData({
      typeRendezVous: '',
      formulaireId: '',
      dateDebut: new Date().toISOString().split('T')[0],
      dateFin: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
      heureDebut: heureDebutStr,
      heureFin: heureFinStr,
      dureeCreneau: 30,
      frequence: 30,
      nombreMaxRdvParCreneau: 1,
      jours: [1, 2, 3, 4, 5],
      estRecurrent: false,
      exceptions: [],
      statut: 'ACTIF'
    });
    setEditMode(false);
  };
  
  const toggleJour = (jour: number) => {
    setFormData(prev => {
      if (prev.jours.includes(jour)) {
        return { ...prev, jours: prev.jours.filter(j => j !== jour) };
      } else {
        return { ...prev, jours: [...prev.jours, jour].sort() };
      }
    });
  };
  
  const addException = (date: string) => {
    if (date && !formData.exceptions.includes(date)) {
      setFormData(prev => ({
        ...prev,
        exceptions: [...prev.exceptions, date].sort()
      }));
    }
  };
  
  const removeException = (date: string) => {
    setFormData(prev => ({
      ...prev,
      exceptions: prev.exceptions.filter(d => d !== date)
    }));
  };
  
  const getTypeNom = (typeId: string) => {
    return typesRdv.find(t => t._id === typeId)?.nom || typeId;
  };
  
  const getFormulaireNom = (formId: string) => {
    return formulaires.find(f => f._id === formId)?.nom || formId;
  };
  
  const filteredPlages = plages.filter(p => 
    activeTab === 'actives' ? p.statut === 'ACTIF' : p.statut === 'INACTIF'
  );
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Plages de créneaux</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              resetForm();
              setIsDialogOpen(true);
            }}>
              <Plus className="mr-2 h-4 w-4" /> Nouvelle plage
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto p-4 sm:p-6 max-w-[calc(100%-32px)]" aria-describedby="dialog-description">
            <DialogHeader className="pb-2 sm:pb-4">
              <DialogTitle className="text-base sm:text-lg">
                {editMode ? 'Modifier la plage de créneaux' : 'Créer une nouvelle plage de créneaux'}
              </DialogTitle>
              <DialogDescription id="dialog-description" className="text-sm text-muted-foreground">
                {editMode ? 'Modifiez les détails de la plage de créneaux existante.' : 'Définissez les paramètres pour une nouvelle plage de créneaux.'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="typeRdv" className="text-sm">Type de rendez-vous</Label>
                  <Select
                    value={formData.typeRendezVous?.toString()}
                    onValueChange={value => setFormData({ ...formData, typeRendezVous: value })}
                  >
                    <SelectTrigger className="h-9 sm:h-10 text-sm">
                      <SelectValue placeholder="Sélectionner un type" />
                    </SelectTrigger>
                    <SelectContent position="popper" className="max-h-[300px]">
                      {typesRdv.map(type => (
                        <SelectItem key={type._id} value={type._id} className="text-sm">
                          {type.nom} ({type.duree}min)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="formulaire">Formulaire associé</Label>
                  <Select
                    value={formData.formulaireId?.toString()}
                    onValueChange={value => setFormData({ ...formData, formulaireId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un formulaire" />
                    </SelectTrigger>
                    <SelectContent position="popper" className="max-h-[300px]">
                      {formulaires.map(form => (
                        <SelectItem key={form._id} value={form._id}>
                          {form.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dateDebut">Date de début</Label>
                    <Input 
                      type="date" 
                      id="dateDebut" 
                      value={formData.dateDebut} 
                      onChange={e => setFormData({ ...formData, dateDebut: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateFin">Date de fin</Label>
                    <Input 
                      type="date" 
                      id="dateFin" 
                      value={formData.dateFin} 
                      onChange={e => setFormData({ ...formData, dateFin: e.target.value })}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="heureDebut">Heure de début</Label>
                    <Input 
                      type="time" 
                      id="heureDebut" 
                      value={formData.heureDebut} 
                      onChange={e => setFormData({ ...formData, heureDebut: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="heureFin">Heure de fin</Label>
                    <Input 
                      type="time" 
                      id="heureFin" 
                      value={formData.heureFin} 
                      onChange={e => setFormData({ ...formData, heureFin: e.target.value })}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dureeCreneau">Durée (min)</Label>
                    <Input 
                      type="number" 
                      id="dureeCreneau" 
                      min="5"
                      value={formData.dureeCreneau} 
                      onChange={e => setFormData({ 
                        ...formData, 
                        dureeCreneau: parseInt(e.target.value) || 30,
                        frequence: parseInt(e.target.value) || 30
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="frequence">Fréquence (min)</Label>
                    <Input 
                      type="number" 
                      id="frequence" 
                      min="5"
                      value={formData.frequence} 
                      onChange={e => setFormData({ ...formData, frequence: parseInt(e.target.value) || 30 })}
                    />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Jours de la semaine</Label>
                  <div className="grid grid-cols-7 gap-2">
                    {joursMap.map(jour => (
                      <div key={jour.value} className="flex items-center">
                        <Checkbox
                          id={`jour-${jour.value}`}
                          checked={formData.jours.includes(jour.value)}
                          onCheckedChange={() => toggleJour(jour.value)}
                        />
                        <label htmlFor={`jour-${jour.value}`} className="ml-2 text-sm">
                          {jour.label.slice(0, 3)}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-2 mt-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={formData.estRecurrent}
                      onCheckedChange={(checked) => 
                        setFormData({ ...formData, estRecurrent: checked })
                      }
                    />
                    <Label htmlFor="plage-recurrente">Plage récurrente</Label>
                    <div className="ml-2 text-xs text-gray-500">
                      {formData.estRecurrent 
                        ? "Les créneaux seront générés pour tous les jours sélectionnés" 
                        : "Les créneaux seront générés uniquement pour la date de début"}
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="exceptions">Exceptions (dates exclues)</Label>
                  <div className="flex gap-2">
                    <Input 
                      type="date" 
                      id="exceptionInput"
                      className="flex-grow"
                      onChange={e => e.target.dataset.value = e.target.value}
                    />
                    <Button 
                      size="sm"
                      onClick={() => {
                        const input = document.getElementById('exceptionInput') as HTMLInputElement;
                        if (input && input.dataset.value) {
                          addException(input.dataset.value);
                          input.value = '';
                          input.dataset.value = '';
                        }
                      }}
                    >
                      Ajouter
                    </Button>
                  </div>
                  
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.exceptions.map(date => (
                      <Badge key={date} variant="secondary" className="flex items-center gap-1">
                        {formatDate(date)}
                        <button onClick={() => removeException(date)} className="text-gray-500 hover:text-red-500">
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="nombreMaxRdvParCreneau">Max. RDV par créneau</Label>
                  <Input 
                    type="number" 
                    id="nombreMaxRdvParCreneau" 
                    min="1"
                    value={formData.nombreMaxRdvParCreneau} 
                    onChange={e => setFormData({ ...formData, nombreMaxRdvParCreneau: parseInt(e.target.value) || 1 })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea 
                    id="notes" 
                    value={formData.notes || ''} 
                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Informations complémentaires..."
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.statut === 'ACTIF'}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, statut: checked ? 'ACTIF' : 'INACTIF' })
                    }
                  />
                  <Label>Plage active</Label>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => {
                setIsDialogOpen(false);
                resetForm();
              }}>
                Annuler
              </Button>
              <Button onClick={handleCreatePlage} disabled={loading}>
                {loading ? 'Traitement...' : editMode ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="actives">Plages actives</TabsTrigger>
          <TabsTrigger value="inactives">Plages inactives</TabsTrigger>
        </TabsList>
        
        <TabsContent value="actives" className="space-y-4">
          {loading ? (
            <div className="text-center py-10">Chargement des plages...</div>
          ) : filteredPlages.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              Aucune plage de créneaux active trouvée
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[calc(100vh-22rem)] overflow-y-auto pr-1 pb-2 scrollbar-thin scrollbar-thumb-blue-200 scrollbar-track-transparent">
              {filteredPlages.map(plage => (
                <Card key={plage._id}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          {getTypeNom(plage.typeRendezVous._id || plage.typeRendezVous.toString())}
                        </CardTitle>
                        <CardDescription>
                          {formatDate(plage.dateDebut)} - {formatDate(plage.dateFin)}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEditPlage(plage)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeletePlage(plage._id as string)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Formulaire:</span>
                        <span className="font-medium">{getFormulaireNom(plage.formulaireId._id || plage.formulaireId.toString())}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Horaires:</span>
                        <span className="font-medium">{plage.heureDebut} - {plage.heureFin}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Durée:</span>
                        <span className="font-medium">{plage.dureeCreneau} min</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Jours:</span>
                        <span className="font-medium">
                          {plage.jours.map(j => joursMap.find(jour => jour.value === j)?.label.slice(0, 3)).join(', ')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Type:</span>
                        <span className="font-medium">
                          {plage.estRecurrent ? "Récurrent" : "Ponctuel"}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="inactives">
          {loading ? (
            <div className="text-center py-10">Chargement des plages...</div>
          ) : filteredPlages.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              Aucune plage de créneaux inactive trouvée
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[calc(100vh-22rem)] overflow-y-auto pr-1 pb-2 scrollbar-thin scrollbar-thumb-blue-200 scrollbar-track-transparent">
              {/* Même contenu que l'onglet "actives" mais avec les plages inactives */}
              {filteredPlages.map(plage => (
                <Card key={plage._id} className="opacity-70">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          {getTypeNom(plage.typeRendezVous._id || plage.typeRendezVous.toString())}
                        </CardTitle>
                        <CardDescription>
                          {formatDate(plage.dateDebut)} - {formatDate(plage.dateFin)}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEditPlage(plage)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeletePlage(plage._id as string)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Formulaire:</span>
                        <span className="font-medium">{getFormulaireNom(plage.formulaireId._id || plage.formulaireId.toString())}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Horaires:</span>
                        <span className="font-medium">{plage.heureDebut} - {plage.heureFin}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Durée:</span>
                        <span className="font-medium">{plage.dureeCreneau} min</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Jours:</span>
                        <span className="font-medium">
                          {plage.jours.map(j => joursMap.find(jour => jour.value === j)?.label.slice(0, 3)).join(', ')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Type:</span>
                        <span className="font-medium">
                          {plage.estRecurrent ? "Récurrent" : "Ponctuel"}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PlagesCreneauxManager;
