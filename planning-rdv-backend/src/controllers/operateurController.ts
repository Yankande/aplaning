/**
 * Activer/réabonner un opérateur (admin)
 */
export const activerAbonnementOperateur = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { dureeMois = 1 } = req.body; // Par défaut 1 mois
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'ID opérateur invalide' });
    }
    const user = await User.findById(id);
    if (!user || user.role !== 'OPERATEUR') {
      return res.status(404).json({ success: false, message: 'Opérateur non trouvé' });
    }
    const now = new Date();
    user.abonnementActif = true;
    user.essaiExpire = true;
    user.dateDebutAbonnement = now;
    user.dateFinAbonnement = new Date(now.getTime() + dureeMois*30*24*60*60*1000);
    await user.save();
    return res.json({ success: true, message: `Abonnement activé pour ${dureeMois} mois`, data: user });
  } catch (error: any) {
    console.error('Erreur activation abonnement:', error);
    return res.status(500).json({ success: false, message: 'Erreur activation abonnement', error: error.message });
  }
};
import { Request, Response } from 'express';
import { Operateur, IOperateur } from '../models/Operateur';
import User from '../models/User';
import mongoose from 'mongoose';

// Interface pour les requêtes d'opérateur
interface OperateurRequest extends Request {
  user?: any;
}

/**
 * Créer un nouvel opérateur
 */
export const creerOperateur = async (req: OperateurRequest, res: Response) => {
  try {
    const operateurData: Partial<IOperateur> = req.body;
    
    // Vérifier si l'email existe déjà
    const operateurExistant = await Operateur.findOne({ email: operateurData.email });
    if (operateurExistant) {
      return res.status(400).json({
        success: false,
        message: 'Un opérateur avec cet email existe déjà'
      });
    }

    // Créer l'opérateur
    const operateur = new Operateur(operateurData);
    await operateur.save();

    return res.status(201).json({
      success: true,
      message: 'Opérateur créé avec succès',
      data: operateur
    });
  } catch (error: any) {
    console.error('Erreur création opérateur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de l\'opérateur',
      error: error.message
    });
  }
};

/**
 * Obtenir tous les opérateurs (admin seulement)
 */
export const obtenirTousLesOperateurs = async (req: OperateurRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, statut, planAbonnement } = req.query;
    
    // Construire le filtre
    const filtre: any = {};
    if (statut) filtre.statut = statut;
    if (planAbonnement) filtre.planAbonnement = planAbonnement;

    const operateurs = await Operateur.find(filtre)
      .populate('utilisateurs', 'nom prenom email role')
      .sort({ dateCreation: -1 })
      .limit(Number(limit) * 1)
      .skip((Number(page) - 1) * Number(limit));

    const total = await Operateur.countDocuments(filtre);

    return res.json({
      success: true,
      data: operateurs,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error: any) {
    console.error('Erreur récupération opérateurs:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des opérateurs',
      error: error.message
    });
  }
};

/**
 * Obtenir un opérateur par ID
 */
export const obtenirOperateurParId = async (req: OperateurRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID opérateur invalide'
      });
    }

    const operateur = await Operateur.findById(id)
      .populate('utilisateurs', 'nom prenom email role dateCreation dernierLogin');

    if (!operateur) {
      return res.status(404).json({
        success: false,
        message: 'Opérateur non trouvé'
      });
    }

    return res.json({
      success: true,
      data: operateur
    });
  } catch (error: any) {
    console.error('Erreur récupération opérateur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'opérateur',
      error: error.message
    });
  }
};

/**
 * Mettre à jour un opérateur
 */
export const modifierOperateur = async (req: OperateurRequest, res: Response) => {
  try {
    const { id } = req.params;
    const donneesModification = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID opérateur invalide'
      });
    }

    // Empêcher la modification de certains champs sensibles
    const champsInterits = ['_id', 'dateCreation', 'nombreRdvTotal', 'nombreClientsTotal'];
    champsInterits.forEach(champ => delete donneesModification[champ]);

    const operateur = await Operateur.findByIdAndUpdate(
      id,
      donneesModification,
      { new: true, runValidators: true }
    ).populate('utilisateurs', 'nom prenom email role');

    if (!operateur) {
      return res.status(404).json({
        success: false,
        message: 'Opérateur non trouvé'
      });
    }

    return res.json({
      success: true,
      message: 'Opérateur modifié avec succès',
      data: operateur
    });
  } catch (error: any) {
    console.error('Erreur modification opérateur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la modification de l\'opérateur',
      error: error.message
    });
  }
};

/**
 * Supprimer un opérateur
 */
export const supprimerOperateur = async (req: OperateurRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID opérateur invalide'
      });
    }

    const operateur = await Operateur.findByIdAndDelete(id);

    if (!operateur) {
      return res.status(404).json({
        success: false,
        message: 'Opérateur non trouvé'
      });
    }

    return res.json({
      success: true,
      message: 'Opérateur supprimé avec succès'
    });
  } catch (error: any) {
    console.error('Erreur suppression opérateur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'opérateur',
      error: error.message
    });
  }
};

/**
 * Ajouter un utilisateur à un opérateur
 */
export const ajouterUtilisateur = async (req: OperateurRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { utilisateurId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(utilisateurId)) {
      return res.status(400).json({
        success: false,
        message: 'ID invalide'
      });
    }

    // Vérifier que l'utilisateur existe
    const utilisateur = await User.findById(utilisateurId);
    if (!utilisateur) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Ajouter l'utilisateur à l'opérateur
    const operateur = await Operateur.findByIdAndUpdate(
      id,
      { $addToSet: { utilisateurs: utilisateurId } },
      { new: true }
    ).populate('utilisateurs', 'nom prenom email role');

    if (!operateur) {
      return res.status(404).json({
        success: false,
        message: 'Opérateur non trouvé'
      });
    }

    return res.json({
      success: true,
      message: 'Utilisateur ajouté avec succès',
      data: operateur
    });
  } catch (error: any) {
    console.error('Erreur ajout utilisateur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'ajout de l\'utilisateur',
      error: error.message
    });
  }
};

/**
 * Retirer un utilisateur d'un opérateur
 */
export const retirerUtilisateur = async (req: OperateurRequest, res: Response) => {
  try {
    const { id, utilisateurId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(utilisateurId)) {
      return res.status(400).json({
        success: false,
        message: 'ID invalide'
      });
    }

    const operateur = await Operateur.findByIdAndUpdate(
      id,
      { $pull: { utilisateurs: utilisateurId } },
      { new: true }
    ).populate('utilisateurs', 'nom prenom email role');

    if (!operateur) {
      return res.status(404).json({
        success: false,
        message: 'Opérateur non trouvé'
      });
    }

    return res.json({
      success: true,
      message: 'Utilisateur retiré avec succès',
      data: operateur
    });
  } catch (error: any) {
    console.error('Erreur retrait utilisateur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors du retrait de l\'utilisateur',
      error: error.message
    });
  }
};

/**
 * Obtenir les statistiques d'un opérateur
 */
export const obtenirStatistiques = async (req: OperateurRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID opérateur invalide'
      });
    }

    const operateur = await Operateur.findById(id);
    if (!operateur) {
      return res.status(404).json({
        success: false,
        message: 'Opérateur non trouvé'
      });
    }

    // Calculer les statistiques
    const statistiques = {
      informationsGenerales: {
        nomEntreprise: operateur.nomEntreprise,
        typeActivite: operateur.typeActivite,
        statut: operateur.statut,
        planAbonnement: operateur.planAbonnement,
        joursRestants: (operateur as any).joursRestants()
      },
      metriques: {
        nombreRdvTotal: operateur.nombreRdvTotal,
        nombreClientsTotal: operateur.nombreClientsTotal,
        nombreUtilisateurs: operateur.utilisateurs.length
      },
      dates: {
        dateCreation: operateur.dateCreation,
        dateActivation: operateur.dateActivation,
        dateFinAbonnement: operateur.dateFinAbonnement
      }
    };

    return res.json({
      success: true,
      data: statistiques
    });
  } catch (error: any) {
    console.error('Erreur statistiques opérateur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};

/**
 * Changer le statut d'un opérateur
 */
export const changerStatut = async (req: OperateurRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID opérateur invalide'
      });
    }

    if (!['ACTIF', 'SUSPENDU', 'EXPIRE'].includes(statut)) {
      return res.status(400).json({
        success: false,
        message: 'Statut invalide'
      });
    }

    const operateur = await Operateur.findByIdAndUpdate(
      id,
      { statut },
      { new: true }
    );

    if (!operateur) {
      return res.status(404).json({
        success: false,
        message: 'Opérateur non trouvé'
      });
    }

    return res.json({
      success: true,
      message: `Statut changé vers ${statut} avec succès`,
      data: operateur
    });
  } catch (error: any) {
    console.error('Erreur changement statut:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors du changement de statut',
      error: error.message
    });
  }
};
