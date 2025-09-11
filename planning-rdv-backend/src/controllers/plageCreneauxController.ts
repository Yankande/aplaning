// controllers/plageCreneauxController.ts
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import PlageCreneau from '../models/PlageCreneau';
import CreneauReserve from '../models/CreneauReserve';
import FormulaireDynamique from '../models/FormulaireDynamique';
import { addDays, parseISO, format, getDay } from 'date-fns';

const { ObjectId } = mongoose.Types;

// Helper function to validate ObjectId
function asObjectId(id?: string) {
  if (!id) return undefined;
  if (!ObjectId.isValid(id)) throw new Error('INVALID_OBJECT_ID');
  return new ObjectId(id);
}

// Helper function to convert time string (HH:MM) to minutes
function timeToMinutes(timeString: string): number {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
}

// Helper function to format minutes as time string (HH:MM)
function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

// Ajoutez le champ estRecurrent au contrôleur de création
export const creerPlageCreneau = async (req: Request, res: Response): Promise<void> => {
  try {
    const operateurId = req.user?.userId;
    const plageData = req.body;

    // Validate required fields
    if (!plageData.typeRendezVousId || !plageData.formulaireId || 
        !plageData.dateDebut || !plageData.dateFin || 
        !plageData.heureDebut || !plageData.heureFin || 
        !plageData.dureeCreneau) {
      res.status(400).json({
        success: false, 
        message: 'Données incomplètes. Veuillez renseigner tous les champs obligatoires.'
      });
      return;
    }

    // Check if formulaire exists
    const formulaire = await FormulaireDynamique.findById(plageData.formulaireId);
    if (!formulaire) {
      res.status(404).json({ 
        success: false, 
        message: 'Le formulaire associé n\'existe pas.'
      });
      return;
    }

    // Ensure jours is an array
    const jours = Array.isArray(plageData.jours) ? plageData.jours : [];
    
    // Determine if it's a recurring range based on estRecurrent or if multiple days are selected
    const estRecurrent = plageData.estRecurrent === true || (jours.length > 1);
    
    // Create plage
    const nouvellePlage = new PlageCreneau({
      operateur: operateurId,
      typeRendezVous: plageData.typeRendezVousId,
      formulaireId: plageData.formulaireId,
      dateDebut: new Date(plageData.dateDebut),
      dateFin: new Date(plageData.dateFin),
      heureDebut: plageData.heureDebut,
      heureFin: plageData.heureFin,
      dureeCreneau: parseInt(plageData.dureeCreneau),
      frequence: parseInt(plageData.frequence || plageData.dureeCreneau),
      nombreMaxRdvParCreneau: parseInt(plageData.nombreMaxRdvParCreneau || "1"),
      jours: jours.length > 0 ? jours : [0, 1, 2, 3, 4, 5, 6], // Default to all days if not specified
      estRecurrent: estRecurrent,
      exceptions: plageData.exceptions || [],
      notes: plageData.notes,
      statut: 'ACTIF'
    });

    const plageSauvegardee = await nouvellePlage.save();

    // Generate CreneauReserve entries for the near future (e.g., next 30 days)
    const creneauxGeneres = await genererCreneauxDepuisPlage(plageSauvegardee, 30);

    res.status(201).json({
      success: true,
      message: 'Plage de créneaux créée avec succès',
      data: {
        plage: plageSauvegardee,
        creneauxGeneres: creneauxGeneres.length
      }
    });
  } catch (error: any) {
    console.error('Erreur lors de la création de la plage de créneaux:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la plage de créneaux',
      error: error.message
    });
  }
};

// Get all PlageCreneaux for an operator
export const obtenirPlagesCreneaux = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId as string | undefined;
    const userRole = req.user?.role as string | undefined;
    
    const query = req.query as any;
    const typeRdvId = query.typeRdvId as string | undefined;
    const formulaireId = query.formulaireId as string | undefined;
    const actif = query.actif === 'true' ? true : query.actif === 'false' ? false : undefined;
    
    // Determine operator based on role
    let operateurId: string | undefined;
    if (userRole === 'OPERATEUR') {
      operateurId = userId;
    } else {
      operateurId = query.operateurId as string | undefined;
    }

    // Build filter
    const filter: any = {};
    if (operateurId) {
      try { filter.operateur = asObjectId(operateurId); }
      catch { res.status(400).json({ success: false, message: 'operateurId invalide.' }); return; }
    }
    
    if (typeRdvId) {
      try { filter.typeRendezVous = asObjectId(typeRdvId); }
      catch { res.status(400).json({ success: false, message: 'typeRdvId invalide.' }); return; }
    }
    
    if (formulaireId) {
      try { filter.formulaireId = asObjectId(formulaireId); }
      catch { res.status(400).json({ success: false, message: 'formulaireId invalide.' }); return; }
    }
    
    if (actif !== undefined) {
      filter.statut = actif ? 'ACTIF' : 'INACTIF';
    }

    const plages = await PlageCreneau.find(filter)
      .populate('typeRendezVous', 'nom actif duree')
      .populate('formulaireId', 'nom actif')
      .sort({ dateDebut: 1 })
      .lean();

    res.json({
      success: true,
      data: plages,
      total: plages.length
    });
  } catch (error: any) {
    console.error('Erreur lors de la récupération des plages de créneaux:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des plages de créneaux',
      error: error.message
    });
  }
};

// Update a PlageCreneaux
export const mettreAJourPlageCreneau = async (req: Request, res: Response): Promise<void> => {
  try {
    const { plageId } = req.params;
    const operateurId = req.user?.userId;
    const updateData = req.body;

    // Check if plage exists and belongs to operator
    const plage = await PlageCreneau.findOne({ 
      _id: plageId,
      operateur: operateurId
    });

    if (!plage) {
      res.status(404).json({
        success: false,
        message: 'Plage de créneaux non trouvée ou accès non autorisé'
      });
      return;
    }

    // Update fields
    if (updateData.typeRendezVousId) plage.typeRendezVous = updateData.typeRendezVousId;
    if (updateData.formulaireId) plage.formulaireId = updateData.formulaireId;
    if (updateData.dateDebut) plage.dateDebut = new Date(updateData.dateDebut);
    if (updateData.dateFin) plage.dateFin = new Date(updateData.dateFin);
    if (updateData.heureDebut) plage.heureDebut = updateData.heureDebut;
    if (updateData.heureFin) plage.heureFin = updateData.heureFin;
    if (updateData.dureeCreneau) plage.dureeCreneau = parseInt(updateData.dureeCreneau);
    if (updateData.frequence) plage.frequence = parseInt(updateData.frequence);
    if (updateData.nombreMaxRdvParCreneau) plage.nombreMaxRdvParCreneau = parseInt(updateData.nombreMaxRdvParCreneau);
    if (updateData.jours) plage.jours = updateData.jours;
    if (updateData.exceptions) plage.exceptions = updateData.exceptions;
    if (updateData.estRecurrent !== undefined) plage.estRecurrent = updateData.estRecurrent;
    
    // Si le statut change, on force la régénération des créneaux
    const statutChange = updateData.statut && updateData.statut !== plage.statut;
    if (updateData.statut) {
      console.log(`[DEBUG] Changement de statut de plage: ${plage.statut} -> ${updateData.statut}`);
      plage.statut = updateData.statut;
    }
    
    if (updateData.notes !== undefined) plage.notes = updateData.notes;
    
    plage.dateModification = new Date();

    const plageMiseAJour = await plage.save();

    // Déterminer si nous devons régénérer les créneaux
    // Forcer la régénération si les horaires ou la durée ont changé
    const horaireChange = updateData.heureDebut !== undefined || 
                        updateData.heureFin !== undefined || 
                        updateData.dureeCreneau !== undefined ||
                        updateData.frequence !== undefined ||
                        updateData.jours !== undefined ||
                        updateData.exceptions !== undefined;
                        
    const regenerer = updateData.regenererCreneaux === true || 
                      statutChange || 
                      horaireChange;
                      
    let creneauxGeneres = 0;
    
    if (regenerer) {
      console.log(`[DEBUG] Régénération des créneaux pour la plage ${plage._id} (statut: ${plage.statut})`);
      console.log(`[DEBUG] Raison: ${statutChange ? 'Changement de statut' : (horaireChange ? 'Changement d\'horaires' : 'Demande explicite')}`);
      
      // Supprimer les créneaux futurs non réservés
      const dateActuelle = new Date();
      const deleteResult = await CreneauReserve.deleteMany({
        plageCreneauId: plage._id,
        dateHeure: { $gt: dateActuelle },
        statut: 'DISPONIBLE'
      });
      
      console.log(`[DEBUG] ${deleteResult.deletedCount} créneaux futurs supprimés`);
      
      // Générer de nouveaux créneaux si la plage est active
      if (plage.statut === 'ACTIF') {
        const resultats = await genererCreneauxDepuisPlage(plageMiseAJour, 30);
        creneauxGeneres = resultats.length;
        console.log(`[DEBUG] ${creneauxGeneres} nouveaux créneaux générés`);
        
        // Ajouter un log détaillé des créneaux générés
        if (resultats.length > 0) {
          console.log('[DEBUG] Échantillon des créneaux générés:');
          const sample = resultats.slice(0, Math.min(3, resultats.length));
          sample.forEach((creneau, index) => {
            console.log(`[DEBUG] Échantillon #${index}:`, { 
              id: creneau._id, 
              date: creneau.dateHeure, 
              plageId: creneau.plageCreneauId || 'N/A'
            });
          });
        }
      } else {
        console.log(`[DEBUG] La plage est inactive, aucun créneau généré`);
      }
    }

    res.json({
      success: true,
      message: 'Plage de créneaux mise à jour avec succès',
      data: {
        plage: plageMiseAJour,
        creneauxGeneres: regenerer ? creneauxGeneres : undefined
      }
    });
  } catch (error: any) {
    console.error('Erreur lors de la mise à jour de la plage de créneaux:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la plage de créneaux',
      error: error.message
    });
  }
};

// Delete a PlageCreneaux
export const supprimerPlageCreneau = async (req: Request, res: Response): Promise<void> => {
  try {
    const { plageId } = req.params;
    const operateurId = req.user?.userId;

    // Check if plage exists and belongs to operator
    const plage = await PlageCreneau.findOne({
      _id: plageId,
      operateur: operateurId
    });

    if (!plage) {
      res.status(404).json({
        success: false,
        message: 'Plage de créneaux non trouvée ou accès non autorisé'
      });
      return;
    }

    // Delete future unreserved slots
    const dateActuelle = new Date();
    await CreneauReserve.deleteMany({
      plageCreneauId: plageId,
      dateHeure: { $gt: dateActuelle },
      statut: 'DISPONIBLE'
    });

    // Delete the plage
    await PlageCreneau.deleteOne({ _id: plageId });

    res.json({
      success: true,
      message: 'Plage de créneaux supprimée avec succès'
    });
  } catch (error: any) {
    console.error('Erreur lors de la suppression de la plage de créneaux:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la plage de créneaux',
      error: error.message
    });
  }
};

// Generate CreneauReserve entries from a PlageCreneau
async function genererCreneauxDepuisPlage(plage: any, joursFuturs: number): Promise<any[]> {
  try {
    // Vérifier d'abord si la plage est active
    if (plage.statut !== 'ACTIF') {
      console.log(`[genererCreneauxDepuisPlage] La plage ${plage._id} est inactive, aucun créneau ne sera généré.`);
      return [];
    }

    // Get today's date and end date for generation
    const aujourdHui = new Date();
    aujourdHui.setHours(0, 0, 0, 0);
    
    const dateFin = addDays(aujourdHui, joursFuturs);
    if (dateFin > new Date(plage.dateFin)) {
      dateFin.setTime(new Date(plage.dateFin).getTime());
    }
    
    const dateDebut = new Date(plage.dateDebut);
    if (dateDebut < aujourdHui) {
      dateDebut.setTime(aujourdHui.getTime());
    }
    
    // Parse time strings to minutes
    const heureDebutMinutes = timeToMinutes(plage.heureDebut);
    const heureFinMinutes = timeToMinutes(plage.heureFin);
    
    const creneauxACreer = [];
    let dateCourante = new Date(dateDebut);
    
      // Si la plage n'est pas récurrente, on ne génère des créneaux que pour les dates exactes spécifiées
      if (!plage.estRecurrent) {
        console.log(`[genererCreneauxDepuisPlage] La plage ${plage._id} n'est pas récurrente, génération uniquement pour la date spécifiée.`);
        
        // Pour une plage non récurrente, on génère des créneaux uniquement pour la date de début
        const jourSemaine = getDay(dateCourante);
        
        // Vérifier que la date n'est pas une exception explicite
        if (!plage.exceptions.some((d: Date) => {
            const date = new Date(d);
            return date.getFullYear() === dateCourante.getFullYear() &&
                   date.getMonth() === dateCourante.getMonth() &&
                   date.getDate() === dateCourante.getDate();
          })) {
          
          console.log(`[DEBUG] Génération créneaux pour date non récurrente: ${dateCourante.toISOString().split('T')[0]}, jour de semaine: ${jourSemaine}`);
          console.log(`[DEBUG] Jours configurés dans la plage: ${plage.jours.join(', ')}`);
          
          // Générer les créneaux pour cette date précise, indépendamment du tableau jours
          let minuteCourante = heureDebutMinutes;        while (minuteCourante + plage.dureeCreneau <= heureFinMinutes) {
          const heureSlot = Math.floor(minuteCourante / 60);
          const minuteSlot = minuteCourante % 60;
          
          const dateHeure = new Date(dateCourante);
          dateHeure.setHours(heureSlot, minuteSlot, 0, 0);
          
          // Generate code
          const codeConfirmation = generateConfirmationCode();
          
          creneauxACreer.push({
            plageCreneauId: plage._id,
            operateur: plage.operateur,
            typeRendezVous: plage.typeRendezVous,
            formulaireId: plage.formulaireId,
            dateHeure,
            duree: plage.dureeCreneau,
            nombreMaxRdv: plage.nombreMaxRdvParCreneau,
            statut: 'DISPONIBLE',
            codeConfirmation,
            notes: plage.notes
          });
          
          console.log(`[DEBUG] Créneau non récurrent créé: ${dateHeure.toISOString()}, jour: ${getDay(dateHeure)}`);
          
          minuteCourante += plage.frequence;
        }
      }
    } 
    // Si la plage est récurrente, on génère des créneaux pour chaque jour correspondant aux jours de la semaine
    else {
      console.log(`[genererCreneauxDepuisPlage] La plage ${plage._id} est récurrente, génération pour les jours spécifiés.`);
      
      // Loop through each day until end date
      while (dateCourante <= dateFin) {
        const jourSemaine = getDay(dateCourante);
        
        // Check if this day of week is included and not in exceptions
        if (plage.jours.includes(jourSemaine) && 
            !plage.exceptions.some((d: Date) => {
              const date = new Date(d);
              return date.getFullYear() === dateCourante.getFullYear() &&
                     date.getMonth() === dateCourante.getMonth() &&
                     date.getDate() === dateCourante.getDate();
            })) {
          
          // Generate slots for this day
          let minuteCourante = heureDebutMinutes;
          
          while (minuteCourante + plage.dureeCreneau <= heureFinMinutes) {
            const heureSlot = Math.floor(minuteCourante / 60);
            const minuteSlot = minuteCourante % 60;
            
            const dateHeure = new Date(dateCourante);
            dateHeure.setHours(heureSlot, minuteSlot, 0, 0);
            
            // Generate code
            const codeConfirmation = generateConfirmationCode();
            
            creneauxACreer.push({
              plageCreneauId: plage._id,
              operateur: plage.operateur,
              typeRendezVous: plage.typeRendezVous,
              formulaireId: plage.formulaireId,
              dateHeure,
              duree: plage.dureeCreneau,
              nombreMaxRdv: plage.nombreMaxRdvParCreneau,
              statut: 'DISPONIBLE',
              codeConfirmation,
              notes: plage.notes
            });
            
            minuteCourante += plage.frequence;
          }
        }
        
        // Move to next day
        dateCourante = addDays(dateCourante, 1);
      }
    }
    
    // Batch insert all created slots
    if (creneauxACreer.length > 0) {
      await CreneauReserve.insertMany(creneauxACreer);
    }
    
    return creneauxACreer;
  } catch (error) {
    console.error('Erreur lors de la génération des créneaux:', error);
    throw error;
  }
}

// Generate a random confirmation code
function generateConfirmationCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}
