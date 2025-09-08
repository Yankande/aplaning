
import { Request, Response } from 'express';
// Import avec syntaxe de valeur (le modèle TypeRendezVous)
import { TypeRendezVous } from '../models/TypeRendezVous';
import type { IApiResponse } from '../types';

export class TypeRendezVousController {
  
  // ...existing code...
    // ...existing code...
    // Obtenir les créneaux disponibles pour un type de RDV et une date
    public async obtenirCreneauxDisponibles(req: Request, res: Response): Promise<void> {
      try {
        const typeRdvId = req.params.id;
        const { date, dateFrom, dateTo } = req.query;
        const userId = req.user?.userId;
        const userRole = req.user?.role;
        
        if (!typeRdvId) {
          res.status(400).json({ success: false, message: 'Type de RDV requis.' });
          return;
        }

        // Log the incoming request for debugging
        console.log('[obtenirCreneauxDisponibles] Request:', { 
          typeRdvId, 
          date, 
          dateFrom, 
          dateTo, 
          userId, 
          userRole 
        });
        
        // Build the filter
        const filter: any = {
          typeRendezVous: typeRdvId,
          statut: 'DISPONIBLE'
        };
        
        // IMPORTANT: Ne PAS ajouter de filtre exigeant une plage de créneaux
        // Nous devons voir TOUS les créneaux, qu'ils soient:
        // 1. Associés à une plage récurrente
        // 2. Associés à une plage non récurrente
        // 3. Créés sans plage associée
        
        // Determine operator if client is authenticated
        if (userRole === 'CLIENT' && userId) {
          const User = require('../models/User').default;
          const client = await User.findById(userId).select('operateur').lean();
          if (client?.operateur) {
            filter.operateur = client.operateur;
            console.log('[obtenirCreneauxDisponibles] Client-specific filter:', { operateur: filter.operateur });
          }
        }
        
        // Priorité à la plage de dates si fournie
        if (dateFrom || dateTo) {
          filter.dateHeure = {};
          if (dateFrom) {
            const fromDate = new Date(dateFrom as string);
            if (!isNaN(fromDate.getTime())) {
              filter.dateHeure.$gte = fromDate;
              console.log('Date from valide:', fromDate);
            } else {
              console.error('Date from invalide:', dateFrom);
              res.status(400).json({ success: false, message: 'dateFrom invalide.' });
              return;
            }
          }
          if (dateTo) {
            const toDate = new Date(dateTo as string);
            if (!isNaN(toDate.getTime())) {
              filter.dateHeure.$lte = toDate;
              console.log('Date to valide:', toDate);
            } else {
              console.error('Date to invalide:', dateTo);
              res.status(400).json({ success: false, message: 'dateTo invalide.' });
              return;
            }
          }
       //   console.log('Filtrage par plage de dates:', filter.dateHeure);
        }
        // Sinon, utiliser la date simple si fournie
        else if (date) {
          // Si c'est un format YYYY-MM (année-mois)
          if (/^\d{4}-\d{2}$/.test(date as string)) {
            const [year, month] = (date as string).split('-').map(Number);
            const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
            const end = new Date(year, month, 0, 23, 59, 59, 999);
            filter.dateHeure = { $gte: start, $lte: end };
            console.log('Filtrage par mois:', year, month, filter.dateHeure);
          }
          // Sinon traiter comme date complète
          else {
            try {
              const dateObj = new Date(date as string);
              if (isNaN(dateObj.getTime())) {
                console.error('Date invalide:', date);
                res.status(400).json({ success: false, message: 'Format de date invalide.' });
                return;
              }
              const start = new Date(dateObj);
              start.setHours(0, 0, 0, 0);
              const end = new Date(dateObj);
              end.setHours(23, 59, 59, 999);
              filter.dateHeure = { $gte: start, $lte: end };
              console.log('Filtrage par jour:', { date, start, end });
            } catch (err) {
           //   console.error('Erreur lors du parsing de la date:', err);
              res.status(400).json({ success: false, message: 'Format de date invalide.' });
              return;
            }
          }
        } else {
          // Si aucune date n'est fournie, limitons aux 3 prochains mois
          const now = new Date();
          
          // S'assurer que la date est bien aujourd'hui au début de la journée (00:00:00)
          // Cela évite d'exclure des créneaux qui sont plus tard dans la journée actuelle
          now.setHours(0, 0, 0, 0);
          
          const threeMonthsLater = new Date();
          threeMonthsLater.setMonth(now.getMonth() + 3);
          threeMonthsLater.setHours(23, 59, 59, 999);
          
          filter.dateHeure = { 
            $gte: now,
            $lte: threeMonthsLater 
          };
          console.log('Aucune date fournie, filtrage sur 3 mois à partir de maintenant:', filter.dateHeure);
        }
        
        // Ajouter un log détaillé du filtre avant la requête
        console.log('[obtenirCreneauxDisponibles] Filtre complet avant requête:', JSON.stringify(filter, null, 2));
        
        const CreneauReserve = require('../models/CreneauReserve').default;
        const creneaux = await CreneauReserve.find(filter)
          .populate('typeRendezVous', 'nom duree')
          .populate('formulaireId', 'nom')
          .populate('plageCreneauId', 'statut estRecurrent')
          .sort({ dateHeure: 1 })
          .lean();
          
        console.log(`[obtenirCreneauxDisponibles] Créneaux trouvés avant filtrage: ${creneaux.length}`);
        
        // Filtrer les créneaux provenant de plages inactives
        console.log(`[DEBUG] Créneaux avant filtrage: ${creneaux.length}`);
        
        // Vérifier les premiers créneaux pour débogage
        if (creneaux.length > 0) {
          console.log('[DEBUG] Échantillon des créneaux trouvés:');
          const sample = creneaux.slice(0, Math.min(3, creneaux.length));
          sample.forEach((creneau: any, index: number) => {
            console.log(`[DEBUG] Échantillon #${index}:`, { 
              id: creneau._id, 
              date: creneau.dateHeure, 
              plageId: creneau.plageCreneauId?._id || 'N/A',
              plageStatut: creneau.plageCreneauId?.statut || 'N/A',
              estRecurrent: creneau.plageCreneauId?.estRecurrent || 'N/A'
            });
          });
        }
        
        // Modifié: Ne filtrer que les créneaux avec statut de plage inactif, garder ceux sans plage et ceux avec plage active
        const creneauxFiltres = creneaux.filter((creneau: any) => {
          // Si pas de plage associée, conserver le créneau
          if (!creneau.plageCreneauId) {
            console.log(`[DEBUG] Créneau ${creneau._id} sans plage - CONSERVÉ`);
            return true;
          }
          
          // Si plage active, conserver le créneau
          const isActive = creneau.plageCreneauId.statut === 'ACTIF';
          console.log(`[DEBUG] Créneau ${creneau._id} de plage ${creneau.plageCreneauId._id} (statut: ${creneau.plageCreneauId.statut}) - ${isActive ? 'CONSERVÉ' : 'FILTRÉ'}`);
          return isActive;
        });
        
        console.log(`[obtenirCreneauxDisponibles] Créneaux retenus après filtrage par statut de plage: ${creneauxFiltres.length}`);
        
        // Vérifiez s'il y a des créneaux et donnez plus de détails si aucun n'est trouvé
        if (creneaux.length === 0) {
          // Compter combien de créneaux existent sans les filtres stricts
          const totalCreneaux = await CreneauReserve.countDocuments({ 
            typeRendezVous: typeRdvId,
            statut: 'DISPONIBLE'
          });
          
          console.log(`[obtenirCreneauxDisponibles] Total des créneaux disponibles sans filtres: ${totalCreneaux}`);
          
          // Vérifier si des créneaux existent pour ce type et pour la plage de dates spécifiée
          if (filter.dateHeure) {
            const creneauxPourDateRange = await CreneauReserve.countDocuments({
              typeRendezVous: typeRdvId,
              statut: 'DISPONIBLE',
              dateHeure: filter.dateHeure
            });
            console.log(`[obtenirCreneauxDisponibles] Créneaux disponibles pour la plage de dates spécifiée: ${creneauxPourDateRange}`);
          }
          
          // Afficher les premiers créneaux disponibles pour ce type pour aider au débogage
          const prochainCreneaux = await CreneauReserve.find({
            typeRendezVous: typeRdvId,
            statut: 'DISPONIBLE'
          })
          .sort({ dateHeure: 1 })
          .limit(3)
          .lean();
          
          if (prochainCreneaux.length > 0) {
            console.log("[obtenirCreneauxDisponibles] Exemples de créneaux disponibles:");
            prochainCreneaux.forEach((c: any, i: number) => {
              console.log(`  #${i+1}: ID=${c._id}, Date=${new Date(c.dateHeure).toISOString()}, PlageID=${c.plageCreneauId || 'N/A'}`);
            });
          } else {
            console.log('[obtenirCreneauxDisponibles] ATTENTION: Aucun créneau disponible pour ce type de RDV');
          }
        }
        
        res.json({ success: true, data: creneauxFiltres });
      } catch (error) {
        console.error('Erreur lors de la récupération des créneaux disponibles:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
      }
    }
  // Obtenir tous les types de rendez-vous
  public obtenirTous = async (req: Request, res: Response): Promise<void> => {
    try {
      const types = await TypeRendezVous.find({})
        .sort({ ordre: 1, nom: 1 });
      
      
      const response: IApiResponse = {
        success: true,
        message: 'Types de rendez-vous récupérés avec succès',
        data: types
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Erreur lors de la récupération des types de RDV:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };

  // Obtenir un type de rendez-vous par ID
  public obtenirParId = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const type = await TypeRendezVous.findById(id);
      
      if (!type) {
        res.status(404).json({
          success: false,
          message: 'Type de rendez-vous non trouvé'
        });
        return;
      }
      
      const response: IApiResponse = {
        success: true,
        message: 'Type de rendez-vous trouvé',
        data: type
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Erreur lors de la récupération du type de RDV:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };

  // Créer un nouveau type de rendez-vous
  public creer = async (req: Request, res: Response): Promise<void> => {
    try {
      const typeData = req.body;
      
      // Vérifier si un type avec le même nom existe déjà
      const typeExistant = await TypeRendezVous.findOne({ nom: typeData.nom });
      if (typeExistant) {
        res.status(400).json({
          success: false,
          message: 'Un type de rendez-vous avec ce nom existe déjà'
        });
        return;
      }
      
      const nouveauType = new TypeRendezVous(typeData);
      await nouveauType.save();
      
      const response: IApiResponse = {
        success: true,
        message: 'Type de rendez-vous créé avec succès',
        data: nouveauType
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Erreur lors de la création du type de RDV:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };

  // Mettre à jour un type de rendez-vous
  public mettreAJour = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const type = await TypeRendezVous.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );
      
      if (!type) {
        res.status(404).json({
          success: false,
          message: 'Type de rendez-vous non trouvé'
        });
        return;
      }
      
      const response: IApiResponse = {
        success: true,
        message: 'Type de rendez-vous mis à jour avec succès',
        data: type
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du type de RDV:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };

  // Supprimer un type de rendez-vous
  public supprimer = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      
      // Vérification des dépendances avant suppression
      const CreneauReserve = require('../models/CreneauReserve').default;
      const RendezVous = require('../models/RendezVous').default;
      
      // Vérifier si des créneaux sont associés à ce type
      const creneauxAssocies = await CreneauReserve.countDocuments({ typeRendezVous: id });
      if (creneauxAssocies > 0) {
        res.status(400).json({
          success: false,
          message: `Impossible de supprimer ce type: ${creneauxAssocies} créneaux y sont associés.`
        });
        return;
      }
      
      // Vérifier si des rendez-vous sont associés à ce type
      const rdvAssocies = await RendezVous.countDocuments({ typeRendezVous: id });
      if (rdvAssocies > 0) {
        res.status(400).json({
          success: false,
          message: `Impossible de supprimer ce type: ${rdvAssocies} rendez-vous y sont associés.`
        });
        return;
      }
      
      // Suppression réelle
      const resultat = await TypeRendezVous.findByIdAndDelete(id);
      
      if (!resultat) {
        res.status(404).json({
          success: false,
          message: 'Type de rendez-vous non trouvé'
        });
        return;
      }
      
      const response: IApiResponse = {
        success: true,
        message: 'Type de rendez-vous supprimé définitivement',
        data: resultat
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Erreur lors de la suppression du type de RDV:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };

  // Obtenir les types de rendez-vous disponibles pour les clients
  public obtenirDisponibles = async (req: Request, res: Response): Promise<void> => {
    try {
      console.log('[obtenirDisponibles] Récupération des types de RDV disponibles (actifs)');
      
      // D'abord, trouvons tous les types pour le debug
      const tousTypes = await TypeRendezVous.find({}).sort({ ordre: 1, nom: 1 });
      console.log(`[DEBUG] Tous les types de RDV dans la base (${tousTypes.length}):`);
      tousTypes.forEach(type => {
        console.log(`- ${type.nom} (ID: ${type._id}, actif: ${type.actif})`);
      });
      
      // Maintenant, filtrons les types actifs
      const types = await TypeRendezVous.find({ 
        actif: true,
        visible: { $ne: false } // Inclut les documents sans le champ 'visible' et ceux avec visible: true
      }).sort({ ordre: 1, nom: 1 });
      
      console.log(`[obtenirDisponibles] Types actifs trouvés: ${types.length}`);
      
      // Pour le debug, afficher les noms et statuts
      types.forEach(type => {
        console.log(`- ${type.nom} (ID: ${type._id}, actif: ${type.actif})`);
      });
      
      // Forcer un filtre supplémentaire côté serveur pour s'assurer que seuls les types actifs sont renvoyés
      const typesFiltres = types.filter(type => type.actif === true);
      console.log(`[obtenirDisponibles] Types après filtre supplémentaire: ${typesFiltres.length}`);
      
      const response: IApiResponse = {
        success: true,
        message: 'Types de rendez-vous disponibles récupérés',
        data: typesFiltres
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Erreur lors de la récupération des types disponibles:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };
}

export default new TypeRendezVousController();
