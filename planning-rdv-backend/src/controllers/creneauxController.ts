// controllers/creneauxController.ts
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import CreneauReserve from '../models/CreneauReserve';
import User from '../models/User';

const { ObjectId } = mongoose.Types;

function asObjectId(id?: string) {
  if (!id) return undefined;
  if (!ObjectId.isValid(id)) throw new Error('INVALID_OBJECT_ID');
  return new ObjectId(id);
}

// ============================
// Lister tous les créneaux (par rôle et filtres)
// ============================
export const obtenirTousCreneaux = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId as string | undefined;
    const userRole = req.user?.role as string | undefined;

    const query = req.query as any;
    const typeRdvId = query.typeRdvId as string | undefined;
    const operateurIdQuery = query.operateurId as string | undefined;
    const statut = query.statut as string | undefined; // 'DISPONIBLE' | 'RESERVE' | 'CONFIRME' | 'ANNULE' | 'TERMINE'
    const dateFrom = query.dateFrom as string | undefined;
    const dateTo = query.dateTo as string | undefined;
    const page = (query.page as string) || '1';
    const limit = (query.limit as string) || '200';
    const sort = (query.sort as string) || 'dateHeure:asc';

    // Déterminer l’opérateur ciblé en fonction du rôle
    let operateurId: string | undefined;
    if (userRole === 'OPERATEUR') {
      operateurId = userId;
    } else if (userRole === 'CLIENT') {
      const client = await User.findById(userId).select('operateur').lean();
      if (!client?.operateur) {
        res.status(403).json({ success: false, message: 'Opérateur du client introuvable.' });
        return;
      }
      operateurId = String(client.operateur);
    } else {
      // ADMIN / SUPER_ADMIN : peut forcer via ?operateurId=
      operateurId = operateurIdQuery || undefined;
    }

    // Construire le filtre
    const filter: any = {};
    if (operateurId) {
      try { filter.operateur = asObjectId(operateurId); }
      catch { res.status(400).json({ success: false, message: 'operateurId invalide.' }); return; }
    }
    if (typeRdvId) {
      try { filter.typeRendezVous = asObjectId(typeRdvId); }
      catch { res.status(400).json({ success: false, message: 'typeRdvId invalide.' }); return; }
    }
    if (statut) {
      const allowed = ['DISPONIBLE', 'RESERVE', 'CONFIRME', 'ANNULE', 'TERMINE'];
      if (!allowed.includes(statut)) {
        res.status(400).json({ success: false, message: 'statut invalide.' });
        return;
      }
      filter.statut = statut;
    }
    if (dateFrom || dateTo) {
      filter.dateHeure = {};
      
      if (dateFrom) {
        // Convert ISO date format if needed
        let dateFromStr = dateFrom;
        if (typeof dateFromStr === 'string' && dateFromStr.includes('T')) {
          try {
            const tempDate = new Date(dateFromStr);
            if (!isNaN(tempDate.getTime())) {
              tempDate.setHours(0, 0, 0, 0);
              filter.dateHeure.$gte = tempDate;
              console.log('dateFrom convertie:', dateFromStr, '→', tempDate);
            }
          } catch (e) {
            filter.dateHeure.$gte = new Date(dateFromStr);
          }
        } else {
          filter.dateHeure.$gte = new Date(dateFromStr);
        }
      }
      
      if (dateTo) {
        // Convert ISO date format if needed
        let dateToStr = dateTo;
        if (typeof dateToStr === 'string' && dateToStr.includes('T')) {
          try {
            const tempDate = new Date(dateToStr);
            if (!isNaN(tempDate.getTime())) {
              tempDate.setHours(23, 59, 59, 999);
              filter.dateHeure.$lte = tempDate;
              console.log('dateTo convertie:', dateToStr, '→', tempDate);
            }
          } catch (e) {
            filter.dateHeure.$lte = new Date(dateToStr);
          }
        } else {
          filter.dateHeure.$lte = new Date(dateToStr);
        }
      }
      
      console.log('Filtrage par plage de dates:', { 
        dateFrom: dateFrom, 
        dateTo: dateTo,
        filtre: filter.dateHeure 
      });
    }

    // Pagination & tri
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 200, 1), 1000);

    let sortObj: Record<string, 1 | -1> = { dateHeure: 1 };
    if (sort) {
      const [field, dir] = String(sort).split(':');
      if (field) sortObj = { [field]: dir === 'desc' ? -1 : 1 };
    }

    // Exécution
    const [data, total] = await Promise.all([
      CreneauReserve.find(filter)
        .select('dateHeure duree statut operateur typeRendezVous nombreMaxRdv codeConfirmation notes formulaireId plageCreneauId')
        .populate('typeRendezVous', 'nom actif duree')
        .populate('operateur', 'nom email')
        .populate('formulaireId', 'nom description')
        .populate('plageCreneauId', 'statut')
        .sort(sortObj)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean()
        .exec(),
      CreneauReserve.countDocuments(filter),
    ]);

    console.log('[TOUS_CRENEAUX]', { filter, sortObj, total, returned: data.length });

    res.json({
      success: true,
      data,
      total,
      page: pageNum,
      limit: limitNum,
    });
  } catch (err: any) {
    if (err?.message === 'INVALID_OBJECT_ID') {
      res.status(400).json({ success: false, message: 'Identifiant invalide.' });
      return;
    }
    console.error('Erreur lors de la récupération des créneaux:', err);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// ============================
// Créer des créneaux disponibles
// ============================
interface CreneauData {
  typeRdvId: string;
  dateHeure: string; // ISO
  duree: number;
  nombreMaxRdv: number;
  description?: string; // mappé vers "notes"
  formulaireId: string; // ID du formulaire associé
}

export const creerCreneaux = async (req: Request, res: Response): Promise<void> => {
  try {
    const creneaux = (req.body as any).creneaux as CreneauData[];
    const operateurId = req.user?.userId;

    if (!creneaux || !Array.isArray(creneaux) || creneaux.length === 0) {
      res.status(400).json({ success: false, message: 'Les données des créneaux sont requises' });
      return;
    }

    const savedCreneaux: any[] = [];
    for (const c of creneaux) {
      // Validation dateHeure
      const dateHeure = new Date(c.dateHeure);
      if (isNaN(dateHeure.getTime())) {
        res.status(400).json({ success: false, message: `La dateHeure du créneau est invalide: ${c.dateHeure}` });
        return;
      }

      // Validation duree
      const duree = Number(c.duree);
      if (isNaN(duree) || duree < 15) {
        res.status(400).json({ success: false, message: `La durée (${duree}) est invalide ou inférieure à 15 minutes.` });
        return;
      }

      // Validation formulaireId
      if (!c.formulaireId) {
        res.status(400).json({ success: false, message: 'Un formulaire doit être associé à chaque créneau.' });
        return;
      }

      // Casts d'IDs
      let typeRdvObjId: mongoose.Types.ObjectId | undefined;
      try { typeRdvObjId = asObjectId(c.typeRdvId); }
      catch { res.status(400).json({ success: false, message: 'typeRdvId invalide.' }); return; }

      let operateurObjId: mongoose.Types.ObjectId | undefined;
      try { operateurObjId = asObjectId(operateurId); }
      catch { res.status(400).json({ success: false, message: 'operateurId invalide.' }); return; }

      let formulaireObjId: mongoose.Types.ObjectId | undefined;
      try { formulaireObjId = asObjectId(c.formulaireId); }
      catch { res.status(400).json({ success: false, message: 'formulaireId invalide.' }); return; }

      // Génération code (avec petite boucle anti-collision)
      let codeConfirmation: string;
      for (let i = 0; i < 3; i++) {
        codeConfirmation = (CreneauReserve as any).genererCodeConfirmation();
        const exists = await CreneauReserve.exists({ codeConfirmation });
        if (!exists) break;
        if (i === 2) {
          res.status(500).json({ success: false, message: 'Impossible de générer un code de confirmation unique.' });
          return;
        }
      }

      const nouveauCreneau = new CreneauReserve({
        typeRendezVous: typeRdvObjId,
        operateur: operateurObjId,
        formulaireId: formulaireObjId,
        dateHeure,
        duree,
        statut: 'DISPONIBLE',
        codeConfirmation: (CreneauReserve as any).genererCodeConfirmation(),
        nombreMaxRdv: c.nombreMaxRdv,
        notes: c.description ?? undefined, // mapping description -> notes
      });

      await nouveauCreneau.save();
      savedCreneaux.push(nouveauCreneau.toObject());
    }

    res.json({
      success: true,
      message: `${savedCreneaux.length} créneaux créés avec succès`,
      data: savedCreneaux,
    });
  } catch (error) {
    console.error('Erreur lors de la création des créneaux:', error);
    res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
  }
};

// ============================
// Obtenir les créneaux disponibles d'un opérateur
// ============================
export const obtenirCreneauxDisponibles = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    const { date, typeRdvId } = req.query as { date?: string; typeRdvId?: string };

    // Déterminer l’opérateur ciblé
    let operateurId: any = req.user?.userId;
    if (userRole === 'CLIENT') {
      const clientUser = await User.findById(userId).select('operateur').lean();
      if (!clientUser) {
        res.status(403).json({ success: false, message: 'Utilisateur non trouvé.' });
        return;
      }
      operateurId = clientUser.operateur;
    }

    // Filtre
    const filter: any = { statut: 'DISPONIBLE' };

    if (typeRdvId) {
      try { filter.typeRendezVous = asObjectId(typeRdvId); }
      catch { res.status(400).json({ success: false, message: 'typeRdvId invalide.' }); return; }
    }

    if (operateurId) {
      try { filter.operateur = asObjectId(String(operateurId)); }
      catch { res.status(400).json({ success: false, message: 'operateurId invalide.' }); return; }
    }

    if (date) {
      // Filtre sur la journée indiquée
      let dateStr = date;
      
      // Si la date est au format ISO, la convertir en YYYY-MM-DD
      if (dateStr.includes('T')) {
        const tempDate = new Date(dateStr);
        if (!isNaN(tempDate.getTime())) {
          dateStr = `${tempDate.getFullYear()}-${String(tempDate.getMonth() + 1).padStart(2, '0')}-${String(tempDate.getDate()).padStart(2, '0')}`;
          console.log('Date convertie de ISO à YYYY-MM-DD:', dateStr);
        }
      }
      
      const start = new Date(dateStr);
      if (isNaN(start.getTime())) {
        res.status(400).json({ success: false, message: 'date invalide.' });
        return;
      }
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setHours(23, 59, 59, 999);
      filter.dateHeure = { $gte: start, $lte: end };
      console.log('Filtrage par date:', { date: dateStr, start, end });
    }

    const creneaux = await CreneauReserve.find(filter)
      .populate('typeRendezVous', 'nom actif duree')
      .populate('formulaireId', 'nom description')
      .populate('plageCreneauId', 'statut')
      .sort({ dateHeure: 1 })
      .lean();

    // Filtrer les créneaux provenant de plages inactives
    const creneauxFiltres = creneaux.filter(creneau => {
      if (!creneau.plageCreneauId) return true;
      return creneau.plageCreneauId && (creneau.plageCreneauId as any).statut === 'ACTIF';
    });

    res.json({
      success: true,
      data: creneauxFiltres,
      total: creneauxFiltres.length,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des créneaux:', error);
    res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
  }
};

// ============================
// Mettre à jour un créneau (sécurisé par opérateur)
// ============================
export const mettreAJourCreneau = async (req: Request, res: Response): Promise<void> => {
  try {
    const { creneauId } = req.params;
    const operateurId = req.user?.userId;

    if (!ObjectId.isValid(creneauId)) {
      res.status(400).json({ success: false, message: 'creneauId invalide.' });
      return;
    }

    const updateData = {
      ...req.body,
      dateModification: new Date(),
    };

    const creneau = await CreneauReserve.findOne({ _id: creneauId, operateur: operateurId });
    if (!creneau) {
      res.status(404).json({ success: false, message: 'Créneau non trouvé ou accès refusé.' });
      return;
    }

    Object.assign(creneau, updateData);
    await creneau.save();

    res.json({
      success: true,
      message: 'Créneau mis à jour avec succès',
      data: creneau.toObject(),
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du créneau:', error);
    res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
  }
};

// ============================
// Supprimer un créneau (sécurisé par opérateur)
// ============================
export const supprimerCreneau = async (req: Request, res: Response): Promise<void> => {
  try {
    const { creneauId } = req.params;
    const operateurId = req.user?.userId;

    if (!ObjectId.isValid(creneauId)) {
      res.status(400).json({ success: false, message: 'creneauId invalide.' });
      return;
    }

    const creneau = await CreneauReserve.findOne({ _id: creneauId, operateur: operateurId });
    if (!creneau) {
      res.status(404).json({ success: false, message: 'Créneau non trouvé ou accès refusé.' });
      return;
    }

    await CreneauReserve.deleteOne({ _id: creneauId });

    res.json({ success: true, message: 'Créneau supprimé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression du créneau:', error);
   res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du rendez-vous',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};
    