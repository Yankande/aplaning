// /api/types-rdv/{typeId}/plages-disponibles API Endpoint
// Cette nouvelle API retourne les plages de créneaux disponibles pour un type de RDV
// au lieu des créneaux individuels

import { Request, Response } from 'express';
import PlageCreneau from '../models/PlageCreneau';
import { parseISO, isValid, getDay } from 'date-fns';

export const getPlagesDisponiblesByType = async (req: Request, res: Response): Promise<void> => {
  try {
    const typeRdvId = req.params.id;
    const { dateFrom, dateTo } = req.query;
    
    if (!typeRdvId) {
      res.status(400).json({ success: false, message: 'Type de rendez-vous requis' });
      return;
    }
    
    console.log('[getPlagesDisponiblesByType] Requête:', {
      typeRdvId,
      dateFrom,
      dateTo
    });
    
    // Construire le filtre
    const filter: any = {
      typeRendezVous: typeRdvId,
      statut: 'ACTIF'
    };
    
    // Filtrage par date
    if (dateFrom || dateTo) {
      if (dateFrom) {
        const fromDate = parseISO(dateFrom as string);
        if (isValid(fromDate)) {
          // Pour les plages récurrentes, on vérifie si la plage inclut cette période
          // Pour une plage récurrente: dateDebut <= dateTo && dateFin >= dateFrom
          filter.dateFin = { $gte: fromDate };
        } else {
          res.status(400).json({ success: false, message: 'Format de date invalide pour dateFrom' });
          return;
        }
      }
      
      if (dateTo) {
        const toDate = parseISO(dateTo as string);
        if (isValid(toDate)) {
          // Pour que la plage couvre la période demandée
          filter.dateDebut = { $lte: toDate };
        } else {
          res.status(400).json({ success: false, message: 'Format de date invalide pour dateTo' });
          return;
        }
      }
    }
    
    console.log('[getPlagesDisponiblesByType] Filtre:', filter);
    
    // Récupérer les plages
    const plages = await PlageCreneau.find(filter)
      .populate('typeRendezVous', 'nom duree')
      .sort({ dateDebut: 1 })
      .lean();
    
    console.log(`[getPlagesDisponiblesByType] ${plages.length} plages trouvées`);
    
    // Transformer les plages pour obtenir les jours disponibles
    const joursDisponibles: Set<string> = new Set();
    
    plages.forEach(plage => {
      const dateDebut = new Date(plage.dateDebut);
      const dateFin = new Date(plage.dateFin);
      
      // Pour les plages non récurrentes, on ajoute directement la date
      if (!plage.estRecurrent) {
        // Format: YYYY-MM-DD
        const dateKey = dateDebut.toISOString().split('T')[0];
        joursDisponibles.add(dateKey);
        return;
      }
      
      // Pour les plages récurrentes, on génère tous les jours dans la plage
      // qui correspondent aux jours de la semaine configurés
      const joursDeLaSemaine = plage.jours || [0, 1, 2, 3, 4, 5, 6]; // Par défaut, tous les jours
      
      // Limiter la génération aux dates dans la plage demandée
      let dateActuelle = new Date(dateDebut);
      const dateFinPlage = dateTo ? 
        new Date(Math.min(dateFin.getTime(), parseISO(dateTo as string).getTime())) : 
        dateFin;
      
      while (dateActuelle <= dateFinPlage) {
        const jourSemaine = getDay(dateActuelle); // 0=dimanche, 1=lundi, etc.
        
        // Si le jour de la semaine est inclus dans la configuration de la plage
        if (joursDeLaSemaine.includes(jourSemaine)) {
          // Vérifier si cette date spécifique n'est pas une exception
          const estException = plage.exceptions?.some(exc => {
            const dateExc = new Date(exc);
            return dateExc.getFullYear() === dateActuelle.getFullYear() &&
                   dateExc.getMonth() === dateActuelle.getMonth() &&
                   dateExc.getDate() === dateActuelle.getDate();
          });
          
          if (!estException) {
            // Format: YYYY-MM-DD
            const dateKey = dateActuelle.toISOString().split('T')[0];
            joursDisponibles.add(dateKey);
          }
        }
        
        // Passer au jour suivant
        dateActuelle.setDate(dateActuelle.getDate() + 1);
      }
    });
    
    // Convertir l'ensemble en tableau et trier
    const joursDisponiblesArray = Array.from(joursDisponibles).sort();
    
    console.log(`[getPlagesDisponiblesByType] ${joursDisponiblesArray.length} jours disponibles identifiés`);
    
    // Réponse avec les données enrichies
    res.json({
      success: true,
      data: {
        plages,
        joursDisponibles: joursDisponiblesArray
      }
    });
    
  } catch (error) {
    console.error('[getPlagesDisponiblesByType] Erreur:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};
