// controllers/creneauCapaciteController.ts
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import CreneauReserve from '../models/CreneauReserve';
import User from '../models/User';
import RendezVous from '../models/RendezVous';
import { sendConfirmationEmail } from '../services/emailService';
import { v4 as uuidv4 } from 'uuid';

const { ObjectId } = mongoose.Types;

// Helper function to validate ObjectId
function asObjectId(id?: string) {
  if (!id) return undefined;
  if (!ObjectId.isValid(id)) throw new Error('INVALID_OBJECT_ID');
  return new ObjectId(id);
}

/**
 * Récupère les créneaux disponibles avec leur capacité de réservation restante
 */
export const getCreneauxAvecCapacite = async (req: Request, res: Response): Promise<void> => {
  try {
    const { date, typeRdvId, dateFrom, dateTo } = req.query as { date?: string; typeRdvId?: string; dateFrom?: string; dateTo?: string };
    
    // Construire le filtre de base
    const filter: any = { statut: 'DISPONIBLE' };
    
    if (typeRdvId) {
      try { filter.typeRendezVous = asObjectId(typeRdvId); }
      catch { res.status(400).json({ success: false, message: 'typeRdvId invalide.' }); return; }
    }
    
    // Filtrer par date
    if (date) {
      // Filtre sur la journée indiquée
      const start = new Date(date);
      if (isNaN(start.getTime())) {
        res.status(400).json({ success: false, message: 'date invalide.' });
        return;
      }
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setHours(23, 59, 59, 999);
      filter.dateHeure = { $gte: start, $lte: end };
    } else if (dateFrom || dateTo) {
      filter.dateHeure = {};
      
      if (dateFrom) {
        const tempDate = new Date(dateFrom);
        if (!isNaN(tempDate.getTime())) {
          filter.dateHeure.$gte = tempDate;
        }
      }
      
      if (dateTo) {
        const tempDate = new Date(dateTo);
        if (!isNaN(tempDate.getTime())) {
          filter.dateHeure.$lte = tempDate;
        }
      }
    }
    
    // Récupérer les créneaux disponibles
    const creneaux = await CreneauReserve.find(filter)
      .populate('typeRendezVous', 'nom actif duree')
      .populate('formulaireId', 'nom description')
      .populate('plageCreneauId', 'statut')
      .sort({ dateHeure: 1 })
      .lean();
    
    // Filtrer les créneaux provenant de plages inactives
    const creneauxFiltres = creneaux.filter(creneau => {
      if (!creneau.plageCreneauId) return true;
      return (creneau.plageCreneauId as any)?.statut === 'ACTIF';
    });
    
    // Récupérer le nombre de réservations actives pour chaque créneau
    const creneauxIds = creneauxFiltres.map(c => c._id);
    
    // Agréger les comptages de rendez-vous par créneau
    const countsByCreneauId = await RendezVous.aggregate([
      { 
        $match: { 
          creneauId: { $in: creneauxIds },
          statut: { $nin: ['ANNULE', 'REPORTE'] }
        } 
      },
      { 
        $group: { 
          _id: '$creneauId', 
          count: { $sum: 1 } 
        } 
      }
    ]);
    
    // Créer un Map pour des recherches rapides
    const reservationCountMap = new Map();
    countsByCreneauId.forEach(item => {
      reservationCountMap.set(item._id.toString(), item.count);
    });
    
    // Ajouter l'information de capacité restante à chaque créneau
    const result = creneauxFiltres.map(creneau => {
      const reservations = reservationCountMap.get(creneau._id.toString()) || 0;
      const capaciteMax = creneau.nombreMaxRdv || 1;
      const placesRestantes = Math.max(0, capaciteMax - reservations);
      const estComplet = placesRestantes === 0;
      
      return {
        ...creneau,
        capaciteMax,
        reservations,
        placesRestantes,
        estComplet,
        // Si le créneau est complet, changer son statut dans la réponse
        statut: estComplet ? 'COMPLET' : creneau.statut
      };
    });
    
    // Filtrer pour ne retourner que les créneaux qui ont encore des places
    const creneauxDisponibles = result.filter(c => !c.estComplet);
    
    res.json({
      success: true,
      data: creneauxDisponibles,
      total: creneauxDisponibles.length,
      message: creneauxDisponibles.length === 0 ? 'Aucun créneau disponible pour cette période' : undefined
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des créneaux avec capacité:', error);
    res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
  }
};

/**
 * Réserver un créneau en prenant en compte la capacité
 */
export const reserverCreneauAvecCapacite = async (req: Request, res: Response): Promise<void> => {
  try {
    const { creneauId, informationsClient, notes } = req.body;
    
    if (!creneauId || !informationsClient) {
      res.status(400).json({ success: false, message: 'creneauId et informationsClient sont requis' });
      return;
    }
    
    // Vérifier que le créneau existe et est disponible
    const creneau = await CreneauReserve.findById(creneauId);
    if (!creneau) {
      res.status(404).json({ success: false, message: 'Créneau non trouvé' });
      return;
    }
    
    if (creneau.statut !== 'DISPONIBLE') {
      res.status(400).json({ success: false, message: 'Ce créneau n\'est plus disponible' });
      return;
    }
    
    // Vérifier la capacité restante
    const reservationsActives = await RendezVous.countDocuments({
      creneauId: creneauId,
      statut: { $nin: ['ANNULE', 'REPORTE'] }
    });
    
    if (reservationsActives >= creneau.nombreMaxRdv) {
      res.status(400).json({ success: false, message: 'Ce créneau est complet' });
      return;
    }
    
    // Créer un code de confirmation
    const codeConfirmation = uuidv4().substring(0, 8).toUpperCase();
    
    // Créer le rendez-vous
    const nouveauRendezVous = new RendezVous({
      client: req.user?.userId || null, // Si authentifié
      creneauId: creneauId,
      operateur: creneau.operateur,
      typeRendezVous: creneau.typeRendezVous,
      dateHeure: creneau.dateHeure,
      duree: creneau.duree,
      statut: 'PLANIFIE',
      codeConfirmation,
      informationsClient,
      notes
    });
    
    await nouveauRendezVous.save();
    
    // Si c'est la dernière place disponible, mettre à jour le statut du créneau
    if (reservationsActives + 1 >= creneau.nombreMaxRdv) {
      creneau.statut = 'COMPLET';
      await creneau.save();
    }
    
    // Envoyer un email de confirmation
    try {
      if (informationsClient.email) {
        await sendConfirmationEmail(
          informationsClient.email,
          informationsClient.nom,
          nouveauRendezVous.dateHeure,
          nouveauRendezVous.duree,
          codeConfirmation
        );
      }
    } catch (emailError) {
      console.error('Erreur lors de l\'envoi de l\'email de confirmation:', emailError);
      // Ne pas bloquer la réservation si l'email échoue
    }
    
    res.status(201).json({
      success: true,
      message: 'Rendez-vous réservé avec succès',
      data: {
        rendezVousId: nouveauRendezVous._id,
        codeConfirmation,
        dateHeure: nouveauRendezVous.dateHeure,
        placesRestantes: creneau.nombreMaxRdv - (reservationsActives + 1)
      }
    });
  } catch (error) {
    console.error('Erreur lors de la réservation du créneau:', error);
    res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
  }
};

/**
 * Annuler un rendez-vous et libérer la capacité
 */
export const annulerRendezVous = async (req: Request, res: Response): Promise<void> => {
  try {
    const { rendezVousId, codeConfirmation } = req.body;
    
    if (!rendezVousId && !codeConfirmation) {
      res.status(400).json({ success: false, message: 'rendezVousId ou codeConfirmation est requis' });
      return;
    }
    
    // Rechercher le rendez-vous
    const filter: any = {};
    if (rendezVousId) filter._id = rendezVousId;
    if (codeConfirmation) filter.codeConfirmation = codeConfirmation;
    
    const rendezVous = await RendezVous.findOne(filter);
    if (!rendezVous) {
      res.status(404).json({ success: false, message: 'Rendez-vous non trouvé' });
      return;
    }
    
    // Vérifier que le rendez-vous n'est pas déjà annulé
    if (rendezVous.statut === 'ANNULE' || rendezVous.statut === 'REPORTE') {
      res.status(400).json({ success: false, message: 'Ce rendez-vous est déjà annulé ou reporté' });
      return;
    }
    
    // Annuler le rendez-vous
    rendezVous.statut = 'ANNULE';
    await rendezVous.save();
    
    // Mettre à jour le statut du créneau si nécessaire
    if (rendezVous.creneauId) {
      const creneau = await CreneauReserve.findById(rendezVous.creneauId);
      if (creneau && creneau.statut === 'COMPLET') {
        // Si le créneau était complet, vérifier s'il reste des places maintenant
        const reservationsActives = await RendezVous.countDocuments({
          creneauId: rendezVous.creneauId,
          statut: { $nin: ['ANNULE', 'REPORTE'] }
        });
        
        if (reservationsActives < creneau.nombreMaxRdv) {
          creneau.statut = 'DISPONIBLE';
          await creneau.save();
        }
      }
    }
    
    res.json({
      success: true,
      message: 'Rendez-vous annulé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de l\'annulation du rendez-vous:', error);
    res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
  }
};
