import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { Calendar, Download, Eye, Trash2, X, AlertCircle, CheckCircle, Clock, Search, RefreshCw, Calendar as CalendarIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import apiService from '@/services/api.service';
import type { RendezVous, TypeRendezVous } from '@/types';
import typeRendezVousService from '@/services/typeRendezVous.service';

export default function GestionRdvClientsPage() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedRdv, setSelectedRdv] = useState<RendezVous | null>(null);
  const [rdvs, setRdvs] = useState<RendezVous[]>([]);
  const [typesRdv, setTypesRdv] = useState<TypeRendezVous[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statut, setStatut] = useState('TOUS');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchTypesRdv();
  }, []);

  useEffect(() => {
    fetchRdvs();
  }, [statut, search, dateFilter]);

  const fetchTypesRdv = async () => {
    try {
      const types = await typeRendezVousService.getTypesRendezVous();
      setTypesRdv(types);
    } catch {}
  };

  const fetchRdvs = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiService.getRendezVous();
      let data: RendezVous[] = Array.isArray((response as any)?.data) ? (response as any).data : [];
      
      // Application des filtres
      if (statut && statut !== "TOUS") {
        data = data.filter(rdv => rdv.statut === statut);
      }
      if (search) {
        data = data.filter(rdv => {
          const client = typeof rdv.client === 'string' ? rdv.client : rdv.informationsClient?.nom + ' ' + rdv.informationsClient?.prenom;
          const email = rdv.informationsClient?.email || '';
          return client?.toLowerCase().includes(search.toLowerCase()) || email.toLowerCase().includes(search.toLowerCase());
        });
      }
      if (dateFilter) {
        data = data.filter(rdv => rdv.dateHeure && rdv.dateHeure.startsWith(dateFilter));
      }
      
      // Tri par date (plus récent d'abord)
      data.sort((a, b) => new Date(b.dateHeure).getTime() - new Date(a.dateHeure).getTime());
      
      // Pagination
      setRdvs(data);
      setTotalPages(Math.ceil(data.length / itemsPerPage));
    } catch (err: any) {
      setError('Erreur lors du chargement des RDV');
      toast({
        title: "Erreur",
        description: "Impossible de charger les rendez-vous",
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  // Formater une date pour l'affichage
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(date);
    } catch (e) {
      return dateString;
    }
  };
  
  // Formater l'heure (HH:MM)
  const formatTime = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } catch (e) {
      return '';
    }
  };

  // Obtenir la couleur du badge en fonction du statut
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRME':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'ANNULE':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'EN_ATTENTE':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'PLANIFIE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'TERMINE':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'EN_COURS':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'REPORTE':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  // Obtenir l'icône du statut
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'CONFIRME':
        return <CheckCircle className="h-4 w-4 mr-1" />;
      case 'ANNULE':
        return <X className="h-4 w-4 mr-1" />;
      case 'EN_ATTENTE':
        return <Clock className="h-4 w-4 mr-1" />;
      case 'PLANIFIE':
        return <Calendar className="h-4 w-4 mr-1" />;
      case 'TERMINE':
        return <CheckCircle className="h-4 w-4 mr-1" />;
      case 'EN_COURS':
        return <Clock className="h-4 w-4 mr-1" />;
      case 'REPORTE':
        return <Calendar className="h-4 w-4 mr-1" />;
      default:
        return <AlertCircle className="h-4 w-4 mr-1" />;
    }
  };

  // Obtenir le type de rendez-vous
  const getTypeRdv = (rdv: RendezVous) => {
    if (typeof rdv.typeRendezVous === 'string' && Array.isArray(typesRdv)) {
      const found = typesRdv.find(t => String(t._id) === String(rdv.typeRendezVous));
      if (!found) {
        return 'Type inconnu';
      }
      return found.nom;
    }
    if (rdv.typeRendezVous && typeof rdv.typeRendezVous === 'object' && 'nom' in rdv.typeRendezVous) {
      return rdv.typeRendezVous.nom;
    }
    return 'Type non défini';
  };

  // Fonction pour changer le statut d'un rendez-vous
  const handleChangeStatus = async (rdvId: string, newStatus: string) => {
    try {
      // S'assurer qu'un statut valide est toujours envoyé
      const validStatus = newStatus || 'PLANIFIE';
      console.log(`Mise à jour du statut de ${rdvId} à ${validStatus}`);
      
      await apiService.updateRendezVousStatus(rdvId, validStatus);
      
      toast({
        title: "Statut mis à jour",
        description: `Le statut du rendez-vous a été modifié en "${validStatus}"`,
      });
      
      // Force refresh
      await fetchRdvs();
      // Fermer le modal
      setStatusDialogOpen(false);
    } catch (err: any) {
      console.error('Erreur lors du changement de statut:', err);
      toast({
        title: "Erreur",
        description: "Impossible de modifier le statut: " + (err?.message || err),
        variant: "destructive",
      });
    }
  };

  // Gestion de l'export Excel/CSV
  const handleExportExcel = () => {
    // En-têtes améliorés
    const headers = ['Client', 'Email', 'Téléphone', 'Type RDV', 'Date et heure', 'Durée (min)', 'Statut', 'Notes'];
    
    // Lignes avec plus d'informations
    const rows = rdvs.map(rdv => {
      let clientName = typeof rdv.client === 'string' ? rdv.client : '';
      if (rdv.informationsClient?.nom) {
        clientName = `${rdv.informationsClient?.nom} ${rdv.informationsClient?.prenom || ''}`.trim();
      }
      
      let typeName = '';
      if (typeof rdv.typeRendezVous === 'string') {
        const typeObj = typesRdv.find(t => t._id === rdv.typeRendezVous);
        typeName = typeObj ? typeObj.nom : rdv.typeRendezVous;
      } else if (rdv.typeRendezVous && 'nom' in rdv.typeRendezVous) {
        typeName = rdv.typeRendezVous.nom;
      }
      
      // Échapper les valeurs contenant des virgules pour le CSV
      const escapeCSV = (value: string) => {
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      };
      
      return [
        escapeCSV(clientName),
        escapeCSV(rdv.informationsClient?.email || ''),
        escapeCSV(rdv.informationsClient?.telephone || ''),
        escapeCSV(typeName),
        escapeCSV(formatDate(rdv.dateHeure)),
        rdv.duree?.toString() || '',
        escapeCSV(rdv.statut || ''),
        escapeCSV(rdv.notes || '')
      ];
    });
    
    // Créer le CSV avec BOM UTF-8 pour la compatibilité Excel
    const BOM = '\uFEFF';
    let csv = BOM + headers.join(',') + '\n';
    csv += rows.map(r => r.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    
    // Nom de fichier avec date
    const today = new Date().toISOString().split('T')[0];
    a.download = `rdv-clients-${today}.csv`;
    
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast({
      title: "Export réussi",
      description: "Les données ont été exportées au format CSV",
      variant: "default",
    });
  };

  // Calcul des rendez-vous à afficher pour la pagination
  const paginatedRdvs = rdvs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  
  // Génération des pages pour la pagination
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="w-full">
      <Card className="mb-4 sm:mb-6 shadow-sm">
        <CardHeader className="pb-2 sm:pb-3">
          <CardTitle className="text-xl sm:text-2xl">Gestion des rendez-vous clients</CardTitle>
          <CardDescription className="hidden xs:block">
            Consultez, filtrez et gérez les rendez-vous clients
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filtres responsive - s'adaptent à différentes tailles d'écran */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Rechercher client/email..."
                className="pl-10 text-sm"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="date"
                className="pl-10 text-sm"
                value={dateFilter}
                onChange={e => setDateFilter(e.target.value)}
              />
            </div>
            
            <Select
              value={statut}
              onValueChange={setStatut}
            >
              <SelectTrigger className="text-sm h-10">
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TOUS">Tous les statuts</SelectItem>
                <SelectItem value="PLANIFIE">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-yellow-600 flex-shrink-0" />
                    <span className="truncate">Planifié</span>
                  </div>
                </SelectItem>
                <SelectItem value="CONFIRME">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                    <span className="truncate">Confirmé</span>
                  </div>
                </SelectItem>
                <SelectItem value="ANNULE">
                  <div className="flex items-center gap-2">
                    <X className="h-4 w-4 text-red-600 flex-shrink-0" />
                    <span className="truncate">Annulé</span>
                  </div>
                </SelectItem>
                <SelectItem value="EN_ATTENTE">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-amber-600 flex-shrink-0" />
                    <span className="truncate">En attente</span>
                  </div>
                </SelectItem>
                <SelectItem value="TERMINE">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-blue-600 flex-shrink-0" />
                    <span className="truncate">Terminé</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mb-3 sm:mb-4">
            <div>
              <span className="text-xs sm:text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                {rdvs.length} rendez-vous trouvés
              </span>
            </div>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchRdvs()}
                className="flex items-center gap-1 text-xs h-8 px-2.5"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span className="sm:inline">Actualiser</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportExcel}
                className="flex items-center gap-1 text-xs h-8 px-2.5"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="sm:inline">Exporter CSV</span>
              </Button>
            </div>
          </div>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="flex flex-col items-center">
                <RefreshCw className="h-12 w-12 text-blue-500 animate-spin mb-4" />
                <p className="text-gray-500">Chargement des rendez-vous...</p>
              </div>
            </div>
          ) : error ? (
            <div className="bg-red-50 text-red-800 p-4 rounded-lg border border-red-200 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <h4 className="font-medium">Erreur</h4>
                <p>{error}</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2 text-red-600 border-red-200"
                  onClick={fetchRdvs}
                >
                  Réessayer
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Tableau responsive avec adaptation pour mobile */}
              <div className="rounded-md border overflow-hidden overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead className="whitespace-nowrap font-semibold px-4 py-3 w-[10%]">Client</TableHead>
                      <TableHead className="hidden sm:table-cell px-4 py-3 w-[10%]">Email</TableHead>
                      <TableHead className="hidden md:table-cell px-4 py-3 w-[15%]">Type RDV</TableHead>
                      <TableHead className="whitespace-nowrap px-4 py-3 w-[10%]">Date/Heure</TableHead>
                      <TableHead className="whitespace-nowrap px-4 py-3 w-[5%]">Statut</TableHead>
                      <TableHead className="text-right px-4 py-3 w-[15%]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedRdvs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 sm:h-32 text-center text-gray-500">
                          Aucun rendez-vous correspondant aux critères
                        </TableCell>
                      </TableRow>
                    ) : paginatedRdvs.map((rdv, idx) => (
                      <TableRow key={rdv._id || idx} className="hover:bg-gray-50">
                        <TableCell className="font-medium whitespace-nowrap py-2 px-4 max-w-[120px] sm:max-w-none">
                          <div className="truncate">
                            {rdv.informationsClient?.nom && rdv.informationsClient?.prenom 
                              ? `${rdv.informationsClient.nom} ${rdv.informationsClient.prenom}` 
                              : (typeof rdv.client === 'string' ? rdv.client : '')}
                          </div>
                          {/* Email pour mobile seulement */}
                          <div className="text-xs text-gray-500 sm:hidden truncate">
                            {rdv.informationsClient?.email || '-'}
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-gray-600 py-2 px-4 truncate max-w-[180px]" title={rdv.informationsClient?.email || '-'}>
                          {rdv.informationsClient?.email || '-'}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-gray-600 py-2 px-4 truncate max-w-[120px]" title={getTypeRdv(rdv)}>
                          {(() => {
                            if (typeof rdv.typeRendezVous === 'string' && Array.isArray(typesRdv)) {
                              const found = typesRdv.find(t => String(t._id) === String(rdv.typeRendezVous));
                              if (!found) {
                                return <span className="text-red-500 text-sm">Type inconnu</span>;
                              }
                              return <span className="truncate block max-w-[120px]">{found.nom}</span>;
                            }
                            if (rdv.typeRendezVous && typeof rdv.typeRendezVous === 'object' && 'nom' in rdv.typeRendezVous) {
                              return <span className="truncate block max-w-[120px]">{rdv.typeRendezVous.nom}</span>;
                            }
                            return <span className="text-red-500 text-sm">Type non défini</span>;
                          })()}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm py-2.5 px-4 text-gray-600">
                          <div className="flex flex-col">
                            <span className="font-medium">{formatDate(rdv.dateHeure)}</span>
                            <span className="text-xs text-gray-500">{formatTime(rdv.dateHeure)}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-2.5 px-4 text-center">
                          <Badge className={`${getStatusColor(rdv.statut || 'PLANIFIE')} whitespace-nowrap text-xs px-2 py-0.5`}>
                            <div className="flex items-center justify-center">
                              {getStatusIcon(rdv.statut || 'Planifié')}
                              <span className="hidden xs:inline">{rdv.statut || 'PLANIFIE'}</span>
                            </div>
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right py-2.5 px-4 whitespace-nowrap">
                          <div className="flex justify-end gap-1.5">
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="h-7 px-2 text-xs"
                              onClick={() => {
                                setSelectedRdv(rdv);
                                setDialogOpen(true);
                              }}
                            >
                              <Eye className="h-3.5 w-3.5 sm:mr-1" />
                              <span className="hidden sm:inline">Détails</span>
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="h-7 px-2 text-xs bg-blue-50 text-blue-700 hover:bg-blue-100"
                              onClick={() => {
                                // Ouvrir le modal pour changer le statut
                                setSelectedRdv(rdv);
                                setStatusDialogOpen(true);
                              }}
                            >
                              <Clock className="h-3.5 w-3.5 sm:mr-1" />
                              <span className="hidden sm:inline">Modifier statut</span>
                            </Button>
                            {rdv.statut !== 'ANNULE' && (
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 px-2 text-amber-600 border-amber-200"
                                onClick={async () => {
                                  if (window.confirm('Voulez-vous vraiment annuler ce rendez-vous ?')) {
                                    try {
                                      const response = await apiService.annulerRendezVous(rdv._id);
                                      const res: any = response;
                                      if (res?.success) {
                                        toast({
                                          title: "Rendez-vous annulé",
                                          description: "Le rendez-vous a été annulé avec succès",
                                        });
                                        fetchRdvs();
                                      } else {
                                        toast({
                                          title: "Erreur",
                                          description: "Impossible d'annuler le rendez-vous: " + (res?.message || ''),
                                          variant: "destructive",
                                        });
                                      }
                                    } catch (err: any) {
                                      toast({
                                        title: "Erreur",
                                        description: "Impossible d'annuler le rendez-vous: " + (err?.message || err),
                                        variant: "destructive",
                                      });
                                    }
                                  }
                                }}
                              >
                                <X className="h-4 w-4 mr-1" />
                                Annuler
                              </Button>
                            )}
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="h-8 px-2 text-red-600 border-red-200"
                              onClick={async () => {
                                if (window.confirm('Voulez-vous vraiment supprimer ce rendez-vous ? Cette action est irréversible.')) {
                                  try {
                                    const response = await apiService.deleteRendezVous(rdv._id);
                                    const res: any = response;
                                    if (res?.success) {
                                      toast({
                                        title: "Rendez-vous supprimé",
                                        description: "Le rendez-vous a été supprimé avec succès",
                                      });
                                      fetchRdvs();
                                    } else {
                                      toast({
                                        title: "Erreur",
                                        description: "Impossible de supprimer le rendez-vous: " + (res?.message || ''),
                                        variant: "destructive",
                                      });
                                    }
                                  } catch (err: any) {
                                    toast({
                                      title: "Erreur",
                                      description: "Impossible de supprimer le rendez-vous: " + (err?.message || err),
                                      variant: "destructive",
                                    });
                                  }
                                }
                              }}
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Supprimer
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              {/* Pagination - améliorée pour mobile */}
              {totalPages > 1 && (
                <Pagination className="mt-3 sm:mt-4">
                  <PaginationContent className="gap-0.5 sm:gap-1 mx-auto">
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} 
                        className={`${currentPage === 1 ? 'pointer-events-none opacity-50' : ''} text-xs sm:text-sm`}
                      />
                    </PaginationItem>
                    
                    {/* Adaptation mobile : Montrer moins de pages sur petits écrans */}
                    {pageNumbers.map(number => {
                      // Sur mobile, ne montrer que les pages proches de la page courante
                      const isMobile = window.innerWidth < 640;
                      const showOnMobile = !isMobile || 
                                          number === 1 || 
                                          number === totalPages || 
                                          Math.abs(number - currentPage) <= 1;
                      
                      if (!showOnMobile) {
                        if (number === 2 || number === totalPages - 1) {
                          return (
                            <PaginationItem key={`ellipsis-${number}`} className="hidden xs:flex">
                              <span className="flex h-9 w-5 items-center justify-center">...</span>
                            </PaginationItem>
                          );
                        }
                        return null;
                      }
                      
                      return (
                        <PaginationItem key={number}>
                          <PaginationLink
                            isActive={currentPage === number}
                            onClick={() => setCurrentPage(number)}
                            className="text-xs sm:text-sm h-8 sm:h-9 w-8 sm:w-9"
                          >
                            {number}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    })}
                    
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        className={`${currentPage === totalPages ? 'pointer-events-none opacity-50' : ''} text-xs sm:text-sm`}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </>
          )}
        </CardContent>
      </Card>
      {/* Dialog pour voir les détails du RDV - optimisé pour mobile */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md sm:max-w-lg w-[calc(100%-2rem)] p-4 sm:p-6">
          <DialogHeader className="pb-2">
            <DialogTitle className="text-base sm:text-lg">Détails du rendez-vous</DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              Informations complètes sur ce rendez-vous
            </DialogDescription>
          </DialogHeader>
          
          {selectedRdv && (
            <div className="space-y-3 sm:space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
                <h3 className="text-sm font-semibold text-blue-800 mb-1">Type de rendez-vous</h3>
                <div className="flex items-start gap-2">
                  <Calendar className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    {(() => {
                      let type = null;
                      if (typeof selectedRdv.typeRendezVous === 'string') {
                        type = typesRdv.find(t => String(t._id) === String(selectedRdv.typeRendezVous));
                      } else if (selectedRdv.typeRendezVous && typeof selectedRdv.typeRendezVous === 'object') {
                        type = selectedRdv.typeRendezVous;
                      }
                      if (!type) return 'Type non défini';
                      return (
                        <>
                          <div className="font-medium">{type.nom}</div>
                          {type.duree && <div className="text-sm text-blue-600">{type.duree} minutes</div>}
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
              
              <div className="border rounded-lg divide-y shadow-sm">
                <div className="p-3">
                  <h3 className="text-sm font-semibold mb-2">Informations client</h3>
                  <div className="grid grid-cols-1 xs:grid-cols-2 gap-x-4 gap-y-2">
                    <div>
                      <p className="text-xs text-gray-500">Nom</p>
                      <p className="text-sm sm:text-base">{selectedRdv.informationsClient?.nom || '-'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Prénom</p>
                      <p className="text-sm sm:text-base">{selectedRdv.informationsClient?.prenom || '-'}</p>
                    </div>
                    <div className="col-span-1 xs:col-span-2">
                      <p className="text-xs text-gray-500">Email</p>
                      <p className="break-all text-sm sm:text-base">{selectedRdv.informationsClient?.email || '-'}</p>
                    </div>
                    <div className="col-span-1 xs:col-span-2">
                      <p className="text-xs text-gray-500">Téléphone</p>
                      <p className="text-sm sm:text-base">{selectedRdv.informationsClient?.telephone || '-'}</p>
                    </div>
                  </div>
                </div>
                
                <div className="p-3">
                  <h3 className="text-sm font-semibold mb-2">Détails du rendez-vous</h3>
                  <div className="space-y-2.5">
                    <div>
                      <p className="text-xs text-gray-500">Date et heure</p>
                      <p className="text-sm sm:text-base">{formatDate(selectedRdv.dateHeure)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Statut</p>
                      <Badge className={`${getStatusColor(selectedRdv.statut || 'PLANIFIE')} text-xs sm:text-sm px-2 py-0.5`}>
                        <div className="flex items-center">
                          {getStatusIcon(selectedRdv.statut || 'PLANIFIE')}
                          {selectedRdv.statut || 'PLANIFIE'}
                        </div>
                      </Badge>
                    </div>
                    {selectedRdv.notes && (
                      <div>
                        <p className="text-xs text-gray-500">Notes</p>
                        <p className="text-xs sm:text-sm whitespace-pre-line bg-gray-50 p-2 rounded">{selectedRdv.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <DialogFooter className="flex justify-end gap-2 pt-3 sm:pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setDialogOpen(false)}
                  className="w-full sm:w-auto"
                >
                  Fermer
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog pour changer le statut du rendez-vous */}
      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent className="max-w-xs sm:max-w-sm w-[calc(100%-2rem)] p-4 sm:p-6">
          <DialogHeader className="pb-2">
            <DialogTitle className="text-base sm:text-lg">Modifier le statut</DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              Changez le statut actuel du rendez-vous
            </DialogDescription>
          </DialogHeader>
          
          {selectedRdv && (
            <div className="space-y-4">
              <div className="text-sm">
                <p className="font-medium mb-1">Client:</p>
                <p>{selectedRdv.informationsClient?.nom} {selectedRdv.informationsClient?.prenom}</p>
                <p className="text-xs text-gray-500 mt-1">{formatDate(selectedRdv.dateHeure)}</p>
              </div>
              
              <div className="space-y-2">
                <p className="text-sm font-medium">Choisir un nouveau statut:</p>
                <div className="grid gap-2">
                  <Button 
                    variant="outline" 
                    className={`justify-start font-normal ${(selectedRdv.statut || 'PLANIFIE') === 'PLANIFIE' ? 'bg-yellow-50 text-yellow-800' : ''} hover:bg-yellow-50`}
                    onClick={() => handleChangeStatus(selectedRdv._id, 'PLANIFIE')}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Planifié
                  </Button>
                  <Button 
                    variant="outline" 
                    className={`justify-start font-normal ${(selectedRdv.statut || 'PLANIFIE') === 'CONFIRME' ? 'bg-green-50 text-green-800' : ''} hover:bg-green-50`}
                    onClick={() => handleChangeStatus(selectedRdv._id, 'CONFIRME')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Confirmé
                  </Button>
                  <Button 
                    variant="outline" 
                    className={`justify-start font-normal ${(selectedRdv.statut || 'PLANIFIE') === 'EN_COURS' ? 'bg-blue-50 text-blue-800' : ''} hover:bg-blue-50`}
                    onClick={() => handleChangeStatus(selectedRdv._id, 'EN_COURS')}
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    En cours
                  </Button>
                  <Button 
                    variant="outline" 
                    className={`justify-start font-normal ${(selectedRdv.statut || 'PLANIFIE') === 'TERMINE' ? 'bg-indigo-50 text-indigo-800' : ''} hover:bg-indigo-50`}
                    onClick={() => handleChangeStatus(selectedRdv._id, 'TERMINE')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Terminé
                  </Button>
                  <Button 
                    variant="outline" 
                    className={`justify-start font-normal ${(selectedRdv.statut || 'PLANIFIE') === 'ANNULE' ? 'bg-red-50 text-red-800' : ''} hover:bg-red-50`}
                    onClick={() => handleChangeStatus(selectedRdv._id, 'ANNULE')}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Annulé
                  </Button>
                  <Button 
                    variant="outline" 
                    className={`justify-start font-normal ${(selectedRdv.statut || 'PLANIFIE') === 'REPORTE' ? 'bg-purple-50 text-purple-800' : ''} hover:bg-purple-50`}
                    onClick={() => handleChangeStatus(selectedRdv._id, 'REPORTE')}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Reporté
                  </Button>
                </div>
              </div>
              
              <DialogFooter className="flex justify-end gap-2 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setStatusDialogOpen(false)}
                  className="w-full sm:w-auto"
                >
                  Annuler
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
