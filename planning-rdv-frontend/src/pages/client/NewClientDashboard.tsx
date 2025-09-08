import React, { useState, useEffect } from 'react';
import { Calendar, Clock, CheckCircle, XCircle, AlertCircle, Plus, Eye, Edit, Trash2, MapPin, User, X, FileText } from 'lucide-react';
import apiService from '@/services/api.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppSelector } from '@/store/hooks/redux';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

interface RendezVous {
  _id: string;
  dateHeure: string;
  service: string;
  operateur: string;
  statut: 'CONFIRME' | 'EN_ATTENTE' | 'ANNULE' | 'TERMINE';
  lieu: string;
  notes?: string;
  typeService?: string;
}

const ClientDashboard: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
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
      console.error('Erreur de mise à jour:', error);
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

  useEffect(() => {
    // Chargement des rendez-vous réels via l'API
    const loadRendezVous = async () => {
      try {
        const response: any = await apiService.getRendezVous();
        if (response.success && Array.isArray(response.data)) {
          setRendezVous(response.data);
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
        console.error('Erreur lors du chargement des rendez-vous:', error);
        setLoading(false);
      }
    };
    loadRendezVous();
  }, []);

  const getStatusBadge = (statut: RendezVous['statut']) => {
    switch (statut) {
      case 'CONFIRME':
        return <Badge className="bg-green-100 text-green-800">Confirmé</Badge>;
      case 'EN_ATTENTE':
        return <Badge className="bg-yellow-100 text-yellow-800">En attente</Badge>;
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
            Mes rendez-vous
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
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Mes rendez-vous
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
            <div className="space-y-4">
              {rendezVous.map((rdv) => (
                <div key={rdv._id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(rdv.statut)}
                        <h3 className="font-semibold text-gray-900">
                          {rdv.service}
                        </h3>
                        {getStatusBadge(rdv.statut)}
                      </div>
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {rdv.dateHeure && !isNaN(new Date(rdv.dateHeure).getTime())
                              ? `${formatDate(rdv.dateHeure)} à ${new Date(rdv.dateHeure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
                              : 'Date non définie'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-blue-500" />
                          <span className="font-medium">Type de service:</span>
                          <span>{rdv.typeService || rdv.service}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span>{rdv.operateur}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span>{rdv.lieu}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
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
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedRdv(rdv);
                              setShowEditModal(true);
                            }}
                            title="Modifier le rendez-vous"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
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
            <div className="space-y-3">
              {rendezVous
                .filter(rdv => new Date(rdv.dateHeure) >= new Date() && rdv.statut !== 'ANNULE')
                .slice(0, 3)
                .map((rdv) => (
                  <div key={rdv._id} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                    <Clock className="h-4 w-4 text-blue-500" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{rdv.service}</p>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          rdv.statut === 'CONFIRME' ? 'bg-green-100 text-green-800' : 
                          rdv.statut === 'EN_ATTENTE' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {rdv.statut === 'CONFIRME' ? 'Confirmé' : 
                           rdv.statut === 'EN_ATTENTE' ? 'En attente' : 
                           rdv.statut.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1 mt-1">
                        <p className="text-xs text-gray-700">
                          <span className="font-medium">Type:</span> {rdv.typeService || rdv.service}
                        </p>
                        <p className="text-xs text-gray-600">
                          {rdv.dateHeure && !isNaN(new Date(rdv.dateHeure).getTime())
                            ? `${formatDate(rdv.dateHeure)} à ${new Date(rdv.dateHeure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
                            : 'Date non définie'}
                        </p>
                      </div>
                    </div>
                    <div>
                      <button 
                        onClick={() => {
                          setSelectedRdv(rdv);
                          setShowDetailsModal(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                      >
                        Détails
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              Détails du rendez-vous
            </DialogTitle>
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

              <div className="grid gap-3">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {selectedRdv.dateHeure && !isNaN(new Date(selectedRdv.dateHeure).getTime())
                      ? `${formatDate(selectedRdv.dateHeure)}`
                      : 'Date non définie'}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>
                    {selectedRdv.dateHeure && !isNaN(new Date(selectedRdv.dateHeure).getTime())
                      ? `${new Date(selectedRdv.dateHeure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
                      : 'Heure non définie'}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 text-gray-600">
                  <FileText className="w-4 h-4 text-blue-500" />
                  <span className="font-medium">Type de service:</span>
                  <span>{selectedRdv.typeService || selectedRdv.service}</span>
                </div>
                
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="w-4 h-4" />
                  <span>{selectedRdv.operateur}</span>
                </div>
                
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{selectedRdv.lieu}</span>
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
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setShowDetailsModal(false);
                        setShowEditModal(true);
                      }}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Modifier
                    </Button>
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-blue-500" />
              Modifier le rendez-vous
            </DialogTitle>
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              Annuler ce rendez-vous
            </DialogTitle>
          </DialogHeader>
          {selectedRdv && (
            <div>
              <p className="mb-4 text-gray-700">
                Êtes-vous sûr de vouloir annuler ce rendez-vous ?
              </p>
              <div className="mb-6 bg-gray-50 p-4 rounded-md">
                <div className="font-medium">{selectedRdv.service}</div>
                <div className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Type:</span> {selectedRdv.typeService || selectedRdv.service}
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
