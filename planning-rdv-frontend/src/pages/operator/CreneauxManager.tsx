/**
 * @deprecated Ce composant est déprécié. Veuillez utiliser PlagesCreneauxPage à la place.
 * La route /operateur/creneaux redirige maintenant vers /operateur/plages-creneaux.
 */
import { useState, useEffect } from 'react';
import { useToast } from '../../hooks/use-toast';
import { apiService } from '@/services/api.service';
import {
  Calendar, Clock, Plus, Edit3, Trash2, Users, CheckCircle, AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';

type StatutBack = 'DISPONIBLE' | 'RESERVE' | 'CONFIRME' | 'ANNULE' | 'TERMINE';
type StatutUI = StatutBack | 'COMPLET' | 'SUSPENDU';

interface Creneau {
  id: string;
  typeRdv: string;
  dateHeure: string;       // ISO string
  duree: number;
  nombreMaxRdv: number;
  nombreRdvReserves: number;
  statut: StatutUI;
  description?: string;
  dateCreation: Date;
}

interface TypeRendezVous {
  _id: string;
  nom: string;
  duree: number;
  couleur: string;
}

// ---- helpers
function formatDateTimeLocal(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

export default function CreneauxManager() {
  // Afficher un message d'avertissement après le montage du composant
  useEffect(() => {
    console.warn("Le composant CreneauxManager est déprécié. Utilisez PlagesCreneauxPage à la place.");
  }, []);
  const { toast } = useToast();

  // Vérification du token et du rôle
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    let user: any = null;
    try { user = userStr ? JSON.parse(userStr) : null; } catch { user = null; }
    if (!token || !user || !['OPERATEUR', 'ADMIN'].includes(user.role)) {
      alert('Session expirée ou droits insuffisants. Veuillez vous reconnecter.');
      window.location.href = '/login';
    }
  }, []);

  const [creneaux, setCreneaux] = useState<Creneau[]>([]);
  const [allCreneaux, setAllCreneaux] = useState<Creneau[]>([]);
  const [typesRdv, setTypesRdv] = useState<TypeRendezVous[]>([]);
  const [selectedCreneau, setSelectedCreneau] = useState<Creneau | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('planning');
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [creneauToDelete, setCreneauToDelete] = useState<string | null>(null);

  // Fonction pour vérifier si un créneau est passé (antérieur à aujourd'hui)
  function isCreneauPasse(dateHeure: string): boolean {
    const creneauDate = new Date(dateHeure);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Début de la journée actuelle
    return creneauDate < today;
  }

  // Chargement des types et créneaux
  async function loadData() {
    try {
      // 1) Types de RDV
  const typesRes = await apiService.getOperatorTypesRdv();
  let typesMapped: TypeRendezVous[] = [];
      if (typesRes?.success) {
        typesMapped = (typesRes.data as any[]).map((t) => ({
          _id: t._id,
          nom: t.nom,
          duree: t.duree,
          couleur: t.couleur || '#3B82F6',
        }));
        setTypesRdv(typesMapped);
  // if (typesMapped.length > 0) typeId = typesMapped[0]._id; // supprimé, variable inutile
      }

      // 2) Créneaux DISPONIBLES (planning)
     // ✅ nouveau : pas de filtre type si l'utilisateur n'a rien choisi
const creneauxRes = await apiService.getCreneauxDisponibles(); 


      if (creneauxRes?.success) {
        const mapped = (creneauxRes.data as any[]).map((c) => {
          const typeNom =
            c?.typeRendezVous?.nom ??
            typesMapped.find(t => t._id === c?.typeRendezVous)?.nom ??
            c?.typeRdv ?? '';
          
          // Marquer automatiquement comme TERMINE si la date est passée
          let statut = String(c.statut || 'DISPONIBLE').toUpperCase() as StatutUI;
          if (isCreneauPasse(c.dateHeure)) {
            statut = 'TERMINE';
          }
          
          return {
            id: c._id,
            typeRdv: typeNom,
            dateHeure: c.dateHeure,
            duree: Number(c.duree ?? 0),
            nombreMaxRdv: Number(c.nombreMaxRdv ?? 0),
            nombreRdvReserves: Number(c.nombreRdvReserves ?? 0),
            statut: statut,
            description: c.description ?? c.notes ?? '',
            dateCreation: c.dateCreation ? new Date(c.dateCreation) : new Date(),
          } as Creneau;
        });
        setCreneaux(mapped);
      }

      // 3) Tous les créneaux (liste)
     const allCreneauxRes = await apiService.getAllCreneaux();
      if (allCreneauxRes?.success) {
        const mapped = (allCreneauxRes.data as any[]).map((c) => {
          const typeNom =
            c?.typeRendezVous?.nom ??
            typesMapped.find(t => t._id === c?.typeRendezVous)?.nom ??
            c?.typeRdv ?? '';
          
          // Marquer automatiquement comme TERMINE si la date est passée
          let statut = String(c.statut || 'DISPONIBLE').toUpperCase() as StatutUI;
          if (isCreneauPasse(c.dateHeure)) {
            statut = 'TERMINE';
          }
          
          return {
            id: c._id,
            typeRdv: typeNom,
            dateHeure: c.dateHeure,
            duree: Number(c.duree ?? 0),
            nombreMaxRdv: Number(c.nombreMaxRdv ?? 0),
            nombreRdvReserves: Number(c.nombreRdvReserves ?? 0),
            statut: statut,
            description: c.description ?? c.notes ?? '',
            dateCreation: c.dateCreation ? new Date(c.dateCreation) : new Date(),
          } as Creneau;
        });
        setAllCreneaux(mapped);
      }
    } catch (err: any) {
      toast({ title: 'Erreur', description: err?.message || 'Erreur chargement types RDV ou créneaux', variant: 'destructive' });
    }
  }

  useEffect(() => { loadData(); }, []);

  // Mettre à jour automatiquement les statuts des créneaux passés
  useEffect(() => {
    // Fonction pour mettre à jour le statut des créneaux passés
    const updateCreneauxTermines = async () => {
      // Vérifier les créneaux disponibles dont la date est passée
      const creneauxPassesDisponibles = creneaux.filter(
        c => isCreneauPasse(c.dateHeure) && c.statut !== 'TERMINE'
      );
      
      // Mettre à jour le statut des créneaux passés
      for (const creneau of creneauxPassesDisponibles) {
        try {
          await apiService.updateCreneauStatus(creneau.id, 'TERMINE');
          console.log(`Créneau ${creneau.id} marqué comme TERMINE automatiquement`);
        } catch (err) {
          console.error(`Erreur lors de la mise à jour du statut du créneau ${creneau.id}:`, err);
        }
      }
      
      // Si des créneaux ont été mis à jour, recharger les données
      if (creneauxPassesDisponibles.length > 0) {
        loadData();
      }
    };
    
    // Exécuter la mise à jour au montage et périodiquement
    updateCreneauxTermines();
    
    // Mettre en place un intervalle pour vérifier périodiquement
    const intervalId = setInterval(updateCreneauxTermines, 3600000); // Vérifier toutes les heures
    
    return () => clearInterval(intervalId);
  }, [creneaux]);

  function getStatutBadge(statut: Creneau['statut']) {
    const s = String(statut || '').toUpperCase() as StatutUI;
    switch (s) {
      case 'DISPONIBLE': return <Badge className="bg-green-100 text-green-700">Disponible</Badge>;
      case 'RESERVE':    return <Badge className="bg-blue-100 text-blue-700">Réservé</Badge>;
      case 'CONFIRME':   return <Badge className="bg-purple-100 text-purple-700">Confirmé</Badge>;
      case 'ANNULE':     return <Badge className="bg-gray-100 text-gray-700">Annulé</Badge>;
      case 'TERMINE':    return <Badge className="bg-black text-white">Terminé</Badge>;
      case 'COMPLET':    return <Badge className="bg-red-100 text-red-700">Complet</Badge>;
      case 'SUSPENDU':   return <Badge className="bg-yellow-100 text-yellow-700">Suspendu</Badge>;
      default:           return <Badge>{statut}</Badge>;
    }
  }

  function getTauxOccupation(creneau: Creneau) {
    const max = Number(creneau.nombreMaxRdv || 0);
    const occ = Number(creneau.nombreRdvReserves || 0);
    if (!max || max <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((occ / max) * 100)));
  }

  function createNewCreneau() {
    const nowISO = new Date().toISOString();
    setSelectedCreneau({
      id: '',
      typeRdv: typesRdv[0]?.nom || '',
      dateHeure: nowISO,
      duree: 30,
      nombreMaxRdv: 1,
      nombreRdvReserves: 0,
      statut: 'DISPONIBLE',
      description: '',
      dateCreation: new Date(),
    });
    setIsDialogOpen(true);
  }

  async function confirmDeleteCreneau() {
    if (!creneauToDelete) return;
    try {
      const res = await apiService.deleteCreneau(creneauToDelete);
      if ((res as any)?.success) {
        toast({ title: 'Succès', description: 'Créneau supprimé', variant: 'default' });
        await loadData();
      } else {
        throw new Error((res as any)?.message || 'Erreur lors de la suppression');
      }
    } catch (err: any) {
      toast({ title: 'Erreur', description: err?.message || 'Erreur lors de la suppression', variant: 'destructive' });
    } finally {
      setDeleteDialogOpen(false);
      setCreneauToDelete(null);
    }
  }

  async function saveCreneau() {
    if (!selectedCreneau) return;

    const typeObj = typesRdv.find(t => t.nom === selectedCreneau.typeRdv);
    if (!typeObj) {
      toast({ title: 'Erreur', description: 'Type de RDV invalide', variant: 'destructive' });
      return;
    }

    // Vérifier si le créneau est passé, dans ce cas le marquer comme TERMINE
    if (isCreneauPasse(selectedCreneau.dateHeure)) {
      toast({ 
        title: 'Attention', 
        description: 'La date du créneau est déjà passée. Il sera automatiquement marqué comme TERMINE.', 
        variant: 'destructive' 
      });
      selectedCreneau.statut = 'TERMINE';
    }

    const payload = {
      typeRdvId: typeObj._id,
      dateHeure: selectedCreneau.dateHeure,
      duree: Number(selectedCreneau.duree),
      nombreMaxRdv: Number(selectedCreneau.nombreMaxRdv),
      description: selectedCreneau.description,
      statut: selectedCreneau.statut // Ajout du statut dans le payload
    };

    try {
      let res;
      if (!selectedCreneau.id) {
        res = await apiService.createCreneaux([payload]);
        if (!(res as any)?.success) throw new Error((res as any)?.message || 'Erreur lors de la création');
        toast({ title: 'Succès', description: 'Créneau créé', variant: 'default' });
      } else {
        if (typeof apiService.updateCreneau === 'function') {
          res = await apiService.updateCreneau(selectedCreneau.id, payload);
          if (!(res as any)?.success) throw new Error((res as any)?.message || 'Erreur lors de la modification');
          toast({ title: 'Succès', description: 'Créneau modifié', variant: 'default' });
        } else {
          toast({ title: 'Erreur', description: 'Méthode updateCreneau non disponible', variant: 'destructive' });
          return;
        }
      }
      setIsDialogOpen(false);
      setSelectedCreneau(null);
      await loadData();
    } catch (err: any) {
      toast({ title: 'Erreur', description: err?.message || 'Erreur inconnue', variant: 'destructive' });
    }
  }

  return (
    <div className="p-2 sm:p-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-3 gap-2 mb-4">
          <TabsTrigger value="planning">Planning</TabsTrigger>
          <TabsTrigger value="liste">Liste</TabsTrigger>
          <TabsTrigger value="statistiques">Statistiques</TabsTrigger>
        </TabsList>

        {/* ---- PLANNING ---- */}
        <TabsContent value="planning" className="space-y-2 sm:space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0">
            <div className="flex items-center gap-2">
              <Button variant={viewMode === 'day' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('day')}>Jour</Button>
              <Button variant={viewMode === 'week' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('week')}>Semaine</Button>
              <Button variant={viewMode === 'month' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('month')}>Mois</Button>
            </div>
            <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={createNewCreneau}>
              <Plus className="mr-2 h-4 w-4" /> Nouveau créneau
            </Button>
          </div>

          <Card>
            <CardContent className="p-2 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
                {creneaux.map((creneau) => (
                  <Card key={creneau.id} className="border-l-4" style={{ borderLeftColor: '#3B82F6' }}>
                    <CardHeader className="pb-2 sm:pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-xs sm:text-sm font-medium">{creneau.typeRdv}</CardTitle>
                        {getStatutBadge(creneau.statut)}
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-1 sm:space-y-2">
                        <div className="flex items-center text-xs sm:text-sm text-gray-600">
                          <Calendar className="mr-2 h-4 w-4" />
                          {creneau.dateHeure ? new Date(creneau.dateHeure).toLocaleDateString('fr-FR') : ''}
                        </div>
                        <div className="flex items-center text-xs sm:text-sm text-gray-600">
                          <Clock className="mr-2 h-4 w-4" />
                          {creneau.dateHeure
                            ? `${new Date(creneau.dateHeure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - ${
                                creneau.duree
                                  ? new Date(new Date(creneau.dateHeure).getTime() + creneau.duree * 60000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                                  : ''
                              }`
                            : ''}
                        </div>
                        <div className="flex items-center text-xs sm:text-sm text-gray-600">
                          <Users className="mr-2 h-4 w-4" />
                          {typeof creneau.nombreRdvReserves === 'number' && typeof creneau.nombreMaxRdv === 'number'
                            ? `${creneau.nombreRdvReserves}/${creneau.nombreMaxRdv} places`
                            : ''}
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${getTauxOccupation(creneau)}%` }} />
                        </div>
                        <div className="text-xs text-gray-500">{`${getTauxOccupation(creneau)}% occupé`}</div>

                        <div className="flex items-center gap-1 pt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedCreneau({
                                id: creneau.id ?? '',
                                typeRdv: creneau.typeRdv ?? '',
                                dateHeure: creneau.dateHeure ?? '',
                                duree: Number(creneau.duree ?? 0),
                                nombreMaxRdv: Number(creneau.nombreMaxRdv ?? 1),
                                nombreRdvReserves: Number(creneau.nombreRdvReserves ?? 0),
                                statut: (String(creneau.statut || 'DISPONIBLE').toUpperCase() as StatutUI),
                                description: creneau.description ?? '',
                                dateCreation: creneau.dateCreation ?? new Date(),
                              });
                              setIsDialogOpen(true);
                            }}
                          >
                            <Edit3 className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => { setDeleteDialogOpen(true); setCreneauToDelete(creneau.id); }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---- LISTE ---- */}
        <TabsContent value="liste" className="space-y-2 sm:space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Liste des créneaux</CardTitle>
              <div className="text-xs text-gray-500 mt-1">Type de créneau : chaque ligne indique le type associé</div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-1 sm:p-2">Type de créneau</th>
                      <th className="text-left p-1 sm:p-2">Date</th>
                      <th className="text-left p-1 sm:p-2">Horaires</th>
                      <th className="text-left p-1 sm:p-2">Occupation</th>
                      <th className="text-left p-1 sm:p-2">Statut</th>
                      <th className="text-left p-1 sm:p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allCreneaux.map((creneau) => (
                      <tr key={creneau.id} className="border-b hover:bg-gray-50">
                        <td className="p-1 sm:p-2 font-medium">{creneau.typeRdv}</td>
                        <td className="p-1 sm:p-2">{creneau.dateHeure ? new Date(creneau.dateHeure).toLocaleDateString('fr-FR') : ''}</td>
                        <td className="p-1 sm:p-2">
                          {creneau.dateHeure
                            ? `${new Date(creneau.dateHeure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - ${
                                creneau.duree
                                  ? new Date(new Date(creneau.dateHeure).getTime() + creneau.duree * 60000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                                  : ''
                              }`
                            : ''}
                        </td>
                        <td className="p-1 sm:p-2">
                          <div className="flex items-center gap-1 sm:gap-2">
                            <span>
                              {typeof creneau.nombreRdvReserves === 'number' && typeof creneau.nombreMaxRdv === 'number'
                                ? `${creneau.nombreRdvReserves}/${creneau.nombreMaxRdv}`
                                : ''}
                            </span>
                            <div className="w-12 sm:w-16 bg-gray-200 rounded-full h-2">
                              <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${getTauxOccupation(creneau)}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="p-1 sm:p-2">{getStatutBadge(creneau.statut)}</td>
                        <td className="p-1 sm:p-2">
                          <div className="flex items-center gap-1">
                            <Button size="sm" variant="outline" onClick={() => { setSelectedCreneau(creneau); setIsDialogOpen(true); }}>
                              <Edit3 className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => { setDeleteDialogOpen(true); setCreneauToDelete(creneau.id); }}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---- STATS ---- */}
        <TabsContent value="statistiques" className="space-y-2 sm:space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Total Créneaux</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold">{creneaux.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Places Disponibles</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold">
                  {creneaux.reduce((acc, c) => acc + Math.max(0, (c.nombreMaxRdv - c.nombreRdvReserves)), 0)}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Taux d'Occupation</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold">
                  {(() => {
                    const totalPlaces = creneaux.reduce((acc, c) => acc + Math.max(0, c.nombreMaxRdv), 0);
                    const totalReserves = creneaux.reduce((acc, c) => acc + Math.max(0, c.nombreRdvReserves), 0);
                    if (totalPlaces === 0) return '0%';
                    return Math.round((totalReserves / totalPlaces) * 100) + '%';
                  })()}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* ---- Dialog Edition/Création ---- */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{selectedCreneau?.id ? 'Modifier le créneau' : 'Nouveau créneau'}</DialogTitle>
            <DialogDescription>Configurez les détails du créneau de rendez-vous.</DialogDescription>
          </DialogHeader>
          {selectedCreneau && (
            <div className="grid gap-2 sm:gap-4 py-2 sm:py-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                <Label htmlFor="type" className="text-right">Type</Label>
                <Select
                  value={selectedCreneau.typeRdv}
                  onValueChange={(value) => setSelectedCreneau(prev => prev ? { ...prev, typeRdv: value } : prev)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Sélectionner un type" />
                  </SelectTrigger>
                  <SelectContent>
                    {typesRdv.map(type => (
                      <SelectItem key={type._id} value={type.nom}>{type.nom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                <Label htmlFor="dateHeure" className="text-right">Date & Heure</Label>
                <Input
                  id="dateHeure"
                  type="datetime-local"
                  value={formatDateTimeLocal(selectedCreneau.dateHeure)}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setSelectedCreneau(prev => prev ? { ...prev, dateHeure: new Date(e.target.value).toISOString() } : prev)
                  }
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                <Label htmlFor="duree" className="text-right">Durée (min)</Label>
                <Input
                  id="duree"
                  type="number"
                  min="1"
                  value={selectedCreneau.duree}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSelectedCreneau(prev => prev ? { ...prev, duree: Number(e.target.value) } : prev)}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                <Label htmlFor="nombreMaxRdv" className="text-right">Max. Rendez-vous</Label>
                <Input
                  id="nombreMaxRdv"
                  type="number"
                  min="1"
                  value={selectedCreneau.nombreMaxRdv}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSelectedCreneau(prev => prev ? { ...prev, nombreMaxRdv: Number(e.target.value) } : prev)}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                <Label htmlFor="description" className="text-right">Description</Label>
                <Textarea
                  id="description"
                  value={selectedCreneau.description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setSelectedCreneau(prev => prev ? { ...prev, description: e.target.value } : prev)}
                  className="col-span-3"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="default" onClick={saveCreneau}>
              {selectedCreneau?.id ? 'Sauvegarder les modifications' : 'Créer le créneau'}
            </Button>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ---- Dialog Suppression (global, hors map) ---- */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>Voulez-vous vraiment supprimer ce créneau ? Cette action est irréversible.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="destructive" onClick={confirmDeleteCreneau}>Supprimer</Button>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Annuler</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
