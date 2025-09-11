import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Download, BarChart2, Calendar, Users, Clock } from 'lucide-react';
import apiService from '@/services/api.service';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function RapportsOperateur() {
  const [activeTab, setActiveTab] = useState('rendez-vous');
  const [loading, setLoading] = useState(false); // État de chargement des données
  const [reportData, setReportData] = useState<any>({
    appointments: {
      total: 0,
      completed: 0,
      cancelled: 0,
      upcoming: 0
    },
    clients: {
      total: 0,
      active: 0,
      new: 0
    },
    slots: {
      total: 0,
      available: 0,
      booked: 0
    }
  });
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [slotDistributionData, setSlotDistributionData] = useState<any[]>([]);

  // Couleurs pour le graphique circulaire
  const COLORS = ['#10b981', '#6366f1', '#f43f5e', '#f59e0b', '#84cc16'];

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        setLoading(true);
        console.log("Chargement des données pour les rapports...");
        
        // Récupération des données clients
        const clientsRes = await apiService.getOperatorClients();
        console.log("Réponse clients:", clientsRes);
        const clientsData = (clientsRes as any)?.data || [];
        
        // Récupération des rendez-vous
        const rdvRes = await apiService.getRendezVous();
        console.log("Réponse rendez-vous:", rdvRes);
        const rdvData = (rdvRes as any)?.data || [];

        // Récupération des créneaux disponibles
        const creneauxRes = await apiService.getAllCreneaux({
          dateFrom: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
          dateTo: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
        });
        console.log("Réponse créneaux:", creneauxRes);
        const creneauxData = (creneauxRes as any)?.data || [];
        
        // Calcul des statistiques clients
        const totalClients = clientsData.length;
        const activeClients = clientsData.filter((c: any) => c.actif !== false).length;
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const newClients = clientsData.filter((c: any) => {
          if (!c.createdAt) return false;
          const creationDate = new Date(c.createdAt);
          return creationDate > thirtyDaysAgo;
        }).length;
        
        // Calcul des statistiques rendez-vous
        const totalRdv = rdvData.length;
        const completedRdv = rdvData.filter((rdv: any) => rdv.statut === 'TERMINE').length;
        const cancelledRdv = rdvData.filter((rdv: any) => rdv.statut === 'ANNULE').length;
        const now = new Date();
        const upcomingRdv = rdvData.filter((rdv: any) => {
          if (rdv.statut !== 'CONFIRME') return false;
          const rdvDate = new Date(rdv.dateHeure);
          return rdvDate > now;
        }).length;
        
        // Calcul des statistiques créneaux
        const availableSlots = creneauxData.filter((c: any) => c.statut === 'DISPONIBLE').length;
        const bookedSlots = creneauxData.filter((c: any) => c.statut === 'RESERVE').length;
        const totalSlots = creneauxData.length;
        
        // Préparation des données mensuelles pour les graphiques
        const monthlyStats = processMonthlyData(rdvData);
        setMonthlyData(monthlyStats);
        
        // Préparation des données pour le graphique circulaire de distribution des créneaux
        const slotsDistribution = [
          { name: 'Disponibles', value: availableSlots, color: '#10b981' },
          { name: 'Réservés', value: bookedSlots, color: '#6366f1' },
          { name: 'Autres', value: totalSlots - availableSlots - bookedSlots, color: '#f59e0b' }
        ].filter(item => item.value > 0); // Ne garder que les valeurs non nulles
        
        setSlotDistributionData(slotsDistribution);
        
        // Mise à jour de l'état avec les données réelles
        setReportData({
          appointments: {
            total: totalRdv,
            completed: completedRdv,
            cancelled: cancelledRdv,
            upcoming: upcomingRdv
          },
          clients: {
            total: totalClients,
            active: activeClients,
            new: newClients
          },
          slots: {
            total: totalSlots,
            available: availableSlots,
            booked: bookedSlots
          }
        });
        
        console.log("Données chargées avec succès");
      } catch (error) {
        console.error("Erreur lors du chargement des données pour les rapports:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchReportData();
  }, []);
  
  // Fonction pour traiter les données mensuelles
  const processMonthlyData = (rdvData: any[]) => {
    // Créer un tableau pour les 6 derniers mois
    const months: { [key: string]: { name: string, complete: number, cancelled: number, total: number } } = {};
    
    // Obtenir les noms des 6 derniers mois en français
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      const monthName = date.toLocaleDateString('fr-FR', { month: 'short' });
      
      months[monthKey] = {
        name: monthName,
        complete: 0,
        cancelled: 0,
        total: 0
      };
    }
    
    // Comptage des rendez-vous par mois
    rdvData.forEach(rdv => {
      if (!rdv.dateHeure) return;
      
      const rdvDate = new Date(rdv.dateHeure);
      const monthKey = `${rdvDate.getFullYear()}-${rdvDate.getMonth() + 1}`;
      
      // Vérifier si ce mois est dans notre intervalle
      if (months[monthKey]) {
        months[monthKey].total += 1;
        
        if (rdv.statut === 'TERMINE') {
          months[monthKey].complete += 1;
        } else if (rdv.statut === 'ANNULE') {
          months[monthKey].cancelled += 1;
        }
      }
    });
    
    // Conversion en format pour Recharts
    return Object.values(months);
  };

  // Helper function to format dates
  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Get date range for reports (last 30 days)
  const getDateRange = (): string => {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    return `${formatDate(thirtyDaysAgo)} - ${formatDate(today)}`;
  };

  // Function to generate and download reports
  const downloadReport = (reportType: string) => {
    try {
      const doc = new jsPDF();
      
      // Titre du rapport et en-tête
      const today = new Date();
      const formattedDate = formatDate(today);
      
      doc.setFontSize(18);
      doc.text('APLanning - Rapport', 105, 15, { align: 'center' });
      
      doc.setFontSize(12);
      doc.text(`Type: ${getReportTitle(reportType)}`, 105, 25, { align: 'center' });
      doc.text(`Généré le: ${formattedDate}`, 105, 32, { align: 'center' });
      
      doc.text(`Période: ${getDateRange()}`, 105, 39, { align: 'center' });
      
      // Ligne de séparation
      doc.setLineWidth(0.5);
      doc.line(20, 45, 190, 45);
      
      // Contenu du rapport selon le type
      switch (reportType) {
        case 'presence':
          generatePresenceReport(doc);
          break;
        case 'creneaux':
          generateCreneauxReport(doc);
          break;
        case 'tendances':
          generateTendancesReport(doc);
          break;
        case 'demographie':
          generateDemographieReport(doc);
          break;
        case 'fidelite':
          generateFideliteReport(doc);
          break;
        case 'acquisition':
          generateAcquisitionReport(doc);
          break;
        case 'complet':
          generateCompleteReport(doc);
          break;
        default:
          doc.text('Contenu du rapport non disponible pour ce type.', 20, 60);
          break;
      }
      
      // Pied de page
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.text(`Page ${i} sur ${pageCount}`, 105, 285, { align: 'center' });
        doc.text('© APLanning', 20, 285);
      }
      
      // Téléchargement du PDF
      doc.save(`APLanning_Rapport_${reportType}_${today.toISOString().split('T')[0]}.pdf`);
      
    } catch (error) {
      console.error("Erreur lors de la génération du rapport:", error);
      alert('Une erreur est survenue lors de la génération du rapport.');
    }
  };
  
  // Helper functions for report generation
  const getReportTitle = (reportType: string): string => {
    const titles: {[key: string]: string} = {
      'presence': 'Rapport de présence',
      'creneaux': 'Rapport de créneaux',
      'tendances': 'Rapport de tendances',
      'demographie': 'Rapport démographique',
      'fidelite': 'Rapport de fidélité',
      'acquisition': 'Rapport d\'acquisition',
      'complet': 'Rapport complet'
    };
    return titles[reportType] || 'Rapport personnalisé';
  };
  
  const generatePresenceReport = (doc: jsPDF) => {
    doc.text('Statistiques de présence aux rendez-vous', 20, 60);
    
    // Tableau des statistiques de présence
    autoTable(doc, {
      startY: 70,
      head: [['Statut', 'Nombre', 'Pourcentage']],
      body: [
        ['Terminés', reportData.appointments.completed.toString(), 
         `${reportData.appointments.total > 0 ? Math.round((reportData.appointments.completed / reportData.appointments.total) * 100) : 0}%`],
        ['Annulés', reportData.appointments.cancelled.toString(), 
         `${reportData.appointments.total > 0 ? Math.round((reportData.appointments.cancelled / reportData.appointments.total) * 100) : 0}%`],
        ['À venir', reportData.appointments.upcoming.toString(), 
         `${reportData.appointments.total > 0 ? Math.round((reportData.appointments.upcoming / reportData.appointments.total) * 100) : 0}%`],
        ['Total', reportData.appointments.total.toString(), '100%']
      ],
      theme: 'grid'
    });
    
    // Ajouter des recommandations
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.text('Recommandations:', 20, finalY);
    doc.setFontSize(11);
    
    const recommendations = [
      `Le taux de complétion est de ${reportData.appointments.total > 0 ? Math.round((reportData.appointments.completed / reportData.appointments.total) * 100) : 0}%.`,
      `Le taux d'annulation est de ${reportData.appointments.total > 0 ? Math.round((reportData.appointments.cancelled / reportData.appointments.total) * 100) : 0}%.`,
    ];
    
    let recommendationY = finalY + 10;
    recommendations.forEach(rec => {
      doc.text('• ' + rec, 25, recommendationY);
      recommendationY += 8;
    });
  };
  
  const generateCreneauxReport = (doc: jsPDF) => {
    doc.text('Statistiques des créneaux', 20, 60);
    
    // Tableau des statistiques de créneaux
    autoTable(doc, {
      startY: 70,
      head: [['Statut', 'Nombre', 'Pourcentage']],
      body: [
        ['Disponibles', reportData.slots.available.toString(), 
         `${reportData.slots.total > 0 ? Math.round((reportData.slots.available / reportData.slots.total) * 100) : 0}%`],
        ['Réservés', reportData.slots.booked.toString(), 
         `${reportData.slots.total > 0 ? Math.round((reportData.slots.booked / reportData.slots.total) * 100) : 0}%`],
        ['Autres', (reportData.slots.total - reportData.slots.available - reportData.slots.booked).toString(), 
         `${reportData.slots.total > 0 ? Math.round(((reportData.slots.total - reportData.slots.available - reportData.slots.booked) / reportData.slots.total) * 100) : 0}%`],
        ['Total', reportData.slots.total.toString(), '100%']
      ],
      theme: 'grid'
    });
    
    // Ajouter des recommandations
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.text('Recommandations:', 20, finalY);
    doc.setFontSize(11);
    
    const recommendations = [
      `Taux d'occupation des créneaux: ${reportData.slots.total > 0 ? Math.round((reportData.slots.booked / reportData.slots.total) * 100) : 0}%.`,
      `Taux de disponibilité: ${reportData.slots.total > 0 ? Math.round((reportData.slots.available / reportData.slots.total) * 100) : 0}%.`,
    ];
    
    let recommendationY = finalY + 10;
    recommendations.forEach(rec => {
      doc.text('• ' + rec, 25, recommendationY);
      recommendationY += 8;
    });
  };
  
  const generateTendancesReport = (doc: jsPDF) => {
    doc.text('Tendances des rendez-vous sur les 6 derniers mois', 20, 60);
    
    // Tableau des données mensuelles
    const tableData = monthlyData.map(month => [
      month.name,
      month.total.toString(),
      month.complete.toString(),
      month.cancelled.toString(),
    ]);
    
    autoTable(doc, {
      startY: 70,
      head: [['Mois', 'Total RDV', 'Terminés', 'Annulés']],
      body: tableData,
      theme: 'grid'
    });
    
    // Ajouter des observations
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.text('Observations:', 20, finalY);
    doc.setFontSize(11);
    
    // Calcul des tendances
    const firstMonth = monthlyData[0]?.total || 0;
    const lastMonth = monthlyData[monthlyData.length - 1]?.total || 0;
    const percentChange = firstMonth > 0 ? Math.round(((lastMonth - firstMonth) / firstMonth) * 100) : 0;
    
    const observations = [
      `Évolution sur la période: ${percentChange > 0 ? '+' : ''}${percentChange}% de rendez-vous.`,
      `Mois avec le plus de rendez-vous: ${getMonthWithMostAppointments()}.`,
    ];
    
    let observationY = finalY + 10;
    observations.forEach(obs => {
      doc.text('• ' + obs, 25, observationY);
      observationY += 8;
    });
  };
  
  // Fonction pour trouver le mois avec le plus de rendez-vous
  const getMonthWithMostAppointments = (): string => {
    if (monthlyData.length === 0) return 'Aucune donnée';
    
    let maxMonth = monthlyData[0];
    monthlyData.forEach(month => {
      if (month.total > maxMonth.total) {
        maxMonth = month;
      }
    });
    
    return maxMonth.name;
  };
  
  // Autres fonctions de génération de rapport (modèles similaires)
  const generateDemographieReport = (doc: jsPDF) => {
    doc.text('Rapport démographique des clients', 20, 60);
    doc.text('Données démographiques détaillées non disponibles actuellement.', 20, 75);
    
    // Statistiques générales des clients
    autoTable(doc, {
      startY: 85,
      head: [['Métrique', 'Valeur']],
      body: [
        ['Total clients', reportData.clients.total.toString()],
        ['Clients actifs', reportData.clients.active.toString()],
        ['Nouveaux clients (30 derniers jours)', reportData.clients.new.toString()],
        ['Taux d\'activité', `${reportData.clients.total > 0 ? Math.round((reportData.clients.active / reportData.clients.total) * 100) : 0}%`]
      ],
      theme: 'grid'
    });
  };
  
  const generateFideliteReport = (doc: jsPDF) => {
    doc.text('Rapport de fidélité des clients', 20, 60);
    doc.text('Analyse détaillée de la fidélité non disponible actuellement.', 20, 75);
    
    // Statistiques générales
    autoTable(doc, {
      startY: 85,
      head: [['Métrique', 'Valeur']],
      body: [
        ['Rendez-vous par client (moyenne)', (reportData.clients.total > 0 ? (reportData.appointments.total / reportData.clients.total).toFixed(2) : '0')],
        ['Clients avec rendez-vous complétés', 'Données non disponibles'],
        ['Clients avec rendez-vous annulés', 'Données non disponibles']
      ],
      theme: 'grid'
    });
  };
  
  const generateAcquisitionReport = (doc: jsPDF) => {
    doc.text('Rapport d\'acquisition des clients', 20, 60);
    
    // Statistiques d'acquisition
    autoTable(doc, {
      startY: 70,
      head: [['Période', 'Nouveaux clients']],
      body: [
        ['30 derniers jours', reportData.clients.new.toString()],
        ['Total historique', reportData.clients.total.toString()]
      ],
      theme: 'grid'
    });
    
    // Taux de croissance
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.text('Analyse:', 20, finalY);
    
    // Si nous avons des données sur plus de temps, nous pourrions calculer un vrai taux de croissance
    const growthRate = reportData.clients.total > 0 ? Math.round((reportData.clients.new / reportData.clients.total) * 100) : 0;
    
    doc.setFontSize(11);
    doc.text(`• Taux de nouveaux clients: ${growthRate}% de la base client totale sont de nouveaux clients (30 derniers jours).`, 25, finalY + 10);
  };
  
  const generateCompleteReport = (doc: jsPDF) => {
    // Page 1: Vue d'ensemble
    doc.text('Vue d\'ensemble', 20, 60);
    
    // Tableau récapitulatif
    autoTable(doc, {
      startY: 70,
      head: [['Catégorie', 'Métrique', 'Valeur']],
      body: [
        ['Rendez-vous', 'Total', reportData.appointments.total.toString()],
        ['Rendez-vous', 'Terminés', reportData.appointments.completed.toString()],
        ['Rendez-vous', 'Annulés', reportData.appointments.cancelled.toString()],
        ['Rendez-vous', 'À venir', reportData.appointments.upcoming.toString()],
        ['Clients', 'Total', reportData.clients.total.toString()],
        ['Clients', 'Actifs', reportData.clients.active.toString()],
        ['Clients', 'Nouveaux (30j)', reportData.clients.new.toString()],
        ['Créneaux', 'Total', reportData.slots.total.toString()],
        ['Créneaux', 'Disponibles', reportData.slots.available.toString()],
        ['Créneaux', 'Réservés', reportData.slots.booked.toString()]
      ],
      theme: 'grid'
    });
    
    // Nouvelle page pour les tendances
    doc.addPage();
    doc.text('Tendances des rendez-vous', 20, 20);
    
    // Tableau des tendances
    const tableData = monthlyData.map(month => [
      month.name,
      month.total.toString(),
      month.complete.toString(),
      month.cancelled.toString(),
    ]);
    
    autoTable(doc, {
      startY: 30,
      head: [['Mois', 'Total RDV', 'Terminés', 'Annulés']],
      body: tableData,
      theme: 'grid'
    });
    
    // Nouvelle page pour les conclusions
    doc.addPage();
    doc.text('Conclusions et recommandations', 20, 20);
    
    doc.setFontSize(11);
    let y = 35;
    
    // Taux de complétion
    const completionRate = reportData.appointments.total > 0 
      ? Math.round((reportData.appointments.completed / reportData.appointments.total) * 100) 
      : 0;
      
    // Taux d'occupation
    const occupancyRate = reportData.slots.total > 0 
      ? Math.round((reportData.slots.booked / reportData.slots.total) * 100) 
      : 0;
    
    // Rendez-vous par client
    const appointmentsPerClient = reportData.clients.total > 0 
      ? (reportData.appointments.total / reportData.clients.total).toFixed(2) 
      : '0';
    
    // Convertir en nombre pour la comparaison
    const appointmentsPerClientNum = parseFloat(appointmentsPerClient);
    
    const conclusions = [
      `Taux de complétion des rendez-vous: ${completionRate}%`,
      `Taux d'occupation des créneaux: ${occupancyRate}%`,
      `Moyenne de rendez-vous par client: ${appointmentsPerClient}`,
      `Croissance de la clientèle: ${reportData.clients.new} nouveaux clients (30 derniers jours)`,
      '',
      'Recommandations:',
      `• ${completionRate < 70 ? 'Améliorer le taux de présence aux rendez-vous.' : 'Maintenir l\'excellent taux de présence.'}`,
      `• ${occupancyRate < 50 ? 'Optimiser la disponibilité des créneaux.' : 'Maintenir la bonne gestion des créneaux.'}`,
      `• ${appointmentsPerClientNum < 1.5 ? 'Encourager les clients à prendre plus de rendez-vous.' : 'Continuer à fidéliser la clientèle.'}`
    ];
    
    conclusions.forEach(line => {
      doc.text(line, 20, y);
      y += 10;
    });
  };

  return (
    <div className="container mx-auto py-4 sm:py-6 px-2 sm:px-4 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-2 sm:gap-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Rapports et Statistiques</h1>
          <p className="text-gray-600">Analysez vos données et exportez des rapports détaillés</p>
        </div>
        <div>
          <Button onClick={() => downloadReport('complet')} className="w-full sm:w-auto">
            <Download className="mr-2 h-4 w-4" />
            Exporter le rapport complet
          </Button>
        </div>
      </div>

      {/* Indicateur de chargement */}
      {loading && (
        <div className="flex justify-center items-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-2">Chargement des données...</span>
        </div>
      )}

      {/* Date range indicator */}
      <Card className="mb-4">
        <CardContent className="py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium">Période: {getDateRange()}</span>
            </div>
            <span className="text-xs text-gray-500">Les données sont actualisées quotidiennement</span>
          </div>
        </CardContent>
      </Card>

      {/* Key metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Total Rendez-vous</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">{reportData.appointments.total}</div>
                <p className="text-xs text-green-600">
                  {reportData.appointments.upcoming} à venir
                </p>
              </div>
              <Calendar className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Taux de complétion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">
                  {reportData.appointments.total > 0
                    ? Math.round((reportData.appointments.completed / reportData.appointments.total) * 100)
                    : 0}%
                </div>
                <p className="text-xs text-amber-600">
                  {reportData.appointments.cancelled} annulés
                </p>
              </div>
              <BarChart2 className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Total Clients</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">{reportData.clients.total}</div>
                <p className="text-xs text-green-600">
                  +{reportData.clients.new} nouveaux
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Créneaux disponibles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">{reportData.slots.available}</div>
                <p className="text-xs text-gray-500">
                  sur {reportData.slots.total} créneaux
                </p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for different report types */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="rendez-vous">Rendez-vous</TabsTrigger>
          <TabsTrigger value="clients">Clients</TabsTrigger>
          <TabsTrigger value="revenus">Revenus</TabsTrigger>
          <TabsTrigger value="personnalise">Personnalisé</TabsTrigger>
        </TabsList>

        <TabsContent value="rendez-vous" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Rapport de Rendez-vous</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <p className="text-sm text-gray-600">
                  Explorez les données détaillées sur vos rendez-vous, y compris les taux de présence, les annulations,
                  et les types de rendez-vous les plus populaires.
                </p>
                
                {/* Graphique des rendez-vous par mois */}
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-4 flex items-center gap-2">
                    <BarChart2 className="h-4 w-4" />
                    Évolution des rendez-vous sur les 6 derniers mois
                  </h3>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip 
                          formatter={(value, name) => {
                            const labels = {
                              total: 'Total',
                              complete: 'Terminés',
                              cancelled: 'Annulés'
                            };
                            return [value, labels[name as keyof typeof labels] || name];
                          }}
                        />
                        <Legend />
                        <Bar dataKey="total" name="Total RDV" fill="#6366f1" />
                        <Bar dataKey="complete" name="Terminés" fill="#10b981" />
                        <Bar dataKey="cancelled" name="Annulés" fill="#f43f5e" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border rounded-lg p-4">
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Rapport de présence
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">Analyse des taux de présence et d'absence</p>
                    <Button variant="outline" size="sm" onClick={() => downloadReport('presence')}>
                      <Download className="h-3 w-3 mr-1" /> Télécharger
                    </Button>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Rapport de créneaux
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">Distribution des rendez-vous par créneau horaire</p>
                    <Button variant="outline" size="sm" onClick={() => downloadReport('creneaux')}>
                      <Download className="h-3 w-3 mr-1" /> Télécharger
                    </Button>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                      <BarChart2 className="h-4 w-4" />
                      Rapport de tendances
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">Évolution des rendez-vous sur la période</p>
                    <Button variant="outline" size="sm" onClick={() => downloadReport('tendances')}>
                      <Download className="h-3 w-3 mr-1" /> Télécharger
                    </Button>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <div className="text-sm font-medium mb-2">Fonctionnalités à venir</div>
                  <ul className="text-sm text-gray-600 list-disc pl-5 space-y-1">
                    <li>Rapports de satisfaction client</li>
                    <li>Analyse des temps d'attente</li>
                    <li>Comparaison avec les périodes précédentes</li>
                    <li>Rapports de performance par type de rendez-vous</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clients" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Rapport de Clients</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <p className="text-sm text-gray-600">
                  Analysez les données de votre clientèle, y compris les profils démographiques, la fidélité,
                  et les comportements de réservation.
                </p>
                
                {/* Graphique de distribution des créneaux */}
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-4 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Distribution des créneaux
                  </h3>
                  <div className="h-72 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={slotDistributionData}
                          cx="50%"
                          cy="50%"
                          labelLine={true}
                          label={({ name, value }) => {
                            // Calculer le pourcentage manuellement
                            const sum = slotDistributionData.reduce((acc, entry) => acc + entry.value, 0);
                            const percentage = sum > 0 && typeof value === 'number' ? Math.round((value / sum) * 100) : 0;
                            return `${name}: ${percentage}%`;
                          }}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {slotDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value, name) => {
                            return [`${value} créneaux`, name];
                          }}
                        />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border rounded-lg p-4">
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Rapport démographique
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">Analyse de l'âge, du genre et de la localisation</p>
                    <Button variant="outline" size="sm" onClick={() => downloadReport('demographie')}>
                      <Download className="h-3 w-3 mr-1" /> Télécharger
                    </Button>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                      <BarChart2 className="h-4 w-4" />
                      Rapport de fidélité
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">Fréquence des rendez-vous par client</p>
                    <Button variant="outline" size="sm" onClick={() => downloadReport('fidelite')}>
                      <Download className="h-3 w-3 mr-1" /> Télécharger
                    </Button>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Rapport d'acquisition
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">Évolution du nombre de nouveaux clients</p>
                    <Button variant="outline" size="sm" onClick={() => downloadReport('acquisition')}>
                      <Download className="h-3 w-3 mr-1" /> Télécharger
                    </Button>
                  </div>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                  <div className="text-sm font-medium text-blue-800 mb-2">Conseil</div>
                  <p className="text-sm text-blue-700">
                    Utilisez les rapports clients pour identifier vos meilleurs clients et mettre en place des 
                    programmes de fidélité ciblés.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenus" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Rapport de Revenus</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Module de rapports financiers en cours de développement. Cette fonctionnalité sera disponible
                  dans une prochaine mise à jour de la plateforme.
                </p>
                
                <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
                  <div className="text-sm font-medium text-amber-800 mb-2">Fonctionnalité à venir</div>
                  <p className="text-sm text-amber-700">
                    Les rapports de revenus vous permettront d'analyser vos performances financières,
                    les services les plus rentables, et les tendances de revenus sur différentes périodes.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <h3 className="font-medium mb-2 flex items-center gap-2 text-gray-400">
                      <BarChart2 className="h-4 w-4" />
                      Rapport financier mensuel
                    </h3>
                    <p className="text-sm text-gray-400 mb-4">Synthèse des revenus et des dépenses</p>
                    <Button variant="outline" size="sm" disabled>
                      <Download className="h-3 w-3 mr-1" /> Bientôt disponible
                    </Button>
                  </div>
                  
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <h3 className="font-medium mb-2 flex items-center gap-2 text-gray-400">
                      <BarChart2 className="h-4 w-4" />
                      Analyse de rentabilité
                    </h3>
                    <p className="text-sm text-gray-400 mb-4">Performance par service et par période</p>
                    <Button variant="outline" size="sm" disabled>
                      <Download className="h-3 w-3 mr-1" /> Bientôt disponible
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="personnalise" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Rapports personnalisés</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Créez des rapports sur mesure en sélectionnant les données qui vous intéressent et la période d'analyse.
                </p>
                
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <div className="text-sm font-medium mb-2">Fonctionnalité en développement</div>
                  <p className="text-sm text-gray-600">
                    Le générateur de rapports personnalisés sera disponible prochainement. Cette fonctionnalité
                    vous permettra de sélectionner précisément les métriques à inclure dans vos rapports.
                  </p>
                </div>
                
                <div className="flex items-center justify-center p-8 border rounded-lg">
                  <div className="text-center">
                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-gray-500 mb-2">Créer un rapport personnalisé</h3>
                    <p className="text-sm text-gray-400 mb-4 max-w-md mx-auto">
                      Cette fonctionnalité sera bientôt disponible. Vous pourrez sélectionner les données à inclure
                      et générer des rapports adaptés à vos besoins spécifiques.
                    </p>
                    <Button disabled>Bientôt disponible</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
