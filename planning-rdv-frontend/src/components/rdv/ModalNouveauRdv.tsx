import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api.service';
import { notificationService } from '../../services/notificationService';
import { useToast } from '../../hooks/use-toast';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import ErrorModal from '../ui/error-modal';
import { 
  X, 
  Calendar, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  Save,
  Search,
  UserPlus
} from 'lucide-react';

interface Client {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
}

interface TypeRdv {
  _id: string;
  nom: string;
  duree: number;
  description?: string;
  actif: boolean;
}

interface NouveauRdvData {
  clientId: string;
  typeRdvId: string;
  dateRdv: string;
  heureRdv: string;
  duree: number;
  notes: string;
  statut: 'EN_ATTENTE' | 'CONFIRME';
  formulaireId?: string; // Pour stocker le formulaire associé au créneau
}

interface ModalNouveauRdvProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (rdv: any) => void;
  dateSelectionnee?: Date;
  typesRdv?: TypeRdv[];
  creneauxDisponibles?: any[];
  onTypeRdvChange?: (typeId: string) => void;
}

export const ModalNouveauRdv: React.FC<ModalNouveauRdvProps> = ({
  isOpen,
  onClose,
  onSave,
  dateSelectionnee,
  typesRdv: propTypesRdv,
  creneauxDisponibles: propCreneauxDisponibles,
  onTypeRdvChange
}) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [typesRdv, setTypesRdv] = useState<TypeRdv[]>([]);
  const [searchClient, setSearchClient] = useState('');
  const [showNewClient, setShowNewClient] = useState(false);
  const [creneauxParDate, setCreneauxParDate] = useState<Record<string, any[]>>({});
  
  // États pour le modal d'erreur
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorModalTitle, setErrorModalTitle] = useState('');
  const [errorModalMessage, setErrorModalMessage] = useState('');
  
  const [formData, setFormData] = useState<NouveauRdvData>({
    clientId: '',
    typeRdvId: '',
    dateRdv: dateSelectionnee ? dateSelectionnee.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    heureRdv: '09:00',
    duree: 30,
    notes: '',
    statut: 'CONFIRME'
  });

  const [nouveauClient, setNouveauClient] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: ''
  });

  // Charger les données initiales
  useEffect(() => {
    if (isOpen) {
      loadClients();
      loadTypesRdv();
    }
  }, [isOpen]);
  
  // Traiter les créneaux disponibles quand ils changent
  useEffect(() => {
    if (propCreneauxDisponibles && propCreneauxDisponibles.length > 0) {
      // Organiser les créneaux par date
      const parDate: Record<string, any[]> = {};
      const dates: string[] = [];
      
      propCreneauxDisponibles.forEach(creneau => {
        const dateObj = new Date(creneau.dateHeure);
        const dateStr = dateObj.toISOString().split('T')[0];
        
        if (!parDate[dateStr]) {
          parDate[dateStr] = [];
          dates.push(dateStr);
        }
        
        parDate[dateStr].push(creneau);
      });
      
      setCreneauxParDate(parDate);
      
      // Si une date est déjà sélectionnée, vérifier si elle est toujours disponible
      if (formData.dateRdv && parDate[formData.dateRdv]) {
        // La date est disponible, on la garde
      } else if (dates.length > 0) {
        // Sinon on prend la première date disponible
        setFormData({
          ...formData,
          dateRdv: dates[0],
          heureRdv: '' // Réinitialiser l'heure car on change de date
        });
      }
    } else {
      setCreneauxParDate({});
    }
  }, [propCreneauxDisponibles]);

  const loadClients = async () => {
    try {
      const response = await apiService.getOperatorClients();
      if ((response as any).success) {
        setClients((response as any).data);
      }
    } catch (error) {
      console.error('Erreur chargement clients:', error);
      toast({
        title: "Erreur API",
        description: "Impossible de charger la liste des clients.",
        variant: "destructive"
      });
      setClients([]);
    }
  };

  const loadTypesRdv = async () => {
    // Si les types de RDV sont passés en props, on les utilise
    if (propTypesRdv && propTypesRdv.length > 0) {
      setTypesRdv(propTypesRdv.filter(type => type.actif));
      return;
    }
    
    // Sinon, on les charge depuis l'API
    try {
      const response = await apiService.getOperatorTypesRdv();
      if ((response as any).success) {
        setTypesRdv((response as any).data.filter((type: TypeRdv) => type.actif));
      }
    } catch (error) {
      console.error('Erreur chargement types RDV:', error);
    }
  };

  const handleTypeRdvChange = (typeId: string) => {
    const typeSelectionne = typesRdv.find(type => type._id === typeId);
    setFormData({
      ...formData,
      typeRdvId: typeId,
      duree: typeSelectionne ? typeSelectionne.duree : 30
    });
    
    // Notifier le composant parent du changement de type pour charger les créneaux disponibles
    if (onTypeRdvChange) {
      onTypeRdvChange(typeId);
    }
  };
  
  // Gestion du changement de date
  const handleDateChange = (date: string) => {
    setFormData({
      ...formData,
      dateRdv: date,
      // Réinitialiser l'heure quand on change de date
      heureRdv: ''
    });
  };

  const handleCreateClient = async () => {
    if (!nouveauClient.nom || !nouveauClient.prenom || !nouveauClient.email) {
      toast({
        title: "Erreur",
        description: "Nom, prénom et email sont obligatoires",
        variant: "destructive"
      });
      return;
    }

    try {
      // Récupérer l'ID opérateur depuis le token (authService) ou contexte
      let operateurId = null;
      try {
        const token = window.localStorage.getItem('token');
        if (token) {
          const parts = token.split('.');
          if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            operateurId = payload?.userId || null;
            // Log du token décodé pour debug
            console.log('Token décodé (payload):', payload);
          }
        }
      } catch (e) {
        operateurId = null;
      }
      const clientPayload = { ...nouveauClient, operateurId };
      const response = await apiService.createOperatorClient(clientPayload);
      if ((response as any).success) {
        // Recharge la liste des clients depuis l'API pour garantir l'association
        await loadClients();
        const clientCree = (response as any).data;
        setFormData({ ...formData, clientId: clientCree._id });
        setShowNewClient(false);
        setNouveauClient({ nom: '', prenom: '', email: '', telephone: '' });
        toast({
          title: "Succès",
          description: "Client créé avec succès"
        });
      }
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la création du client",
        variant: "destructive"
      });
    }
  };

  const handleSave = async () => {
    if (!formData.clientId || !formData.typeRdvId) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un client et un type de rendez-vous",
        variant: "destructive"
      });
      return;
    }
    
    // Vérifier si des créneaux disponibles sont proposés mais qu'aucun n'a été sélectionné
    if (propCreneauxDisponibles && propCreneauxDisponibles.length > 0) {
      const dateTimeStr = `${formData.dateRdv}T${formData.heureRdv}:00`;
      const dateTime = new Date(dateTimeStr);
      
      // Vérifier si la date/heure choisie correspond à un créneau disponible
      const creneauSelectionne = propCreneauxDisponibles.find(creneau => {
        const creneauDate = new Date(creneau.dateHeure);
        return creneauDate.getTime() === dateTime.getTime();
      });
      
      if (!creneauSelectionne) {
        toast({
          title: "Erreur",
          description: "Veuillez sélectionner un créneau disponible valide",
          variant: "destructive"
        });
        return;
      }
    }

    try {
      setLoading(true);
      // Construire la date complète
      const dateTimeRdv = new Date(`${formData.dateRdv}T${formData.heureRdv}:00`);
      // Adapter les champs pour le backend
      const rdvData = {
        client: formData.clientId,
        typeRendezVous: formData.typeRdvId,
        dateHeure: dateTimeRdv.toISOString(),
        duree: formData.duree,
        notes: formData.notes,
        statut: formData.statut,
        // Ajouter le formulaire associé si disponible
        formulaireId: formData.formulaireId
      };
      // Log pour debug
      console.log('Client sélectionné:', clients.find(c => c._id === formData.clientId));
      console.log('Payload RDV envoyé:', rdvData);
      
      // Log du token décodé
      let operateurNom = "L'équipe";
      let operateurId = null;
      try {
        const token = window.localStorage.getItem('token');
        if (token) {
          const parts = token.split('.');
          if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            console.log('Token décodé (payload) lors de la création RDV:', payload);
            operateurNom = payload?.nom || "L'équipe";
            operateurId = payload?.userId || null;
          }
        }
      } catch (e) {
        console.log('Erreur décodage token:', e);
      }
      
      const response = await apiService.createRendezVous(rdvData);
      if ((response as any).success) {
        toast({
          title: "Succès",
          description: "Rendez-vous créé avec succès"
        });
        
        const newAppointmentId = (response as any).data._id;
        const client = clients.find(c => c._id === formData.clientId);
        const typeRdv = typesRdv.find(t => t._id === formData.typeRdvId);
        
        // Envoyer un email au client avec les détails du rendez-vous
        try {
          if (client && client.email) {
            const dateFormatted = new Date(dateTimeRdv).toLocaleDateString('fr-FR', {
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric'
            });
            
            const heureFormatted = new Date(dateTimeRdv).toLocaleTimeString('fr-FR', {
              hour: '2-digit',
              minute: '2-digit'
            });
            
            await notificationService.sendEmail({
              to: client.email,
              subject: "Confirmation de votre rendez-vous",
              template: "appointment-confirmation",
              data: {
                clientName: `${client.prenom} ${client.nom}`,
                serviceName: typeRdv?.nom || "Consultation",
                date: dateFormatted,
                time: heureFormatted,
                duration: formData.duree,
                operatorName: operateurNom,
                location: "Notre établissement"
              }
            });
            
            console.log('Email de confirmation envoyé au client');
            
            // Programmer un rappel automatique par email selon les paramètres de l'opérateur
            try {
              // Récupérer les préférences de notification de l'opérateur
              if (operateurId) {
                const notificationSettings = await notificationService.getUserNotificationSettings(operateurId);
                
                if (notificationSettings && notificationSettings.push) {
                  // L'opérateur a activé les rappels automatiques
                  const hoursBefore = notificationSettings.rappelAvant || 24; // Par défaut 24h avant
                  
                  // Programmer le rappel
                  await notificationService.scheduleAppointmentReminder(newAppointmentId, hoursBefore);
                  
                  console.log(`Rappel automatique programmé ${hoursBefore}h avant le RDV`);
                }
              }
            } catch (reminderError) {
              console.error('Erreur lors de la programmation du rappel:', reminderError);
              // Ne pas bloquer le processus si la programmation échoue
            }
          }
        } catch (emailError) {
          console.error('Erreur lors de l\'envoi de l\'email de confirmation:', emailError);
          // Ne pas bloquer le processus si l'email échoue
        }
        
        // Notifier le composant parent de la création du rendez-vous
        if (onSave) {
          onSave((response as any).data);
        }
        
        onClose();
      }
    } catch (error: any) {
      console.error('Erreur création RDV:', error);
      
      // Check if this is a duplicate appointment error
      if (error?.message?.includes("Vous avez déjà un rendez-vous de type") || 
          error?.message?.includes("Le client a déjà un rendez-vous de type")) {
        // Afficher l'erreur dans un modal
        setErrorModalTitle("Erreur lors de la création du rendez-vous");
        setErrorModalMessage(error.message);
        setErrorModalOpen(true);
      } else {
        toast({
          title: "Erreur API",
          description: error?.message || "Impossible de créer le rendez-vous. Veuillez réessayer.",
          variant: "destructive"
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const clientsFiltres = clients.filter(client => 
    `${client.prenom} ${client.nom}`.toLowerCase().includes(searchClient.toLowerCase()) ||
    client.email.toLowerCase().includes(searchClient.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      {/* Modal d'erreur */}
      <ErrorModal
        isOpen={errorModalOpen}
        onClose={() => setErrorModalOpen(false)}
        title={errorModalTitle}
        message={errorModalMessage}
      />
      
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Nouveau rendez-vous
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Sélection du client */}
          <div>
            <Label className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4" />
              Client
            </Label>
            
            {!showNewClient ? (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    type="text"
                    placeholder="Rechercher un client..."
                    className="pl-10"
                    value={searchClient}
                    onChange={(e) => setSearchClient(e.target.value)}
                  />
                </div>
                
                <div className="max-h-32 overflow-y-auto border rounded-md">
                  {clientsFiltres.length === 0 ? (
                    <div className="p-3 text-gray-500 text-center">
                      Aucun client trouvé
                    </div>
                  ) : (
                    clientsFiltres.map((client) => (
                      <button
                        key={client._id}
                        onClick={() => setFormData({ ...formData, clientId: client._id })}
                        className={`w-full text-left p-3 hover:bg-gray-50 border-b last:border-b-0 ${
                          formData.clientId === client._id ? 'bg-blue-50 border-blue-200' : ''
                        }`}
                      >
                        <div className="font-medium">{client.prenom} {client.nom}</div>
                        <div className="text-sm text-gray-600">{client.email}</div>
                        {client.telephone && (
                          <div className="text-sm text-gray-500">{client.telephone}</div>
                        )}
                      </button>
                    ))
                  )}
                </div>
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowNewClient(true)}
                  className="w-full"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Nouveau client
                </Button>
              </div>
            ) : (
              <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
                <h4 className="font-medium">Créer un nouveau client</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="prenom">Prénom *</Label>
                    <Input
                      id="prenom"
                      value={nouveauClient.prenom}
                      onChange={(e) => setNouveauClient({...nouveauClient, prenom: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="nom">Nom *</Label>
                    <Input
                      id="nom"
                      value={nouveauClient.nom}
                      onChange={(e) => setNouveauClient({...nouveauClient, nom: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      id="email"
                      type="email"
                      className="pl-10"
                      value={nouveauClient.email}
                      onChange={(e) => setNouveauClient({...nouveauClient, email: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="telephone">Téléphone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      id="telephone"
                      type="tel"
                      className="pl-10"
                      value={nouveauClient.telephone}
                      onChange={(e) => setNouveauClient({...nouveauClient, telephone: e.target.value})}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCreateClient} size="sm">
                    Créer client
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowNewClient(false)}
                  >
                    Annuler
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Type de rendez-vous */}
          <div>
            <Label htmlFor="typeRdv">Type de rendez-vous</Label>
            <select
              id="typeRdv"
              className="w-full mt-1 block border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.typeRdvId}
              onChange={(e) => handleTypeRdvChange(e.target.value)}
            >
              <option value="">Sélectionner un type</option>
              {typesRdv.map((type) => (
                <option key={type._id} value={type._id}>
                  {type.nom} ({type.duree} min)
                </option>
              ))}
            </select>
          </div>

          {/* Sélection de date et heure via les créneaux disponibles */}
          <div>
            <Label htmlFor="dateRdv" className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4" />
              Date et heure du rendez-vous
            </Label>
            
            {propCreneauxDisponibles && propCreneauxDisponibles.length > 0 ? (
              <div className="border rounded-md p-4">
                <div className="mb-3">
                  <select
                    id="dateRdv"
                    className="w-full block border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    value={formData.dateRdv}
                    onChange={(e) => handleDateChange(e.target.value)}
                    disabled={!formData.typeRdvId}
                  >
                    <option value="">Sélectionner une date</option>
                    {Object.keys(creneauxParDate).map((date) => (
                      <option key={date} value={date}>
                        {new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </option>
                    ))}
                  </select>
                </div>
                
                {formData.dateRdv && creneauxParDate[formData.dateRdv] && (
                  <div className="mt-4">
                    <Label className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4" />
                      Heure disponible
                    </Label>
                    <div className="border rounded-md p-2 max-h-36 overflow-y-auto">
                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                        {creneauxParDate[formData.dateRdv].map((creneau) => {
                          const dateObj = new Date(creneau.dateHeure);
                          const heure = dateObj.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
                          return (
                            <button
                              key={creneau._id || dateObj.getTime()}
                              type="button"
                              className={`text-center p-2 text-sm border rounded hover:bg-blue-50 ${
                                formData.heureRdv === heure
                                  ? 'bg-blue-100 border-blue-300' 
                                  : 'bg-white'
                              }`}
                              onClick={() => {
                                const dateObj = new Date(creneau.dateHeure);
                                const heure = dateObj.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
                                
                                setFormData({
                                  ...formData,
                                  dateRdv: dateObj.toISOString().split('T')[0],
                                  heureRdv: heure,
                                  duree: creneau.duree || 30,
                                  formulaireId: creneau.formulaireId
                                });
                              }}
                            >
                              {heure}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
                
                <p className="mt-2 text-xs text-gray-500">L'opérateur ne peut prendre rendez-vous que sur les créneaux disponibles déjà créés</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {/* <div>
                  <Label htmlFor="dateRdvInput" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Date
                  </Label>
                  <Input
                    id="dateRdvInput"
                    type="date"
                    value={formData.dateRdv}
                    onChange={(e) => setFormData({ ...formData, dateRdv: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="heureRdv" className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Heure
                  </Label>
                  <Input
                    id="heureRdv"
                    type="time"
                    value={formData.heureRdv}
                    onChange={(e) => setFormData({ ...formData, heureRdv: e.target.value })}
                  />
                </div> */}
              </div>
            )}
          </div>

          {/* Durée */}
          <div>
            <Label htmlFor="duree">Durée (minutes)</Label>
            <Input
              id="duree"
              type="number"
              min="15"
              step="15"
              value={formData.duree}
              onChange={(e) => setFormData({ ...formData, duree: parseInt(e.target.value) || 30 })}
            />
          </div>

          {/* Statut */}
          <div>
            <Label htmlFor="statut">Statut</Label>
            <select
              id="statut"
              className="w-full mt-1 block border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.statut}
              onChange={(e) => setFormData({ ...formData, statut: e.target.value as 'EN_ATTENTE' | 'CONFIRME' })}
            >
              <option value="CONFIRME">Confirmé</option>
              <option value="EN_ATTENTE">En attente</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Notes (optionnel)</Label>
            <Textarea
              id="notes"
              rows={3}
              placeholder="Notes supplémentaires..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'Création...' : 'Créer le rendez-vous'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ModalNouveauRdv;
