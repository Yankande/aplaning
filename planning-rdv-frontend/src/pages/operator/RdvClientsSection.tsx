import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import ApiService from '@/services/api.service';
import type { RendezVous, TypeRendezVous } from '@/types';
import typeRendezVousService from '@/services/typeRendezVous.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const RdvClientsSection: React.FC = () => {
  const [rdvs, setRdvs] = useState<RendezVous[]>([]);
  const [typesRdv, setTypesRdv] = useState<TypeRendezVous[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statut, setStatut] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchTypesRdv();
  }, []);

  useEffect(() => {
    fetchRdvs();
  }, [statut, search]);
  
  // Hook pour monitorer les changements dans les rendez-vous
  useEffect(() => {
    if (rdvs.length > 0) {
      // console.log("Statuts des rendez-vous après mise à jour:", 
      //   rdvs.map(rdv => ({ 
      //     id: rdv._id, 
      //     statut: rdv.statut || 'NON_DEFINI',
      //     client: rdv.informationsClient?.nom
      //   }))
      // );
    }
  }, [rdvs]);

  const fetchTypesRdv = async () => {
    try {
      const types = await typeRendezVousService.getTypesRendezVous();
      setTypesRdv(types);
    } catch {}
  };

  const fetchRdvs = async () => {
    setLoading(true); // Définir l'état de chargement à true
    setError('');
    try {
      // Appel API backend pour récupérer les RDV de l'opérateur connecté
      const response = await ApiService.getRendezVous();
    //  console.log("Réponse API rendez-vous:", response); // Pour déboguer
      
      let data: RendezVous[] = Array.isArray((response as any)?.data) ? (response as any).data : [];
      console.log("Données des rendez-vous:", data); // Pour déboguer
      
      // Log détaillé de chaque rendez-vous pour déboguer
      data.forEach((rdv, index) => {
        console.log(`RDV ${index + 1}:`, { 
          id: rdv._id, 
          client: rdv.informationsClient?.nom + ' ' + rdv.informationsClient?.prenom,
          email: rdv.informationsClient?.email,
          date: rdv.dateHeure,
          statut: rdv.statut || "PLANIFIE", // Statut par défaut si non défini
          statutType: typeof rdv.statut
        });
        
        // Fixer le statut si non défini
        if (!rdv.statut) {
         // console.log(`Correction du statut pour RDV ${rdv._id} - était: ${rdv.statut}`);
          rdv.statut = "PLANIFIE";
        }
      });
      
      // Filtrage côté client (statut, recherche client)
      if (statut) {
        data = data.filter(rdv => rdv.statut === statut);
      }
      if (search) {
        data = data.filter(rdv => {
          const client = typeof rdv.client === 'string' ? rdv.client : rdv.informationsClient?.nom + ' ' + rdv.informationsClient?.prenom;
          return client?.toLowerCase().includes(search.toLowerCase());
        });
      }
      setRdvs(data);
    } catch (err: any) {
    //  console.error("Erreur lors du chargement des RDV:", err);
      setError('Erreur lors du chargement des RDV');
    }
    setLoading(false);
  };

  const handleAnnuler = async (rdvId: string) => {
    if (!window.confirm('Confirmer l\'annulation de ce rendez-vous ?')) return;
    try {
      await ApiService.deleteRendezVous(rdvId);
      fetchRdvs();
    } catch (err) {
      alert('Erreur lors de l\'annulation');
    }
  };
  
  const handleModifyRdv = () => {
    // Rediriger vers la page de modification du rendez-vous
    // ou afficher un modal de modification
    alert("Fonctionnalité de modification à implémenter");
   // console.log("Modifier rendez-vous:", rdv);
  };
  
  const handleViewDetails = (rdv: RendezVous) => {
    // Afficher les détails du rendez-vous
  //  console.log("Afficher détails du rendez-vous:", rdv);
    alert(`
      Détails du rendez-vous:
      Client: ${rdv.informationsClient?.nom} ${rdv.informationsClient?.prenom}
      Email: ${rdv.informationsClient?.email}
      Téléphone: ${rdv.informationsClient?.telephone || 'Non spécifié'}
      Date: ${new Date(rdv.dateHeure).toLocaleDateString()}
      Heure: ${new Date(rdv.dateHeure).toLocaleTimeString()}
      Statut: ${rdv.statut || 'PLANIFIE'}
      Notes: ${rdv.notes || 'Aucune note'}
    `);
  };
  
  const handleChangeStatus = async (rdvId: string, newStatus: string) => {
    try {
      // S'assurer qu'un statut valide est toujours envoyé
      const validStatus = newStatus || 'PLANIFIE';
     // console.log(`Mise à jour du statut de ${rdvId} à ${validStatus}`);
      
      await ApiService.updateRendezVousStatus(rdvId, validStatus);
      
      // Force refresh
      await fetchRdvs();
    } catch (err) {
    //  console.error('Erreur lors du changement de statut:', err);
      alert('Erreur lors du changement de statut');
    }
  };

  // Fonction pour exporter les rendez-vous en PDF
  const exportAppointmentsToPDF = () => {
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
      doc.text('Liste des rendez-vous clients', 105, 15, { align: 'center' });
      
      doc.setFontSize(12);
      doc.text(`Généré le: ${formattedDate}`, 105, 25, { align: 'center' });
      
      if (statut) {
        doc.text(`Filtre: ${statut}`, 105, 32, { align: 'center' });
      }
      
      // Préparer les données pour le tableau
      const tableData = rdvs.map(rdv => {
        const typeNom = typeof rdv.typeRendezVous === 'string'
          ? (typesRdv.find(t => String(t._id) === String(rdv.typeRendezVous))?.nom || 'Type inconnu')
          : (rdv.typeRendezVous?.nom || 'Type non défini');
          
        const client = rdv.informationsClient?.nom && rdv.informationsClient?.prenom
          ? `${rdv.informationsClient.nom} ${rdv.informationsClient.prenom}`
          : (typeof rdv.client === 'string' ? rdv.client : 'Client inconnu');
        
        const date = rdv.dateHeure?.slice(0,10) || '';
        const heure = rdv.dateHeure?.slice(11,16) || '';
        
        let statutAffiche = '';
        switch(rdv.statut || 'PLANIFIE') {
          case 'PLANIFIE': statutAffiche = 'Planifié'; break;
          case 'CONFIRME': statutAffiche = 'Confirmé'; break;
          case 'EN_COURS': statutAffiche = 'En cours'; break;
          case 'TERMINE': statutAffiche = 'Terminé'; break;
          case 'ANNULE': statutAffiche = 'Annulé'; break;
          case 'REPORTE': statutAffiche = 'Reporté'; break;
          default: statutAffiche = 'Non défini';
        }
        
        return [client, typeNom, date, heure, statutAffiche];
      });
      
      // Générer le tableau avec autoTable
      autoTable(doc, {
        startY: 40,
        head: [['Client', 'Type', 'Date', 'Heure', 'Statut']],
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
          0: { cellWidth: 50 }, // Client
          1: { cellWidth: 40 }, // Type
          2: { cellWidth: 25 }, // Date
          3: { cellWidth: 20 }, // Heure
          4: { cellWidth: 25 }  // Statut
        }
      });
      
      // Ajouter des statistiques
      const finalY = (doc as any).lastAutoTable.finalY + 15;
      
      // Compter les rendez-vous par statut
      const planifies = rdvs.filter(r => (r.statut || 'PLANIFIE') === 'PLANIFIE').length;
      const confirmes = rdvs.filter(r => (r.statut || 'PLANIFIE') === 'CONFIRME').length;
      const enCours = rdvs.filter(r => (r.statut || 'PLANIFIE') === 'EN_COURS').length;
      const termines = rdvs.filter(r => (r.statut || 'PLANIFIE') === 'TERMINE').length;
      const annules = rdvs.filter(r => (r.statut || 'PLANIFIE') === 'ANNULE').length;
      
      doc.setFontSize(14);
      doc.text('Statistiques des rendez-vous', 20, finalY);
      
      doc.setFontSize(10);
      doc.text(`Total: ${rdvs.length} rendez-vous`, 20, finalY + 10);
      doc.text(`Planifiés: ${planifies}`, 20, finalY + 18);
      doc.text(`Confirmés: ${confirmes}`, 20, finalY + 26);
      doc.text(`En cours: ${enCours}`, 20, finalY + 34);
      doc.text(`Terminés: ${termines}`, 20, finalY + 42);
      doc.text(`Annulés: ${annules}`, 20, finalY + 50);
      
      // Ajouter le pied de page
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.text(`Page ${i} sur ${pageCount}`, 105, 285, { align: 'center' });
        doc.text(`Total: ${rdvs.length} rendez-vous`, 20, 285);
        doc.text('© APLanning', 180, 285);
      }
      
      // Télécharger le PDF
      doc.save(`APLanning_Rendez-vous_${today.toISOString().split('T')[0]}.pdf`);
      
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error);
      alert('Une erreur est survenue lors de la génération du PDF.');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Liste des rendez-vous clients</h2>
      <div className="flex flex-wrap gap-2 mb-4">
        <input type="text" placeholder="Rechercher client..." className="border px-2 py-1 rounded" value={search} onChange={e => setSearch(e.target.value)} />
        <select className="border px-2 py-1 rounded" value={statut} onChange={e => setStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="PLANIFIE">Planifié</option>
          <option value="CONFIRME">Confirmé</option>
          <option value="EN_COURS">En cours</option>
          <option value="TERMINE">Terminé</option>
          <option value="ANNULE">Annulé</option>
        </select>
        <Button 
          variant="outline" 
          onClick={fetchRdvs} 
          className="flex items-center gap-1"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0z"></path>
            <path d="M12 7v5l3 3"></path>
          </svg>
          Actualiser
        </Button>
        <Button
          variant="outline"
          onClick={exportAppointmentsToPDF}
          className="flex items-center gap-1"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          Exporter PDF
        </Button>
      </div>
      {loading ? (
        <div className="text-gray-500">Chargement...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : (
        <table className="w-full border rounded shadow text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2">Client</th>
              <th className="p-2">Type</th>
              <th className="p-2">Date</th>
              <th className="p-2">Heure</th>
              <th className="p-2 flex items-center gap-1">
                Statut
                <span title="Cliquez sur le statut pour le modifier" className="text-xs text-gray-500 cursor-help">
                  (modifiable)
                </span>
              </th>
              <th className="p-2">Opérations</th>
            </tr>
          </thead>
          <tbody>
            {rdvs.length === 0 ? (
              <tr><td colSpan={6} className="p-2 text-center text-gray-400">Aucun rendez-vous trouvé</td></tr>
            ) : rdvs.map(rdv => (
              <tr key={rdv._id}>
                <td className="p-2">
                  {rdv.informationsClient?.nom && rdv.informationsClient?.prenom
                    ? `${rdv.informationsClient.nom} ${rdv.informationsClient.prenom}`
                    : (typeof rdv.client === 'string' ? rdv.client : 'Client inconnu')}
                </td>
                <td className="p-2">
                  {typeof rdv.typeRendezVous === 'string'
                    ? (Array.isArray(typesRdv)
                        ? (typesRdv.find(t => String(t._id) === String(rdv.typeRendezVous))?.nom || <span className="text-red-500">Type inconnu</span>)
                        : <span className="text-red-500">Type inconnu</span>)
                    : (rdv.typeRendezVous?.nom || <span className="text-red-500">Type non défini</span>)}
                </td>
                <td className="p-2">{rdv.dateHeure?.slice(0,10)}</td>
                <td className="p-2">{rdv.dateHeure?.slice(11,16)}</td>
                <td className="p-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button 
                        id={`status-trigger-${rdv._id}`}
                        size="sm" 
                        variant="outline" 
                        className="flex gap-2 items-center border border-gray-300 w-full"
                      >
                        <span className={`px-2 py-1 rounded ${
                          (rdv.statut || 'PLANIFIE') === 'CONFIRME' ? 'bg-green-100 text-green-800' : 
                          (rdv.statut || 'PLANIFIE') === 'ANNULE' ? 'bg-red-100 text-red-800' : 
                          (rdv.statut || 'PLANIFIE') === 'EN_COURS' ? 'bg-blue-100 text-blue-800' :
                          (rdv.statut || 'PLANIFIE') === 'TERMINE' ? 'bg-purple-100 text-purple-800' :
                          (rdv.statut || 'PLANIFIE') === 'PLANIFIE' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100'
                        }`}>
                          {(rdv.statut || 'PLANIFIE') === 'PLANIFIE' ? 'Planifié' :
                           (rdv.statut || 'PLANIFIE') === 'CONFIRME' ? 'Confirmé' :
                           (rdv.statut || 'PLANIFIE') === 'EN_COURS' ? 'En cours' :
                           (rdv.statut || 'PLANIFIE') === 'TERMINE' ? 'Terminé' :
                           (rdv.statut || 'PLANIFIE') === 'ANNULE' ? 'Annulé' : 
                           (rdv.statut || 'PLANIFIE') === 'REPORTE' ? 'Reporté' : 
                           'Non défini'}
                        </span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 shadow-lg border border-gray-300">
                      <div className="grid gap-1 p-2">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className={`justify-start font-normal hover:bg-yellow-50 ${(rdv.statut || 'PLANIFIE') === 'PLANIFIE' ? 'bg-yellow-50 text-yellow-800' : ''}`}
                          onClick={() => handleChangeStatus(rdv._id, 'PLANIFIE')}
                        >
                          Planifié
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className={`justify-start font-normal hover:bg-green-50 ${(rdv.statut || 'PLANIFIE') === 'CONFIRME' ? 'bg-green-50 text-green-800' : ''}`}
                          onClick={() => handleChangeStatus(rdv._id, 'CONFIRME')}
                        >
                          Confirmé
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className={`justify-start font-normal hover:bg-blue-50 ${(rdv.statut || 'PLANIFIE') === 'EN_COURS' ? 'bg-blue-50 text-blue-800' : ''}`}
                          onClick={() => handleChangeStatus(rdv._id, 'EN_COURS')}
                        >
                          En cours
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className={`justify-start font-normal hover:bg-purple-50 ${(rdv.statut || 'PLANIFIE') === 'TERMINE' ? 'bg-purple-50 text-purple-800' : ''}`}
                          onClick={() => handleChangeStatus(rdv._id, 'TERMINE')}
                        >
                          Terminé
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className={`justify-start font-normal hover:bg-red-50 ${(rdv.statut || 'PLANIFIE') === 'ANNULE' ? 'bg-red-50 text-red-800' : ''}`}
                          onClick={() => handleChangeStatus(rdv._id, 'ANNULE')}
                        >
                          Annulé
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className={`justify-start font-normal hover:bg-orange-50 ${(rdv.statut || 'PLANIFIE') === 'REPORTE' ? 'bg-orange-50 text-orange-800' : ''}`}
                          onClick={() => handleChangeStatus(rdv._id, 'REPORTE')}
                        >
                          Reporté
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                </td>
                <td className="p-2 flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="bg-blue-50 text-blue-700 hover:bg-blue-100"
                    onClick={() => {
                      const element = document.getElementById(`status-trigger-${rdv._id}`);
                      if (element) element.click();
                    }}
                  >
                    Modifier statut
                  </Button>
                  {rdv.statut !== 'ANNULE' && (
                    <Button size="sm" variant="destructive" onClick={() => handleAnnuler(rdv._id)}>Annuler</Button>
                  )}
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleViewDetails(rdv)}
                    className="bg-blue-50 text-blue-700 hover:bg-blue-100"
                  >
                    Détails
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleModifyRdv()}
                    className="bg-orange-50 text-orange-700 hover:bg-orange-100"
                  >
                    Modifier
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default RdvClientsSection;
