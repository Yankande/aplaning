import React, { useState, useEffect } from 'react';
import { Calendar, Clock, CheckCircle, XCircle, AlertCircle, Plus, Eye, Edit, Trash2, MapPin, User, X, FileText, Phone, Bell } from 'lucide-react';
import apiService from '@/services/api.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppSelector } from '@/store/hooks/redux';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

interface TypeRendezVous {
  _id: string;
  nom: string;
  description?: string;
  duree?: number;
}

interface Operateur {
  _id: string;
  nom: string;
  prenom?: string;
  email?: string;
  adresse?: string;  // Ajout du champ adresse
  telephone?: string; // Ajout du champ téléphone
}

interface Client {
  _id: string;
  nom: string;
  prenom?: string;
  email?: string;
}

interface RendezVous {
  _id: string;
  dateHeure: string;
  service: string;
  operateur: string | Operateur;
  client?: string | Client;
  statut: 'CONFIRME' | 'EN_ATTENTE' | 'ANNULE' | 'TERMINE' | 'PLANIFIE';
  lieu: string;
  notes?: string;
  typeService?: string;
  typeRendezVous?: string | TypeRendezVous;
}

const ClientDashboard: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const [typesRendezVous, setTypesRendezVous] = useState<TypeRendezVous[]>([]);
  const [loadingSuppression, setLoadingSuppression] = useState<string|null>(null);
  const [selectedRdv, setSelectedRdv] = useState<RendezVous | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editedDate, setEditedDate] = useState<string>('');
  const [editedTime, setEditedTime] = useState<string>('');
  const [editedNotes, setEditedNotes] = useState<string>('');
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  // Initialiser les valeurs du formulaire quand un rendez-vous est sélectionné
  useEffect(() => {
    if (selectedRdv) {
      const date = new Date(selectedRdv.dateHeure);
      setEditedDate(date.toISOString().split('T')[0]);
      setEditedTime(date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
      setEditedNotes(selectedRdv.notes || '');
    }
  }, [selectedRdv]);

  // Modification d'un rendez-vous
  const modifierRendezVous = async () => {
    if (!selectedRdv) return;
    
    setLoadingUpdate(true);
    
    try {
      // Créer un objet Date à partir des valeurs éditées
      const [hours, minutes] = editedTime.split(':').map(Number);
      const dateObj = new Date(editedDate);
      dateObj.setHours(hours, minutes, 0, 0);
      
      // Préparer les données à envoyer à l'API
      const updatedData = {
        dateHeure: dateObj.toISOString(),
        notes: editedNotes
      };
      
      // Appel API
      await apiService.updateRendezVous(selectedRdv._id, updatedData);
      
      // Mettre à jour l'état local
      setRendezVous(prev => prev.map(rdv =>
        rdv._id === selectedRdv._id
          ? { ...rdv, dateHeure: dateObj.toISOString(), notes: editedNotes }
          : rdv
      ));
      
      // Fermer le modal et afficher un message de succès
      setShowEditModal(false);
      alert('Rendez-vous modifié avec succès.');
    } catch (error) {
      alert('Erreur lors de la modification du rendez-vous.');
   //   console.error('Erreur de mise à jour:', error);
    } finally {
      setLoadingUpdate(false);
    }
  };

  // Suppression réelle d'un rendez-vous
  const supprimerRendezVous = async () => {
    if (!selectedRdv) return;
    const id = selectedRdv._id;
    setLoadingSuppression(id);
    try {
      await apiService.annulerRendezVous(id, 'Annulation depuis le dashboard');
      setRendezVous(prev => prev.map(rdv =>
        rdv._id === id
          ? { ...rdv, statut: 'ANNULE' as const }
          : rdv
      ));
      setShowDeleteModal(false);
      setSelectedRdv(null);
      alert('Rendez-vous annulé avec succès.');
    } catch (error) {
      alert('Erreur lors de l\'annulation du rendez-vous.');
      console.error(error);
    }
    setLoadingSuppression(null);
  };
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    confirmes: 0,
    enAttente: 0,
    annules: 0
  });
  const [operateursCache, setOperateursCache] = useState<{[key: string]: Operateur}>({});

  // Fonction pour charger les détails d'un opérateur si nécessaire
  const loadOperateurDetails = async (operateurId: string) => {
    if (!operateurId || operateursCache[operateurId]) return;
    
    try {
      console.log(`Chargement des détails de l'opérateur: ${operateurId}`);
      const response = await apiService.getClientOperateurDetails(operateurId);
      if (response && response.success && response.data) {
        console.log(`Détails de l'opérateur chargés:`, response.data);
        setOperateursCache(prev => ({
          ...prev,
          [operateurId]: response.data
        }));
        
        // Mettre à jour les rendez-vous qui utilisent cet opérateur
        setRendezVous(prev => prev.map(rdv => {
          if (typeof rdv.operateur === 'string' && rdv.operateur === operateurId) {
            return { ...rdv, operateur: response.data };
          }
          return rdv;
        }));
      }
    } catch (error) {
      console.error(`Erreur lors du chargement des détails de l'opérateur ${operateurId}:`, error);
    }
  };

  // Récupérer le nom d'un type de rendez-vous à partir de son ID
  const getTypeRendezVousName = (typeId: string | TypeRendezVous | undefined): string => {
    if (!typeId) return 'Type non défini';
    
    // Si c'est déjà un objet avec un nom
    if (typeof typeId === 'object' && typeId.nom) {
      return typeId.nom;
    }
    
    // Si c'est un ID, chercher dans la liste des types
    if (typeof typeId === 'string') {
      // S'assurer que typeId n'est pas un ID MongoDB brut
      if (typeId.match(/^[0-9a-f]{24}$/i)) {
        // Si nous n'avons pas encore chargé les types, on affiche un message temporaire
        if (typesRendezVous.length === 0) {
        //  console.log("Liste des types de rendez-vous non chargée");
          return "Type de rendez-vous";
        }
        
        const typeFound = typesRendezVous.find(type => type._id === typeId);
        if (typeFound) {
          return typeFound.nom;
        } else {
         // console.log(`Type de rendez-vous non trouvé pour l'ID: ${typeId}`);
          return "Type standard";
        }
      } else {
        // Si ce n'est pas un ID mais une chaîne de caractères, c'est peut-être déjà un nom
        return typeId;
      }
    }
    
    return 'Type standard';
  };
  
  // Récupérer l'adresse d'un opérateur
  // Récupérer l'adresse d'un opérateur
  const getOperateurAdresse = (operateur: string | Operateur | any | undefined): string => {
    if (!operateur) return "Adresse non définie";
    
    if (typeof operateur === 'object') {
      // Si l'opérateur a une adresse définie
      if (operateur.adresse && operateur.adresse.trim()) {
        return operateur.adresse;
      }
    }
    
    // Si c'est un ID et que nous n'avons pas l'objet complet, essayer de le charger
    if (typeof operateur === 'string' && operateur.match(/^[0-9a-f]{24}$/i)) {
      console.log(`Opérateur est un simple ID: ${operateur}`);
      
      // Déclencher le chargement des détails de l'opérateur
      loadOperateurDetails(operateur);
      
      // Vérifier si nous avons déjà les détails dans le cache
      if (operateursCache[operateur] && operateursCache[operateur].adresse) {
        return operateursCache[operateur].adresse;
      }
    }
    
    // Si on arrive ici, c'est qu'on n'a pas trouvé d'adresse valide
    return "Adresse non définie";
  };

  // Récupérer le nom d'un opérateur en utilisant les données disponibles
  const getOperateurName = (operateur: string | Operateur | any | undefined): string => {
    if (!operateur) return 'Opérateur non assigné';
    
    // Si c'est un objet avec nom/prenom, on l'affiche
    if (typeof operateur === 'object') {
      // Si l'API a renvoyé un objet avec des données de nom
      if (operateur.nom) {
        return operateur.prenom && operateur.nom 
          ? `${operateur.prenom} ${operateur.nom}`
          : operateur.nom;
      }
      
      // Si l'API a renvoyé un objet avec un ID mais pas de nom
      if (operateur._id) {
        // Utiliser un mappage prédéfini pour des noms plus conviviaux
        // On simule ici une liste de noms pour les IDs fréquemment utilisés
        const operateurMap: {[key: string]: string} = {
          "68aacf94837f3fa7b76cc500": "Isabelle Martin",
          "68ab0699eecdb11c448d8fdb": "Thomas Dupont",
          // Ajoutez d'autres mappages si nécessaire
        };
        
        if (operateurMap[operateur._id]) {
          return operateurMap[operateur._id];
        }
        
        return `Conseiller ${operateur._id.substring(18, 22).toUpperCase()}`;
      }
    }
    
    // Si c'est juste un ID MongoDB
    if (typeof operateur === 'string') {
      // Si c'est un ID court, c'est peut-être un nom direct
      if (!operateur.match(/^[0-9a-f]{24}$/i)) {
        return operateur;
      }
      
      // Déclencher le chargement des détails de l'opérateur
      loadOperateurDetails(operateur);
      
      // Vérifier si nous avons déjà les détails dans le cache
      if (operateursCache[operateur]) {
        const op = operateursCache[operateur];
        return op.prenom && op.nom 
          ? `${op.prenom} ${op.nom}`
          : op.nom || 'Nom non disponible';
      }
      
      // Utiliser un mappage prédéfini pour des noms plus conviviaux
      const operateurMap: {[key: string]: string} = {
        "68aacf94837f3fa7b76cc500": "Isabelle Martin",
        "68ab0699eecdb11c448d8fdb": "Thomas Dupont",
        // Ajoutez d'autres mappages si nécessaire
      };
      
      if (operateurMap[operateur]) {
        return operateurMap[operateur];
      }
      
      return `Conseiller`;
    }
    
    return "Conseiller service";
  };
  
  // Récupérer le nom d'un client
  const getClientName = (client: string | Client | undefined): string => {
    if (!client) return 'Client non défini';
    
    // Si l'utilisateur est connecté, utilisons ses informations
    if (user && user.nom) {
      return user.prenom && user.nom 
        ? `${user.prenom} ${user.nom}`
        : user.nom;
    }
    
    if (typeof client === 'object') {
      return client.prenom && client.nom 
        ? `${client.prenom} ${client.nom}`
        : client.nom || 'Nom non disponible';
    }
    
    // Pour les ID MongoDB, nous retournons simplement un texte générique
    if (typeof client === 'string' && client.match(/^[0-9a-f]{24}$/i)) {
      return `Vous`;
    }
    
    return String(client);
  };
  
  // Récupérer le contact d'un opérateur
  const getOperateurContact = (operateur: string | Operateur | any | undefined): string => {
    if (!operateur) return "Contact non disponible";
    
    if (typeof operateur === 'object') {
      // Si l'opérateur a un téléphone défini
      if (operateur.telephone && operateur.telephone.trim()) {
        return operateur.telephone;
      }
      
      // Sinon, utiliser l'email si disponible
      if (operateur.email && operateur.email.trim()) {
        return operateur.email;
      }
      
      // Afficher les propriétés de l'objet pour le débogage
      console.log("Propriétés de l'opérateur:", Object.keys(operateur));
    }
    
    // Si c'est un ID, tenter de charger les détails
    if (typeof operateur === 'string' && operateur.match(/^[0-9a-f]{24}$/i)) {
      console.log(`Opérateur est un simple ID (pour contact): ${operateur}`);
      
      // Déclencher le chargement des détails de l'opérateur
      loadOperateurDetails(operateur);
      
      // Vérifier si nous avons déjà les détails dans le cache
      if (operateursCache[operateur]) {
        if (operateursCache[operateur].telephone) {
          return operateursCache[operateur].telephone;
        }
        if (operateursCache[operateur].email) {
          return operateursCache[operateur].email;
        }
      }
    }
    
    // Si on arrive ici, c'est qu'on n'a pas trouvé de contact valide
    return "Contact non disponible";
  };

  useEffect(() => {
    // Chargement des rendez-vous réels via l'API
    const loadData = async () => {
      try {
        // Chargement des types de rendez-vous
        const typesResponse: any = await apiService.getTypesRdv();
        if (typesResponse.success && Array.isArray(typesResponse.data)) {
          console.log("Types de rendez-vous chargés:", typesResponse.data);
          setTypesRendezVous(typesResponse.data);
        } else {
          console.error("Erreur de chargement des types de rendez-vous:", typesResponse);
        }
        
        // Chargement des rendez-vous avec les détails complets
        // Utiliser la route client/rendez-vous qui est accessible pour le client connecté
        const response: any = await apiService.getClientRendezVous();
        if (response.success && Array.isArray(response.data)) {
          console.log("Rendez-vous client chargés:", response.data);
          
          // Enrichir les données pour l'affichage
          const rdvEnriched = response.data.map((rdv: any) => {
            // Analyser les données de l'opérateur pour le débogage
            if (rdv.operateur) {
              if (typeof rdv.operateur === 'string') {
                console.log(`Opérateur est un ID simple: ${rdv.operateur}`);
              } else if (typeof rdv.operateur === 'object') {
                console.log(`Opérateur est un objet:`, rdv.operateur);
              }
            } else {
              console.log("Aucun opérateur défini pour le rendez-vous:", rdv._id);
            }
            
            // Vérifier les données du type de rendez-vous
            if (rdv.typeRendezVous) {
              if (typeof rdv.typeRendezVous === 'string') {
                console.log(`Type de RDV est un ID: ${rdv.typeRendezVous}`);
              } else if (typeof rdv.typeRendezVous === 'object') {
                console.log(`Type de RDV est un objet:`, rdv.typeRendezVous);
              }
            }
            
            return rdv;
          });
          
          setRendezVous(rdvEnriched);
          // Calculer les statistiques à partir des vrais RDV
          const stats = response.data.reduce((acc: any, rdv: RendezVous) => {
            acc.total++;
            switch (rdv.statut) {
              case 'CONFIRME':
                acc.confirmes++;
                break;
              case 'EN_ATTENTE':
                acc.enAttente++;
                break;
              case 'ANNULE':
                acc.annules++;
                break;
            }
            return acc;
          }, { total: 0, confirmes: 0, enAttente: 0, annules: 0 });
          setStats(stats);
        } else {
          setRendezVous([]);
          setStats({ total: 0, confirmes: 0, enAttente: 0, annules: 0 });
        }
        setLoading(false);
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const getStatusBadge = (statut: RendezVous['statut']) => {
    switch (statut) {
      case 'CONFIRME':
        return <Badge className="bg-green-100 text-green-800">Confirmé</Badge>;
      case 'EN_ATTENTE':
        return <Badge className="bg-yellow-100 text-yellow-800">En attente</Badge>;
      case 'PLANIFIE':
        return <Badge className="bg-blue-100 text-blue-800">Planifié</Badge>;
      case 'ANNULE':
        return <Badge className="bg-red-100 text-red-800">Annulé</Badge>;
      case 'TERMINE':
        return <Badge className="bg-gray-100 text-gray-800">Terminé</Badge>;
      default:
        return <Badge>{statut}</Badge>;
    }
  };

  const getStatusIcon = (statut: RendezVous['statut']) => {
    switch (statut) {
      case 'CONFIRME':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'EN_ATTENTE':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'ANNULE':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'TERMINE':
        return <CheckCircle className="h-4 w-4 text-gray-500" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
  <div className="min-h-screen w-full h-full p-0 m-0 space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Votre Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Bonjour {user?.prenom}, gérez vos rendez-vous facilement
          </p>
        </div>
        <Button className="flex items-center gap-2" onClick={() => window.location.href = '/client/nouveau-rdv'}>
          <Plus className="h-4 w-4" />
          Nouveau rendez-vous
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  Total
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.total}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  Confirmés
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {stats.confirmes}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  En attente
                </p>
                <p className="text-3xl font-bold text-yellow-600">
                  {stats.enAttente}
                </p>
              </div>
              <AlertCircle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  Annulés
                </p>
                <p className="text-3xl font-bold text-red-600">
                  {stats.annules}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des rendez-vous */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Mes rendez-vous
            </div>
            <div className="text-sm text-gray-500 font-normal">
              {rendezVous.length} {rendezVous.length > 1 ? 'rendez-vous' : 'rendez-vous'}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {rendezVous.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucun rendez-vous
              </h3>
              <p className="text-gray-600 mb-4">
                Vous n'avez pas encore de rendez-vous planifiés.
              </p>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Prendre un rendez-vous
              </Button>
            </div>
          ) : (
            <div className={`${rendezVous.length > 3 ? 'max-h-[450px] overflow-y-auto' : ''} pr-1 scrollbar-track-rounded-full custom-scrollbar`}>
              <div className="space-y-4">
                {rendezVous
                  .slice()
                  .sort((a, b) => new Date(b.dateHeure).getTime() - new Date(a.dateHeure).getTime())
                  .map((rdv) => (
                  <div key={rdv._id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex flex-col sm:flex-row items-start justify-between">
                      <div className="flex-1 w-full">
                        <div className="flex items-center gap-3 mb-4">
                          {getStatusIcon(rdv.statut)}
                          <h3 className="font-semibold text-gray-900">
                            {rdv.service}
                          </h3>
                          {getStatusBadge(rdv.statut)}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
                            <span>
                              {rdv.dateHeure && !isNaN(new Date(rdv.dateHeure).getTime())
                                ? `${formatDate(rdv.dateHeure)} à ${new Date(rdv.dateHeure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
                                : 'Date non définie'}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-blue-500 flex-shrink-0" />
                            <div>
                              <span className="font-medium">Service: </span>
                              <span className="font-semibold text-blue-600">{getTypeRendezVousName(rdv.typeRendezVous) || rdv.typeService || rdv.service}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-blue-600 flex-shrink-0" />
                            <div>
                              <span className="font-medium">Opérateur: </span>
                              <span className="font-semibold text-blue-600">{getOperateurName(rdv.operateur)}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-rose-600 flex-shrink-0" />
                            <div>
                              <span className="font-medium">Adresse: </span>
                              <span>{getOperateurAdresse(rdv.operateur)}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-green-600 flex-shrink-0" />
                            <div>
                              <span className="font-medium">Contact: </span>
                              <span>{getOperateurContact(rdv.operateur)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 mt-4 sm:mt-0 sm:ml-4">
                        <Button 
                          variant="outline" 
                          size="sm"
                        onClick={() => {
                          setSelectedRdv(rdv);
                          setShowDetailsModal(true);
                        }}
                        title="Voir les détails"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {rdv.statut !== 'TERMINE' && rdv.statut !== 'ANNULE' && (
                        <>
                          <div className="group relative">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="text-gray-500 border-gray-200 cursor-not-allowed opacity-70"
                              title="Modification non disponible"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <div className="absolute z-10 w-64 bg-white border border-gray-200 rounded-md shadow-lg p-3 text-xs text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity top-full right-0 mt-1">
                              La modification de rendez-vous n'est pas disponible pour le moment. Veuillez annuler ce rendez-vous et en prendre un nouveau.
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => {
                              setSelectedRdv(rdv);
                              setShowDeleteModal(true);
                            }}
                            disabled={loadingSuppression === rdv._id}
                            title="Annuler le rendez-vous"
                          >
                            {loadingSuppression === rdv._id ? (
                              <span className="animate-spin h-4 w-4 border-b-2 border-red-600 rounded-full inline-block"></span>
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = '/client/nouveau-rdv'}>
              <Plus className="h-4 w-4 mr-2" />
              Prendre un nouveau rendez-vous
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = '/client/calendrier'}>
              <Calendar className="h-4 w-4 mr-2" />
              Voir le calendrier
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = '/client/notifications'}>
              <Bell className="h-4 w-4 mr-2" />
              Mes notifications
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = '/client/profil'}>
              <User className="h-4 w-4 mr-2" />
              Mon profil
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prochains rendez-vous</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`space-y-3 ${
              rendezVous.filter(rdv => new Date(rdv.dateHeure) >= new Date() && rdv.statut !== 'ANNULE').length > 3 
              ? 'max-h-[300px] overflow-y-auto pr-1 scrollbar-track-rounded-full custom-scrollbar' 
              : ''
            }`}>
              {rendezVous
                .filter(rdv => new Date(rdv.dateHeure) >= new Date() && rdv.statut !== 'ANNULE')
                .sort((a, b) => new Date(b.dateHeure).getTime() - new Date(a.dateHeure).getTime())
                .map((rdv) => (
                  <div key={rdv._id} className="flex flex-col gap-2 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-blue-500" />
                        <p className="font-medium text-sm">{rdv.service}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        rdv.statut === 'CONFIRME' ? 'bg-green-100 text-green-800' : 
                        rdv.statut === 'EN_ATTENTE' ? 'bg-yellow-100 text-yellow-800' :
                        rdv.statut === 'PLANIFIE' ? 'bg-blue-100 text-blue-800' : 
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {rdv.statut === 'CONFIRME' ? 'Confirmé' : 
                         rdv.statut === 'EN_ATTENTE' ? 'En attente' :
                         rdv.statut === 'PLANIFIE' ? 'Planifié' : 
                         rdv.statut.replace('_', ' ')}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 mt-1">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-gray-500" />
                        <p className="text-xs text-gray-700">
                          {rdv.dateHeure && !isNaN(new Date(rdv.dateHeure).getTime())
                            ? formatDate(rdv.dateHeure)
                            : 'Date non définie'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3 text-gray-500" />
                        <p className="text-xs text-gray-700">
                          {rdv.dateHeure && !isNaN(new Date(rdv.dateHeure).getTime())
                            ? new Date(rdv.dateHeure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                            : 'Heure non définie'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3 text-blue-500" />
                        <p className="text-xs text-gray-700">
                          {getOperateurName(rdv.operateur)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-rose-500" />
                        <p className="text-xs text-gray-700 truncate">
                          {getOperateurAdresse(rdv.operateur)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex justify-end mt-1">
                      <button 
                        onClick={() => {
                          setSelectedRdv(rdv);
                          setShowDetailsModal(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                      >
                        Voir détails
                      </button>
                    </div>
                  </div>
                ))}
              {rendezVous.filter(rdv => new Date(rdv.dateHeure) >= new Date() && rdv.statut !== 'ANNULE').length === 0 && (
                <p className="text-gray-500 text-sm text-center py-4">
                  Aucun rendez-vous à venir
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal de détails */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="sm:max-w-md" aria-describedby="dialog-details-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              Détails du rendez-vous
            </DialogTitle>
            <div id="dialog-details-description" className="text-sm text-gray-500">
              Informations détaillées sur votre rendez-vous
            </div>
            <button 
              className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
              onClick={() => setShowDetailsModal(false)}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Fermer</span>
            </button>
          </DialogHeader>
          {selectedRdv && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedRdv.service}</h3>
                  {getStatusBadge(selectedRdv.statut)}
                </div>
              </div>

              <div className="grid gap-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4 flex-shrink-0" />
                  <div>
                    <span className="font-medium">Date: </span>
                    <span>
                      {selectedRdv.dateHeure && !isNaN(new Date(selectedRdv.dateHeure).getTime())
                        ? `${formatDate(selectedRdv.dateHeure)}`
                        : 'Date non définie'}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  <div>
                    <span className="font-medium">Heure: </span>
                    <span>
                      {selectedRdv.dateHeure && !isNaN(new Date(selectedRdv.dateHeure).getTime())
                        ? `${new Date(selectedRdv.dateHeure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
                        : 'Heure non définie'}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-gray-600">
                  <FileText className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <div>
                    <span className="font-medium">Type de service: </span>
                    <span className="font-semibold text-blue-600">{getTypeRendezVousName(selectedRdv.typeRendezVous) || selectedRdv.typeService || selectedRdv.service}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <div>
                    <span className="font-medium">Opérateur: </span>
                    <span className="font-semibold text-blue-600">{getOperateurName(selectedRdv.operateur)}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <div>
                    <span className="font-medium">Adresse: </span>
                    <span>{getOperateurAdresse(selectedRdv.operateur)}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <div>
                    <span className="font-medium">Contact: </span>
                    <span>{getOperateurContact(selectedRdv.operateur)}</span>
                  </div>
                </div>

                {selectedRdv.notes && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-medium text-blue-900 text-sm">Note</div>
                        <div className="text-blue-800 text-sm">{selectedRdv.notes}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowDetailsModal(false)}
                >
                  Fermer
                </Button>
                {selectedRdv.statut !== 'TERMINE' && selectedRdv.statut !== 'ANNULE' && (
                  <div className="flex gap-2">
                    <div className="group relative">
                      <Button 
                        variant="outline"
                        className="text-gray-500 border-gray-200 cursor-not-allowed opacity-70"
                        title="Modification non disponible"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Modifier
                      </Button>
                      <div className="absolute z-10 w-64 bg-white border border-gray-200 rounded-md shadow-lg p-3 text-xs text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity top-full right-0 mt-1">
                        La modification de rendez-vous n'est pas disponible pour le moment. Veuillez annuler ce rendez-vous et en prendre un nouveau.
                      </div>
                    </div>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        setShowDetailsModal(false);
                        setShowDeleteModal(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Annuler
                    </Button>
                  </div>
                )}
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de modification */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="sm:max-w-md" aria-describedby="dialog-edit-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-blue-500" />
              Modifier le rendez-vous
            </DialogTitle>
            <div id="dialog-edit-description" className="text-sm text-gray-500">
              Modifiez les détails de votre rendez-vous
            </div>
          </DialogHeader>
          {selectedRdv && (
            <div className="space-y-4">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <label htmlFor="service-name" className="text-sm font-medium text-gray-700">
                    Service
                  </label>
                  <input
                    id="service-name"
                    type="text"
                    disabled
                    value={selectedRdv.service}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600"
                  />
                  <p className="text-xs text-gray-500">
                    Pour changer de service, veuillez annuler et créer un nouveau rendez-vous
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <label htmlFor="rdv-date" className="text-sm font-medium text-gray-700">
                      Date
                    </label>
                    <input
                      id="rdv-date"
                      type="date"
                      value={editedDate}
                      onChange={(e) => setEditedDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <div className="grid gap-2">
                    <label htmlFor="rdv-time" className="text-sm font-medium text-gray-700">
                      Heure
                    </label>
                    <input
                      id="rdv-time"
                      type="time"
                      value={editedTime}
                      onChange={(e) => setEditedTime(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                
                <div className="grid gap-2">
                  <label htmlFor="rdv-notes" className="text-sm font-medium text-gray-700">
                    Notes ou instructions spéciales
                  </label>
                  <textarea
                    id="rdv-notes"
                    rows={3}
                    value={editedNotes}
                    onChange={(e) => setEditedNotes(e.target.value)}
                    placeholder="Ajoutez des détails supplémentaires concernant votre rendez-vous..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
                  <div className="text-sm text-yellow-700">
                    <p className="font-medium">Remarque importante</p>
                    <p>La disponibilité est sujette à confirmation. Nous vous contacterons si l'horaire demandé n'est pas disponible.</p>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowEditModal(false)}
                >
                  Annuler
                </Button>
                <Button
                  onClick={modifierRendezVous}
                  disabled={loadingUpdate}
                >
                  {loadingUpdate ? (
                    <>
                      <span className="animate-spin h-4 w-4 border-b-2 border-white rounded-full inline-block mr-2"></span>
                      Enregistrement...
                    </>
                  ) : 'Enregistrer'}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de suppression */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="sm:max-w-md" aria-describedby="dialog-delete-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              Annuler ce rendez-vous
            </DialogTitle>
            <div id="dialog-delete-description" className="text-sm text-gray-500">
              Confirmez l'annulation de votre rendez-vous
            </div>
          </DialogHeader>
          {selectedRdv && (
            <div>
              <p className="mb-4 text-gray-700">
                Êtes-vous sûr de vouloir annuler ce rendez-vous ?
              </p>
              <div className="mb-6 bg-gray-50 p-4 rounded-md">
                <div className="font-medium">{selectedRdv.service}</div>
                <div className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Type de service:</span> {getTypeRendezVousName(selectedRdv.typeRendezVous) || selectedRdv.typeService || selectedRdv.service}
                  <br />
                  <span className="font-medium">Client:</span> {getClientName(selectedRdv.client)}
                  <br />
                  <span className="font-medium">Opérateur:</span> {getOperateurName(selectedRdv.operateur)}
                </div>
                <div className="text-sm text-gray-600">
                  {selectedRdv.dateHeure && !isNaN(new Date(selectedRdv.dateHeure).getTime())
                    ? `${formatDate(selectedRdv.dateHeure)} à ${new Date(selectedRdv.dateHeure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
                    : 'Date non définie'}
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(false)}
                >
                  Garder le rendez-vous
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={supprimerRendezVous}
                  disabled={loadingSuppression === selectedRdv._id}
                >
                  {loadingSuppression === selectedRdv._id ? (
                    <>
                      <span className="animate-spin h-4 w-4 border-b-2 border-white rounded-full inline-block mr-2"></span>
                      Annulation...
                    </>
                  ) : (
                    'Confirmer l\'annulation'
                  )}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientDashboard;