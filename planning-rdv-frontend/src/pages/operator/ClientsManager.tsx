import { useState, useEffect } from 'react';
import apiService from '@/services/api.service';
import {
  Users,
  Search,
  Plus,
  Edit3,
  Trash2,
  Mail,
  Phone,
  Calendar,
  MapPin,
  FileText,
  Filter,
  Download,
  Eye,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface Client {
  _id: string;
  id?: string; // Pour compatibilité locale ou nouveaux clients non enregistrés
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  adresse?: string;
  dateNaissance?: string;
  typeDocument: 'passeport' | 'cni' | 'visa' | 'autre';
  numeroDocument?: string;
  statut: 'actif' | 'inactif' | 'suspendu';
  nombreRdv: number;
  dernierRdv?: string;
  dateInscription: Date | string;
  notes?: string;
}


export default function ClientsManager() {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit' | 'view'>('create');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('tous');
  const [activeTab, setActiveTab] = useState('liste');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedClients, setExpandedClients] = useState<Record<string, boolean>>({});

  // Fonction utilitaire pour formater une date pour input[type="date"]
  const formatDateForInput = (dateStr: string | undefined): string => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return '';
      return date.toISOString().split('T')[0]; // Format YYYY-MM-DD
    } catch (e) {
      console.error("Erreur lors du formatage de la date:", e);
      return '';
    }
  };

  // Fonction utilitaire pour formater une date pour l'affichage
  const formatDateForDisplay = (dateInput: string | Date | undefined): string => {
    if (!dateInput) return 'Date inconnue';
    try {
      const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
      if (isNaN(date.getTime())) return 'Date invalide';
      return date.toLocaleDateString('fr-FR', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      });
    } catch (e) {
      console.error("Erreur lors du formatage de la date pour affichage:", e);
      return 'Date invalide';
    }
  };

  // Fonction pour sélectionner un client en préformatant ses dates
  const selectClient = async (client: Client, mode: 'create' | 'edit' | 'view') => {
    try {
      // Si c'est une création, pas besoin de charger les détails
      if (mode === 'create') {
        setSelectedClient(client);
        setDialogMode(mode);
        setIsDialogOpen(true);
        return;
      }
      
      // Pour l'édition ou la vue, charger les détails complets du client
      setIsLoading(true);
      console.log("Chargement des détails du client:", client._id);
      const response = await apiService.getOperatorClient(client._id);
      
      if (response && (response as any).data) {
        const clientDetails = (response as any).data;
        console.log("Détails client chargés:", clientDetails);
        
        // Formater les dates pour l'affichage
        const formattedClient = {
          ...clientDetails,
          dateNaissance: formatDateForInput(clientDetails.dateNaissance)
        };
        
        setSelectedClient(formattedClient);
        setDialogMode(mode);
        setIsDialogOpen(true);
      } else {
        console.error("Erreur lors du chargement des détails du client");
        alert("Impossible de charger les détails du client");
      }
    } catch (error) {
      console.error("Erreur lors de la sélection du client:", error);
      alert("Une erreur est survenue lors du chargement des détails du client");
    } finally {
      setIsLoading(false);
    }
  };

  // Chargement des données réelles depuis l'API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Récupérer les clients de l'opérateur
        const clientsRes = await apiService.getOperatorClients();
        const clientsData = (clientsRes as any)?.data || [];
        setClients(clientsData);
      } catch (err) {
        setClients([]);
      }
    };
    fetchData();
  }, []);

  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'tous' || client.statut === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const createNewClient = () => {
    const newClient: Client = {
      _id: '', // Sera supprimé avant l'envoi à l'API
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      adresse: '',
      dateNaissance: '',
      typeDocument: 'passeport',
      numeroDocument: '',
      statut: 'actif',
      nombreRdv: 0,
      dateInscription: new Date(),
      notes: '',
    };
    selectClient(newClient, 'create').catch(err => {
      console.error("Erreur lors de la création:", err);
    });
  };

  const saveClient = async () => {
    if (!selectedClient) return;

    try {
      let response;
      
      // Vérifier si c'est une mise à jour ou une création
      if (selectedClient._id) {
        // Mise à jour d'un client existant
        console.log("Mise à jour du client:", selectedClient);
        console.log("URL d'endpoint:", `/operateur/clients/${selectedClient._id}`);
        
        // Préparation des données pour l'API en s'assurant que les formats sont corrects
        const clientData = {
          ...selectedClient,
          // S'assurer que les champs optionnels ne sont pas envoyés comme chaînes vides
          adresse: selectedClient.adresse?.trim() || undefined,
          telephone: selectedClient.telephone?.trim() || undefined,
          dateNaissance: selectedClient.dateNaissance?.trim() || undefined,
          numeroDocument: selectedClient.numeroDocument?.trim() || undefined,
          notes: selectedClient.notes?.trim() || undefined,
        };
        
        console.log("Données formatées pour l'API:", clientData);
        
        try {
          response = await apiService.updateOperatorClient(selectedClient._id, clientData);
          console.log("Mise à jour réussie, réponse:", response);
        } catch (updateError) {
          console.error("Erreur détaillée lors de la mise à jour:", updateError);
          throw updateError;
        }
      } else {
        // Création d'un nouveau client
        console.log("Création d'un nouveau client:", selectedClient);
        
        // Préparation des données pour l'API
        const payload = { 
          ...selectedClient,
          // S'assurer que les champs optionnels ne sont pas envoyés comme chaînes vides
          adresse: selectedClient.adresse?.trim() || undefined,
          telephone: selectedClient.telephone?.trim() || undefined,
          dateNaissance: selectedClient.dateNaissance?.trim() || undefined,
          numeroDocument: selectedClient.numeroDocument?.trim() || undefined,
          notes: selectedClient.notes?.trim() || undefined,
        };
        
        // @ts-ignore - Ignorer l'erreur TypeScript pour la suppression de propriété
        delete payload._id; // Supprimer l'_id vide pour éviter les erreurs
        
        console.log("Données formatées pour création:", payload);
        
        try {
          response = await apiService.createOperatorClient(payload);
          console.log("Création réussie, réponse:", response);
        } catch (createError) {
          console.error("Erreur détaillée lors de la création:", createError);
          throw createError;
        }
      }
      
      console.log("Réponse API:", response);
      
      if ((response as any).success) {
        // Rafraîchir la liste des clients
        const clientsRes = await apiService.getOperatorClients();
        setClients((clientsRes as any)?.data || []);
        
        // Notification de succès
        alert(selectedClient._id ? "Client mis à jour avec succès" : "Client créé avec succès");
      } else {
        const message = (response as any)?.message || "Erreur lors de l'opération";
        alert(message);
      }
    } catch (err: any) {
      console.error("Erreur lors de la sauvegarde du client:", err);
      alert(err?.message || "Erreur lors de la sauvegarde du client");
    }
    
    // Fermer la boîte de dialogue et réinitialiser le client sélectionné
    setIsDialogOpen(false);
    setSelectedClient(null);
  };

  // Function to toggle expanded client cards
  const toggleClientExpanded = (clientId: string) => {
    setExpandedClients(prev => ({
      ...prev,
      [clientId]: !prev[clientId]
    }));
  };

 

  const getStatutBadge = (statut: Client['statut']) => {
    switch (statut) {
      case 'actif':
        return <Badge className="bg-green-100 text-green-800 border border-green-200">Actif</Badge>;
      case 'inactif':
        return <Badge className="bg-gray-100 text-gray-800 border border-gray-200">Inactif</Badge>;
      case 'suspendu':
        return <Badge className="bg-red-100 text-red-800 border border-red-200">Suspendu</Badge>;
      default:
        return <Badge variant="outline">{statut}</Badge>;
    }
  };

 

  const exportClients = () => {
    try {
      // Créer un nouveau document PDF
      const doc = new jsPDF();
      
      // Ajouter le titre et la date
      const today = new Date();
      const formattedDate = today.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      
      doc.setFontSize(18);
      doc.text('Liste des clients', 105, 15, { align: 'center' });
      
      doc.setFontSize(12);
      doc.text(`Généré le: ${formattedDate}`, 105, 25, { align: 'center' });
      
      // Préparer les données pour le tableau
      const tableData = filteredClients.map(client => [
        client.nom,
        client.prenom,
        client.email,
        client.telephone || '',
        client.statut === 'actif' ? 'Actif' : 
          client.statut === 'inactif' ? 'Inactif' : 'Suspendu',
        client.nombreRdv.toString(),
        client.dateInscription ? new Date(client.dateInscription).toLocaleDateString('fr-FR') : ''
      ]);
      
      // Générer le tableau avec autoTable
      autoTable(doc, {
        startY: 35,
        head: [['Nom', 'Prénom', 'Email', 'Téléphone', 'Statut', 'Nombre RDV', 'Date inscription']],
        body: tableData,
        theme: 'striped',
        headStyles: {
          fillColor: [59, 130, 246], // Bleu
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        styles: {
          fontSize: 10,
          cellPadding: 3
        },
        columnStyles: {
          0: { cellWidth: 25 }, // Nom
          1: { cellWidth: 25 }, // Prénom
          2: { cellWidth: 45 }, // Email
          3: { cellWidth: 25 }, // Téléphone
          4: { cellWidth: 20 }, // Statut
          5: { cellWidth: 20 }, // Nombre RDV
          6: { cellWidth: 25 }  // Date inscription
        }
      });
      
      // Ajouter le pied de page avec le nombre total de clients
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.text(`Page ${i} sur ${pageCount}`, 105, 285, { align: 'center' });
        doc.text(`Total: ${filteredClients.length} clients`, 20, 285);
        doc.text('© APLanning', 180, 285);
      }
      
      // Télécharger le PDF
      doc.save(`APLanning_Clients_${today.toISOString().split('T')[0]}.pdf`);
      
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error);
      alert('Une erreur est survenue lors de la génération du PDF.');
    }
  };

  return (
  <div className="container mx-auto py-4 sm:py-6 px-2 sm:px-4 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-2 sm:gap-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Gestion des clients</h1>
          <p className="text-gray-600">Gérez votre base de données clients et leur historique</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button variant="outline" onClick={exportClients} className="w-full sm:w-auto">
            <Download className="mr-2 h-4 w-4" />
            Exporter
          </Button>
          <Button onClick={createNewClient} className="w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            Nouveau client
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="liste">Liste des clients</TabsTrigger>
          <TabsTrigger value="statistiques">Statistiques</TabsTrigger>
        </TabsList>

        <TabsContent value="liste" className="space-y-2 sm:space-y-4">
          {/* Filtres et recherche */}
          <Card>
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex flex-col md:flex-row gap-2 sm:gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Rechercher par nom, prénom ou email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filtrer par statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tous">Tous les statuts</SelectItem>
                    <SelectItem value="actif">Actif</SelectItem>
                    <SelectItem value="inactif">Inactif</SelectItem>
                    <SelectItem value="suspendu">Suspendu</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" className="w-full sm:w-auto">
                  <Filter className="mr-2 h-4 w-4" />
                  Plus de filtres
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Liste des clients */}
          <Card>
            <CardHeader>
              <CardTitle>{filteredClients.length} {filteredClients.length > 1 ? 'clients trouvés' : 'client trouvé'}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 sm:space-y-4 max-h-[calc(100vh-20rem)] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-blue-200 scrollbar-track-transparent">
                {filteredClients.map((client, idx) => (
                  <div key={client._id || client.id || `client-${idx}`} className="border rounded-lg p-2 sm:p-4 hover:bg-gray-50 transition-colors duration-150 shadow-sm">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                          <h3 className="font-semibold text-base sm:text-lg">
                            {client.prenom} {client.nom}
                          </h3>
                          {getStatutBadge(client.statut)}
                        </div>
                        
                        <div className="flex flex-col md:grid md:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{client.email}</span>
                          </div>
                          {client.telephone && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 flex-shrink-0" />
                              <span>{client.telephone}</span>
                            </div>
                          )}
                          {client.typeDocument && client.numeroDocument ? (
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 flex-shrink-0" />
                              <span>{client.typeDocument.toUpperCase()} - {client.numeroDocument}</span>
                            </div>
                          ) : null}
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 flex-shrink-0" />
                            <span className="font-medium">
                              {client.nombreRdv > 0 ? (
                                <>{client.nombreRdv} <span className="text-blue-600">RDV</span></>
                              ) : (
                                <span className="text-gray-500">Aucun RDV</span>
                              )}
                            </span>
                          </div>
                        </div>
                        
                        {client.adresse && (
                          <div className="flex items-center gap-2 mt-2 text-xs sm:text-sm text-gray-500">
                            <MapPin className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{client.adresse}</span>
                          </div>
                        )}
                        
                        {client.dateNaissance && (
                          <div className="flex items-center gap-2 mt-2 text-xs sm:text-sm text-gray-500">
                            <Calendar className="h-4 w-4 flex-shrink-0" />
                            <span>Né(e) le {formatDateForDisplay(client.dateNaissance)}</span>
                          </div>
                        )}
                        
                        {client.dateInscription && (
                          <div className="flex items-center gap-2 mt-2 text-xs sm:text-sm text-gray-500">
                            <Calendar className="h-4 w-4 flex-shrink-0" />
                            <span>Inscrit(e) le {formatDateForDisplay(client.dateInscription.toString())}</span>
                          </div>
                        )}
                        
                        {client.dernierRdv && (
                          <div className="flex items-center gap-2 mt-2 text-xs sm:text-sm text-gray-500">
                            <Calendar className="h-4 w-4 flex-shrink-0 text-blue-500" />
                            <span>Dernier RDV: {formatDateForDisplay(client.dernierRdv)}</span>
                          </div>
                        )}
                        
                        {client.notes && (
                          <div className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600 bg-gray-50 p-2 rounded">
                            {client.notes}
                          </div>
                        )}
                        
                        {expandedClients[client._id] && (
                          <div className="mt-4 p-3 bg-blue-50 rounded-md border border-blue-100">
                            <h4 className="font-medium text-sm text-blue-700 mb-2">Informations détaillées</h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                              <div>
                                <p className="text-gray-500 text-xs">Identifiant</p>
                                <p className="text-gray-700">{client._id || 'N/A'}</p>
                              </div>
                              
                              {client.email && (
                                <div>
                                  <p className="text-gray-500 text-xs">Email</p>
                                  <p className="text-gray-700">{client.email}</p>
                                </div>
                              )}
                              
                              {client.telephone && (
                                <div>
                                  <p className="text-gray-500 text-xs">Téléphone</p>
                                  <p className="text-gray-700">{client.telephone}</p>
                                </div>
                              )}
                              
                              {client.adresse && (
                                <div>
                                  <p className="text-gray-500 text-xs">Adresse</p>
                                  <p className="text-gray-700">{client.adresse}</p>
                                </div>
                              )}
                              
                              {client.dateNaissance && (
                                <div>
                                  <p className="text-gray-500 text-xs">Date de naissance</p>
                                  <p className="text-gray-700">{formatDateForDisplay(client.dateNaissance)}</p>
                                </div>
                              )}
                              
                              {client.typeDocument && client.numeroDocument && (
                                <div>
                                  <p className="text-gray-500 text-xs">Document d'identité</p>
                                  <p className="text-gray-700">{client.typeDocument.toUpperCase()} - {client.numeroDocument}</p>
                                </div>
                              )}
                              
                              {client.dateInscription && (
                                <div>
                                  <p className="text-gray-500 text-xs">Date d'inscription</p>
                                  <p className="text-gray-700">{formatDateForDisplay(client.dateInscription.toString())}</p>
                                </div>
                              )}
                              
                              {client.dernierRdv && (
                                <div>
                                  <p className="text-gray-500 text-xs">Dernier rendez-vous</p>
                                  <p className="text-gray-700">{formatDateForDisplay(client.dernierRdv)}</p>
                                </div>
                              )}
                              
                              <div>
                                <p className="text-gray-500 text-xs">Nombre de rendez-vous</p>
                                <p className="text-gray-700">{client.nombreRdv || 0}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1.5 ml-0 sm:ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 w-8 p-0"
                          title="Voir les détails"
                          onClick={() => {
                            selectClient(client, 'view').catch(err => {
                              console.error("Erreur lors de l'affichage des détails:", err);
                              alert("Impossible d'afficher les détails du client");
                            });
                          }}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button 
                          size="sm"
                          variant="outline"
                          className="h-8 w-8 p-0"
                          title="Développer les détails"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleClientExpanded(client._id);
                          }}
                        >
                          {expandedClients[client._id] ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </Button>
                        <Button 
                          size="sm"
                          variant="outline"
                          className="h-8 w-8 p-0"
                          title="Modifier le client"
                          onClick={() => {
                            selectClient(client, 'edit').catch(err => {
                              console.error("Erreur lors de la modification:", err);
                              alert("Impossible de charger les données du client pour modification");
                            });
                          }}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 w-8 p-0"
                          title="Supprimer le client"
                          onClick={async () => {
                            try {
                              console.log('Suppression demandée pour le client:', client);
                              alert('Suppression demandée pour le client: ' + client.nom + ' ' + client.prenom);
                              if (!client._id) return;
                              const res = await apiService.deleteOperatorClient(client._id);
                              let message = 'Suppression effectuée';
                              let success = false;
                              if (typeof res === 'object' && res !== null) {
                                message = (res as any).message || message;
                                success = !!(res as any).success;
                              } else if (typeof res === 'string') {
                                message = res;
                              }
                              if (success || message.includes('supprimé')) {
                                const clientsRes = await apiService.getOperatorClients();
                                setClients((clientsRes as any)?.data || []);
                                alert('Client supprimé: ' + client.nom + ' ' + client.prenom);
                              } else {
                                alert(message);
                              }
                            } catch (err: any) {
                              alert(err?.message || 'Erreur lors de la suppression du client');
                            }
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="statistiques" className="space-y-2 sm:space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Total Clients</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold">{clients.length}</div>
                <p className="text-xs text-muted-foreground">
                  +{clients.filter(c => new Date(c.dateInscription) > new Date(Date.now() - 30*24*60*60*1000)).length} ce mois
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Clients Actifs</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold">
                  {clients.filter(c => c.statut === 'actif').length}
                </div>
                <p className="text-xs text-muted-foreground">
                  {Math.round((clients.filter(c => c.statut === 'actif').length / clients.length) * 100)}% du total
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">RDV Moyen</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold">
                  {clients.length > 0 ? Math.round(clients.reduce((acc, c) => acc + (c.nombreRdv || 0), 0) / clients.length) : 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  RDV par client
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xs sm:text-sm">Répartition par type de document</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 sm:space-y-4">
                {(['passeport', 'cni', 'visa', 'autre'] as const).map(type => {
                  const count = clients.filter(c => c.typeDocument === type).length;
                  const percentage = clients.length > 0 ? (count / clients.length) * 100 : 0;
                  
                  return (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-blue-500 rounded"></div>
                        <span className="text-xs sm:text-sm capitalize">{type}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-24 sm:w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{width: `${percentage}%`}}
                          ></div>
                        </div>
                        <span className="text-xs sm:text-sm font-medium w-8">{count}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog pour créer/éditer un client */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === 'create' ? 'Nouveau client' : 
               dialogMode === 'edit' ? 'Modifier le client' : 
               'Détails du client'}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === 'view' ? 'Informations du client.' : 'Saisissez les informations du client.'}
            </DialogDescription>
          </DialogHeader>
          
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                <p>Chargement des données...</p>
              </div>
            </div>
          ) : selectedClient && (
            <div className="grid gap-2 sm:gap-4 py-2 sm:py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                <div>
                  <Label htmlFor="prenom">Prénom</Label>
                  <Input
                    id="prenom"
                    value={selectedClient.prenom}
                    onChange={(e) => setSelectedClient({...selectedClient, prenom: e.target.value})}
                    readOnly={dialogMode === 'view'}
                  />
                </div>
                <div>
                  <Label htmlFor="nom">Nom</Label>
                  <Input
                    id="nom"
                    value={selectedClient.nom}
                    onChange={(e) => setSelectedClient({...selectedClient, nom: e.target.value})}
                    readOnly={dialogMode === 'view'}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={selectedClient.email}
                  onChange={(e) => setSelectedClient({...selectedClient, email: e.target.value})}
                  readOnly={dialogMode === 'view'}
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                <div>
                  <Label htmlFor="telephone">Téléphone</Label>
                  <Input
                    id="telephone"
                    value={selectedClient.telephone}
                    onChange={(e) => setSelectedClient({...selectedClient, telephone: e.target.value})}
                    readOnly={dialogMode === 'view'}
                  />
                </div>
                <div>
                  <Label htmlFor="dateNaissance">Date de naissance <span className="text-xs text-gray-500">(optionnel)</span></Label>
                  <Input
                    id="dateNaissance"
                    type="date"
                    value={selectedClient.dateNaissance || ''}
                    onChange={(e) => setSelectedClient({...selectedClient, dateNaissance: e.target.value})}
                    readOnly={dialogMode === 'view'}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="adresse">Adresse <span className="text-xs text-gray-500">(optionnel)</span></Label>
                <Textarea
                  id="adresse"
                  value={selectedClient.adresse || ''}
                  onChange={(e) => setSelectedClient({...selectedClient, adresse: e.target.value})}
                  placeholder="Ex: 123 Rue Principale, 1000 Bruxelles, Belgique"
                  readOnly={dialogMode === 'view'}
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                <div>
                  <Label htmlFor="typeDocument">Type de document</Label>
                  <Select 
                    value={selectedClient.typeDocument} 
                    onValueChange={(value: Client['typeDocument']) => setSelectedClient({...selectedClient, typeDocument: value})}
                    disabled={dialogMode === 'view'}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="passeport">Passeport</SelectItem>
                      <SelectItem value="cni">CNI</SelectItem>
                      <SelectItem value="visa">Visa</SelectItem>
                      <SelectItem value="autre">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="numeroDocument">Numéro de document</Label>
                  <Input
                    id="numeroDocument"
                    value={selectedClient.numeroDocument}
                    onChange={(e) => setSelectedClient({...selectedClient, numeroDocument: e.target.value})}
                    readOnly={dialogMode === 'view'}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="statut">Statut</Label>
                <Select 
                  value={selectedClient.statut} 
                  onValueChange={(value: Client['statut']) => setSelectedClient({...selectedClient, statut: value})}
                  disabled={dialogMode === 'view'}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="actif">Actif</SelectItem>
                    <SelectItem value="inactif">Inactif</SelectItem>
                    <SelectItem value="suspendu">Suspendu</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={selectedClient.notes}
                  onChange={(e) => setSelectedClient({...selectedClient, notes: e.target.value})}
                  placeholder="Notes internes sur le client..."
                  readOnly={dialogMode === 'view'}
                />
              </div>
            </div>
          )}
          
          {!isLoading && (
            <>
              {dialogMode !== 'view' && (
                <DialogFooter>
                  <Button type="submit" onClick={saveClient}>
                    Sauvegarder
                  </Button>
                </DialogFooter>
              )}
              {dialogMode === 'view' && (
                <DialogFooter>
                  <Button onClick={() => setIsDialogOpen(false)}>
                    Fermer
                  </Button>
                </DialogFooter>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
