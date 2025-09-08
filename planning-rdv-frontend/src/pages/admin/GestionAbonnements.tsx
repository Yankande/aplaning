import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
// import { apiService } from '@/services/api.service'; // Import non utilisé
import { cn } from '@/lib/utils';
import { 
  PlusCircle, 
  PencilLine, 
  Search, 
  Check, 
  X, 
  Calendar,
  Users
} from 'lucide-react';

// Types pour les abonnements
interface Fonctionnalite {
  id: string;
  nom: string;
  description: string;
  inclus: boolean;
}

interface PlanAbonnement {
  id: string;
  nom: string;
  description: string;
  prix: number;
  facturation: 'mensuel' | 'annuel' | 'unique';
  fonctionnalites: Fonctionnalite[];
  actif: boolean;
  recommande?: boolean;
  limiteUtilisateurs?: number;
  limiteClients?: number;
  limiteRdv?: number;
}

interface Abonnement {
  id: string;
  operateurId: string;
  operateur: {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    societe?: string;
  };
  plan: PlanAbonnement;
  dateDebut: string;
  dateExpiration: string;
  statut: 'actif' | 'suspendu' | 'expire' | 'essai';
  paiements: Paiement[];
}

interface Paiement {
  id: string;
  abonnementId: string;
  montant: number;
  date: string;
  methode: string;
  statut: 'succes' | 'echec' | 'rembourse' | 'en_attente';
  reference?: string;
}

const GestionAbonnements: React.FC = () => {
  const { toast } = useToast();
  const [abonnements, setAbonnements] = useState<Abonnement[]>([]);
  const [plansAbonnement, setPlansAbonnement] = useState<PlanAbonnement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [recherche, setRecherche] = useState<string>('');
  const [filtreStatut, setFiltreStatut] = useState<string>('all');
  const [filtrePlan, setFiltrePlan] = useState<string>('all');
  const [isNewPlanDialogOpen, setIsNewPlanDialogOpen] = useState<boolean>(false);

  // État pour l'édition/création d'un plan
  const [planFormData, setPlanFormData] = useState<Partial<PlanAbonnement>>({
    nom: '',
    description: '',
    prix: 0,
    facturation: 'mensuel',
    actif: true,
    recommande: false,
    limiteUtilisateurs: 1,
    limiteClients: 100,
    limiteRdv: 300,
    fonctionnalites: []
  });

  // Fonctions pour charger les données
  const chargerAbonnements = async () => {
    try {
      // Simuler des données pour le développement
      const mockAbonnements: Abonnement[] = [
        {
          id: '1',
          operateurId: '101',
          operateur: {
            id: '101',
            nom: 'Martin',
            prenom: 'Jean',
            email: 'jean.martin@example.com',
            societe: 'Cabinet Martin'
          },
          plan: {
            id: '1',
            nom: 'Pro',
            description: 'Plan professionnel pour les petites entreprises',
            prix: 49.99,
            facturation: 'mensuel',
            fonctionnalites: [],
            actif: true,
            limiteUtilisateurs: 2,
            limiteClients: 200,
            limiteRdv: 500
          },
          dateDebut: '2025-05-01',
          dateExpiration: '2026-05-01',
          statut: 'actif',
          paiements: [
            {
              id: 'p1',
              abonnementId: '1',
              montant: 49.99,
              date: '2025-08-01',
              methode: 'Carte bancaire',
              statut: 'succes',
              reference: 'PAY-123456'
            }
          ]
        },
        {
          id: '2',
          operateurId: '102',
          operateur: {
            id: '102',
            nom: 'Durand',
            prenom: 'Marie',
            email: 'marie.durand@example.com',
            societe: 'Salon Beauté Marie'
          },
          plan: {
            id: '2',
            nom: 'Starter',
            description: 'Plan de démarrage pour les indépendants',
            prix: 19.99,
            facturation: 'mensuel',
            fonctionnalites: [],
            actif: true,
            limiteUtilisateurs: 1,
            limiteClients: 50,
            limiteRdv: 100
          },
          dateDebut: '2025-07-15',
          dateExpiration: '2025-09-15',
          statut: 'essai',
          paiements: []
        },
        {
          id: '3',
          operateurId: '103',
          operateur: {
            id: '103',
            nom: 'Petit',
            prenom: 'Paul',
            email: 'paul.petit@example.com',
            societe: 'Clinique Petit'
          },
          plan: {
            id: '3',
            nom: 'Business',
            description: 'Plan business pour les entreprises moyennes',
            prix: 99.99,
            facturation: 'mensuel',
            fonctionnalites: [],
            actif: true,
            limiteUtilisateurs: 5,
            limiteClients: 500,
            limiteRdv: 1000
          },
          dateDebut: '2025-01-10',
          dateExpiration: '2025-07-10',
          statut: 'expire',
          paiements: [
            {
              id: 'p3',
              abonnementId: '3',
              montant: 99.99,
              date: '2025-06-10',
              methode: 'Virement bancaire',
              statut: 'succes',
              reference: 'VIRT-78901'
            }
          ]
        }
      ];

      setAbonnements(mockAbonnements);

      // Quand l'API sera disponible
      // const response = await apiService.getAbonnements();
      // setAbonnements(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des abonnements:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les abonnements",
        variant: "destructive"
      });
    }
  };

  const chargerPlansAbonnement = async () => {
    try {
      // Simuler des données pour le développement
      const mockPlans: PlanAbonnement[] = [
        {
          id: '1',
          nom: 'Pro',
          description: 'Plan professionnel pour les petites entreprises',
          prix: 49.99,
          facturation: 'mensuel',
          fonctionnalites: [
            { id: 'f1', nom: 'Gestion des rendez-vous', description: 'Gérez vos rendez-vous en ligne', inclus: true },
            { id: 'f2', nom: 'Rappels automatiques', description: 'Envois de rappels par email et SMS', inclus: true },
            { id: 'f3', nom: 'Analyse avancée', description: 'Statistiques et rapports détaillés', inclus: false },
            { id: 'f4', nom: 'Intégration calendrier', description: 'Synchronisation avec Google Calendar, Outlook, etc.', inclus: true },
          ],
          actif: true,
          recommande: true,
          limiteUtilisateurs: 2,
          limiteClients: 200,
          limiteRdv: 500
        },
        {
          id: '2',
          nom: 'Starter',
          description: 'Plan de démarrage pour les indépendants',
          prix: 19.99,
          facturation: 'mensuel',
          fonctionnalites: [
            { id: 'f1', nom: 'Gestion des rendez-vous', description: 'Gérez vos rendez-vous en ligne', inclus: true },
            { id: 'f2', nom: 'Rappels automatiques', description: 'Envois de rappels par email et SMS', inclus: false },
            { id: 'f3', nom: 'Analyse avancée', description: 'Statistiques et rapports détaillés', inclus: false },
            { id: 'f4', nom: 'Intégration calendrier', description: 'Synchronisation avec Google Calendar, Outlook, etc.', inclus: false },
          ],
          actif: true,
          limiteUtilisateurs: 1,
          limiteClients: 50,
          limiteRdv: 100
        },
        {
          id: '3',
          nom: 'Business',
          description: 'Plan business pour les entreprises moyennes',
          prix: 99.99,
          facturation: 'mensuel',
          fonctionnalites: [
            { id: 'f1', nom: 'Gestion des rendez-vous', description: 'Gérez vos rendez-vous en ligne', inclus: true },
            { id: 'f2', nom: 'Rappels automatiques', description: 'Envois de rappels par email et SMS', inclus: true },
            { id: 'f3', nom: 'Analyse avancée', description: 'Statistiques et rapports détaillés', inclus: true },
            { id: 'f4', nom: 'Intégration calendrier', description: 'Synchronisation avec Google Calendar, Outlook, etc.', inclus: true },
          ],
          actif: true,
          limiteUtilisateurs: 5,
          limiteClients: 500,
          limiteRdv: 1000
        }
      ];

      setPlansAbonnement(mockPlans);

      // Quand l'API sera disponible
      // const response = await apiService.getPlansAbonnement();
      // setPlansAbonnement(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des plans d\'abonnement:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les plans d'abonnement",
        variant: "destructive"
      });
    }
  };

  // Charger les données au démarrage
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([
        chargerAbonnements(),
        chargerPlansAbonnement()
      ]);
      setLoading(false);
    };

    fetchData();
  }, []);

  // Filtrer les abonnements
  const abonnementsFiltres = abonnements.filter(abonnement => {
    const matchRecherche = 
      abonnement.operateur.nom.toLowerCase().includes(recherche.toLowerCase()) ||
      abonnement.operateur.prenom.toLowerCase().includes(recherche.toLowerCase()) ||
      abonnement.operateur.email.toLowerCase().includes(recherche.toLowerCase()) ||
      (abonnement.operateur.societe && abonnement.operateur.societe.toLowerCase().includes(recherche.toLowerCase())) ||
      abonnement.plan.nom.toLowerCase().includes(recherche.toLowerCase());

    const matchStatut = filtreStatut === 'all' || abonnement.statut === filtreStatut;
    const matchPlan = filtrePlan === 'all' || abonnement.plan.id === filtrePlan;

    return matchRecherche && matchStatut && matchPlan;
  });

  // Formatage des dates
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  // Fonction pour obtenir une couleur selon le statut
  const getColorByStatus = (statut: string) => {
    switch (statut) {
      case 'actif': return 'bg-green-100 text-green-800';
      case 'suspendu': return 'bg-yellow-100 text-yellow-800';
      case 'expire': return 'bg-red-100 text-red-800';
      case 'essai': return 'bg-blue-100 text-blue-800';
      case 'succes': return 'bg-green-100 text-green-800';
      case 'echec': return 'bg-red-100 text-red-800';
      case 'rembourse': return 'bg-yellow-100 text-yellow-800';
      case 'en_attente': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Statut traduit en français
  const traduireStatut = (statut: string) => {
    switch (statut) {
      case 'actif': return 'Actif';
      case 'suspendu': return 'Suspendu';
      case 'expire': return 'Expiré';
      case 'essai': return 'Essai';
      case 'succes': return 'Réussi';
      case 'echec': return 'Échoué';
      case 'rembourse': return 'Remboursé';
      case 'en_attente': return 'En attente';
      default: return statut;
    }
  };

  const handleAjouterFonctionnalite = () => {
    const newFeature: Fonctionnalite = {
      id: `new-${Date.now()}`,
      nom: '',
      description: '',
      inclus: true
    };
    
    setPlanFormData(prev => ({
      ...prev,
      fonctionnalites: [...(prev.fonctionnalites || []), newFeature]
    }));
  };

  const handleToggleFonctionnalite = (index: number) => {
    if (!planFormData.fonctionnalites) return;
    
    const newFeatures = [...planFormData.fonctionnalites];
    newFeatures[index] = {
      ...newFeatures[index],
      inclus: !newFeatures[index].inclus
    };
    
    setPlanFormData(prev => ({
      ...prev,
      fonctionnalites: newFeatures
    }));
  };

  const handleUpdateFonctionnalite = (index: number, field: string, value: string) => {
    if (!planFormData.fonctionnalites) return;
    
    const newFeatures = [...planFormData.fonctionnalites];
    newFeatures[index] = {
      ...newFeatures[index],
      [field]: value
    };
    
    setPlanFormData(prev => ({
      ...prev,
      fonctionnalites: newFeatures
    }));
  };

  // Gestion des boutons d'action
  const handleModifierAbonnement = (abonnementId: string) => {
    // abonnementId sera utilisé quand la fonctionnalité sera implémentée
    console.log("Modification de l'abonnement:", abonnementId);
    toast({
      title: "Fonction à venir",
      description: "La modification d'abonnement sera bientôt disponible",
    });
  };

  const handleSuspendreAbonnement = (abonnementId: string) => {
    // abonnementId sera utilisé quand la fonctionnalité sera implémentée
    console.log("Suspension de l'abonnement:", abonnementId);
    toast({
      title: "Fonction à venir",
      description: "La suspension d'abonnement sera bientôt disponible",
    });
  };

  const handleRenouvelerAbonnement = (abonnementId: string) => {
    // abonnementId sera utilisé quand la fonctionnalité sera implémentée
    console.log("Renouvellement de l'abonnement:", abonnementId);
    toast({
      title: "Fonction à venir",
      description: "Le renouvellement d'abonnement sera bientôt disponible",
    });
  };

  const handleSavePlan = () => {
    toast({
      title: "Plan sauvegardé",
      description: "Le plan d'abonnement a été enregistré avec succès",
    });
    setIsNewPlanDialogOpen(false);
    // Simuler l'ajout dans la liste
    const newId = `new-${Date.now()}`;
    const newPlan: PlanAbonnement = {
      ...(planFormData as PlanAbonnement),
      id: newId,
    };
    setPlansAbonnement([...plansAbonnement, newPlan]);
    // Réinitialiser le formulaire
    setPlanFormData({
      nom: '',
      description: '',
      prix: 0,
      facturation: 'mensuel',
      actif: true,
      recommande: false,
      limiteUtilisateurs: 1,
      limiteClients: 100,
      limiteRdv: 300,
      fonctionnalites: []
    });
  };

  // Note: Une fonction handleSaveSubscription sera implémentée dans le futur
  // pour gérer l'attribution d'un abonnement à un opérateur

  if (loading) {
    return (
      <div className="p-4 md:p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-24 bg-gray-200 rounded mb-6"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-2 sm:p-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Gestion des abonnements</h1>
          <p className="text-gray-600">Gérez les abonnements des opérateurs</p>
        </div>

        <Button onClick={() => toast({ title: "Fonction à venir", description: "L'attribution d'abonnement sera bientôt disponible" })} 
          className="w-full sm:w-auto">
          <PlusCircle className="w-4 h-4 mr-2" />
          Attribuer un abonnement
        </Button>
      </div>

      <Tabs defaultValue="abonnements" className="w-full">
        <TabsList className="w-full sm:w-auto grid grid-cols-2 sm:flex">
          <TabsTrigger value="abonnements" className="flex-1 sm:flex-initial">Abonnements actifs</TabsTrigger>
          <TabsTrigger value="plans" className="flex-1 sm:flex-initial">Plans disponibles</TabsTrigger>
        </TabsList>

        <TabsContent value="abonnements" className="space-y-6 mt-4">
          {/* Filtres et recherche */}
          <Card>
            <CardContent className="py-4 px-3 sm:px-6">
              <div className="flex flex-col gap-4">
                <div className="relative w-full">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher par nom, email, société..."
                    className="pl-10"
                    value={recherche}
                    onChange={(e) => setRecherche(e.target.value)}
                  />
                </div>
                
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-3 w-full">
                  <Select value={filtreStatut} onValueChange={setFiltreStatut}>
                    <SelectTrigger className="w-full min-w-[120px]">
                      <SelectValue placeholder="Statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les statuts</SelectItem>
                      <SelectItem value="actif">Actif</SelectItem>
                      <SelectItem value="suspendu">Suspendu</SelectItem>
                      <SelectItem value="expire">Expiré</SelectItem>
                      <SelectItem value="essai">Essai</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={filtrePlan} onValueChange={setFiltrePlan}>
                    <SelectTrigger className="w-full min-w-[120px]">
                      <SelectValue placeholder="Plan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les plans</SelectItem>
                      {plansAbonnement.map(plan => (
                        <SelectItem key={plan.id} value={plan.id}>
                          {plan.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Liste des abonnements */}
          <div className="grid gap-4">
            {abonnementsFiltres.length > 0 ? (
              abonnementsFiltres.map((abonnement) => (
                <Card key={abonnement.id} className="overflow-hidden">
                  <CardContent className="p-3 sm:p-5">
                    <div className="flex flex-col gap-4">
                      <div className="flex gap-3">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex flex-shrink-0 items-center justify-center">
                          <span className="text-blue-600 font-semibold">
                            {abonnement.operateur.prenom[0]}{abonnement.operateur.nom[0]}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                            <h3 className="font-semibold text-gray-900 truncate">
                              {abonnement.operateur.prenom} {abonnement.operateur.nom}
                            </h3>
                            <div className="flex flex-wrap gap-1 sm:gap-2">
                              <Badge className={cn(getColorByStatus(abonnement.statut), "whitespace-nowrap")}>
                                {traduireStatut(abonnement.statut)}
                              </Badge>
                              {abonnement.plan && (
                                <Badge variant="outline" className="font-medium whitespace-nowrap">
                                  Plan {abonnement.plan.nom}
                                </Badge>
                              )}
                            </div>
                          </div>

                          <div className="text-sm text-gray-600 mt-1 truncate">
                            {abonnement.operateur.email}
                          </div>
                          
                          {abonnement.operateur.societe && (
                            <div className="text-sm text-gray-500 truncate">
                              {abonnement.operateur.societe}
                            </div>
                          )}
                          
                          <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-2 text-xs text-gray-500">
                            <div className="flex items-center">
                              <Calendar className="w-3 h-3 mr-1 flex-shrink-0" />
                              <span className="whitespace-nowrap">
                                {formatDate(abonnement.dateDebut)} au {formatDate(abonnement.dateExpiration)}
                              </span>
                            </div>
                            <div className="whitespace-nowrap">
                              {abonnement.plan.prix}€/{abonnement.plan.facturation}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-2">
                        {abonnement.statut === 'expire' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRenouvelerAbonnement(abonnement.id)}
                            className="flex-1 sm:flex-initial"
                          >
                            Renouveler
                          </Button>
                        )}
                        
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => handleModifierAbonnement(abonnement.id)}
                          className="flex-1 sm:flex-initial"
                        >
                          <PencilLine className="w-4 h-4 mr-1" />
                          Modifier
                        </Button>

                        {abonnement.statut === 'actif' && (
                          <Button 
                            size="sm"
                            variant="outline" 
                            className="text-red-600 hover:text-red-700 flex-1 sm:flex-initial"
                            onClick={() => handleSuspendreAbonnement(abonnement.id)}
                          >
                            Suspendre
                          </Button>
                        )}
                      </div>

                      {/* Détails supplémentaires */}
                      <div className="mt-3 border-t pt-3">
                        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-500 flex-shrink-0" />
                            <span className="text-gray-600 text-xs sm:text-sm">{abonnement.plan.limiteUtilisateurs} utilisateurs</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-500 flex-shrink-0" />
                            <span className="text-gray-600 text-xs sm:text-sm">{abonnement.plan.limiteClients} clients</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-500 flex-shrink-0" />
                            <span className="text-gray-600 text-xs sm:text-sm">{abonnement.plan.limiteRdv} RDV/mois</span>
                          </div>
                        </div>

                        {/* Historique des paiements */}
                        {abonnement.paiements && abonnement.paiements.length > 0 && (
                          <div className="mt-3">
                            <h4 className="text-sm font-medium text-gray-900 mb-2">Dernière transaction</h4>
                            <div className="bg-gray-50 p-2 rounded text-xs">
                              <div className="flex justify-between">
                                <span>{formatDate(abonnement.paiements[0].date)}</span>
                                <span className="font-medium">{abonnement.paiements[0].montant}€</span>
                              </div>
                              <div className="flex justify-between mt-1">
                                <span className="text-gray-500 truncate pr-2">{abonnement.paiements[0].methode}</span>
                                <Badge className={cn(getColorByStatus(abonnement.paiements[0].statut), "whitespace-nowrap")}>
                                  {traduireStatut(abonnement.paiements[0].statut)}
                                </Badge>
                              </div>
                              {abonnement.paiements[0].reference && (
                                <div className="text-gray-500 mt-1 truncate">
                                  Ref: {abonnement.paiements[0].reference}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-10 text-center">
                  <p className="text-gray-500">
                    Aucun abonnement trouvé avec les critères de recherche actuels
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="plans" className="space-y-6 mt-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h2 className="text-xl font-semibold text-gray-900">
              Plans d'abonnement
            </h2>
            
            <Dialog open={isNewPlanDialogOpen} onOpenChange={setIsNewPlanDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                  <PlusCircle className="w-4 h-4 mr-2" />
                  Nouveau plan
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Créer un nouveau plan d'abonnement</DialogTitle>
                  <DialogDescription>
                    Définissez les caractéristiques de votre nouveau plan d'abonnement
                  </DialogDescription>
                </DialogHeader>
                
                <div className="mt-4 pr-2">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="nom-plan">Nom du plan</Label>
                      <Input 
                        id="nom-plan"
                        value={planFormData.nom}
                        onChange={(e) => setPlanFormData({...planFormData, nom: e.target.value})}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="description-plan">Description</Label>
                      <Input 
                        id="description-plan"
                        value={planFormData.description}
                        onChange={(e) => setPlanFormData({...planFormData, description: e.target.value})}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="prix-plan">Prix</Label>
                        <div className="relative">
                          <Input 
                            id="prix-plan"
                            type="number"
                            value={planFormData.prix}
                            onChange={(e) => setPlanFormData({...planFormData, prix: parseFloat(e.target.value) || 0})}
                            className="pl-7"
                          />
                          <span className="absolute left-3 top-1/2 -translate-y-1/2">€</span>
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="facturation-plan">Facturation</Label>
                        <Select 
                          value={planFormData.facturation}
                          onValueChange={(value: any) => setPlanFormData({...planFormData, facturation: value})}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="mensuel">Mensuelle</SelectItem>
                            <SelectItem value="annuel">Annuelle</SelectItem>
                            <SelectItem value="unique">Unique</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="limite-utilisateurs">Limite d'utilisateurs</Label>
                        <Input 
                          id="limite-utilisateurs"
                          type="number" 
                          min="1"
                          value={planFormData.limiteUtilisateurs}
                          onChange={(e) => setPlanFormData({...planFormData, limiteUtilisateurs: parseInt(e.target.value) || 1})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="limite-clients">Limite de clients</Label>
                        <Input 
                          id="limite-clients"
                          type="number" 
                          min="1"
                          value={planFormData.limiteClients}
                          onChange={(e) => setPlanFormData({...planFormData, limiteClients: parseInt(e.target.value) || 1})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="limite-rdv">Limite de RDV/mois</Label>
                        <Input 
                          id="limite-rdv"
                          type="number" 
                          min="1"
                          value={planFormData.limiteRdv}
                          onChange={(e) => setPlanFormData({...planFormData, limiteRdv: parseInt(e.target.value) || 1})}
                        />
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={planFormData.actif}
                          onCheckedChange={(checked) => setPlanFormData({...planFormData, actif: checked})}
                        />
                        <Label>Plan actif</Label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={planFormData.recommande}
                          onCheckedChange={(checked) => setPlanFormData({...planFormData, recommande: checked})}
                        />
                        <Label>Recommandé</Label>
                      </div>
                    </div>
                    
                    {/* Fonctionnalités */}
                    <div className="mt-4 border-t pt-4">
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="text-lg font-medium">Fonctionnalités</h3>
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={handleAjouterFonctionnalite}
                        >
                          Ajouter
                        </Button>
                      </div>
                      
                      {planFormData.fonctionnalites && planFormData.fonctionnalites.length > 0 ? (
                        <div className="space-y-3">
                          {planFormData.fonctionnalites.map((feature, index) => (
                            <div key={feature.id} className="border rounded-md p-3">
                              <div className="grid grid-cols-[auto,1fr] gap-3 items-center">
                                <Switch
                                  checked={feature.inclus}
                                  onCheckedChange={() => handleToggleFonctionnalite(index)}
                                />
                                <div className="space-y-2 w-full">
                                  <Input 
                                    placeholder="Nom de la fonctionnalité"
                                    value={feature.nom}
                                    onChange={(e) => handleUpdateFonctionnalite(index, 'nom', e.target.value)}
                                  />
                                  <Input 
                                    placeholder="Description de la fonctionnalité"
                                    value={feature.description}
                                    onChange={(e) => handleUpdateFonctionnalite(index, 'description', e.target.value)}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center p-4 border border-dashed rounded-md">
                          <p className="text-gray-500">Aucune fonctionnalité ajoutée</p>
                          <Button 
                            variant="outline"
                            size="sm"
                            onClick={handleAjouterFonctionnalite}
                            className="mt-2"
                          >
                            Ajouter une fonctionnalité
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <DialogFooter className="mt-4 sm:mt-6">
                  <Button variant="outline" onClick={() => setIsNewPlanDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button 
                    type="submit"
                    onClick={handleSavePlan}
                    disabled={!planFormData.nom}
                  >
                    Enregistrer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          
          {/* Liste des plans */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plansAbonnement.map((plan) => (
              <Card key={plan.id} className={cn(plan.recommande ? "border-blue-500" : "")}>
                {plan.recommande && (
                  <div className="bg-blue-500 text-white py-1 px-4 text-xs font-medium text-center">
                    Recommandé
                  </div>
                )}
                <CardHeader>
                  <div className="flex flex-col sm:flex-row items-start justify-between gap-2">
                    <div>
                      <CardTitle>{plan.nom}</CardTitle>
                      <CardDescription className="mt-1">{plan.description}</CardDescription>
                    </div>
                    <div className="text-left sm:text-right mt-2 sm:mt-0">
                      <div className="text-xl font-bold">{plan.prix}€</div>
                      <div className="text-sm text-gray-500">
                        {plan.facturation === 'mensuel' ? 'par mois' : 
                         plan.facturation === 'annuel' ? 'par an' : 'paiement unique'}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-500" />
                      <span className="text-sm">{plan.limiteUtilisateurs} utilisateurs</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-500" />
                      <span className="text-sm">Jusqu'à {plan.limiteClients} clients</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="text-sm">{plan.limiteRdv} RDV/mois</span>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t">
                    <h4 className="font-medium mb-3">Fonctionnalités</h4>
                    <ul className="space-y-2">
                      {plan.fonctionnalites.map((feature) => (
                        <li key={feature.id} className="flex items-start gap-2">
                          {feature.inclus ? (
                            <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          ) : (
                            <X className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                          )}
                          <div>
                            <div className={cn(
                              "text-sm font-medium",
                              feature.inclus ? "text-gray-900" : "text-gray-500"
                            )}>
                              {feature.nom}
                            </div>
                            {feature.description && (
                              <div className={cn(
                                "text-xs",
                                feature.inclus ? "text-gray-600" : "text-gray-400"
                              )}>
                                {feature.description}
                              </div>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="mt-5">
                    <Button 
                      className="w-full"
                      variant={plan.actif ? "default" : "outline"}
                      disabled={!plan.actif}
                    >
                      {plan.actif ? "Attribuer ce plan" : "Plan désactivé"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GestionAbonnements;
