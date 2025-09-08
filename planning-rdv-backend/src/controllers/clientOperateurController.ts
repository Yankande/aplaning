import { Request, Response } from 'express';
import mongoose from 'mongoose';

// Import model
const User = require('../models/User').default;

// Récupérer les détails d'un opérateur pour un client
export const getOperateurDetails = async (req: Request, res: Response): Promise<void> => {
  try {
    const { operateurId } = req.params;
    const userId = req.user?.userId;

    // Vérifier si l'utilisateur est authentifié
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
      return;
    }

    // Vérifier si l'ID de l'opérateur est valide
    if (!mongoose.Types.ObjectId.isValid(operateurId)) {
      res.status(400).json({
        success: false,
        message: 'ID opérateur invalide'
      });
      return;
    }

    // Récupérer le client
    const clientUser = await User.findById(userId);
    if (!clientUser) {
      res.status(404).json({
        success: false,
        message: 'Client non trouvé'
      });
      return;
    }

    // Vérifier si l'opérateur demandé est bien celui du client
    const clientOperateurId = clientUser.operateur?.toString();
    if (clientOperateurId !== operateurId) {
      res.status(403).json({
        success: false,
        message: 'Vous n\'êtes pas autorisé à accéder aux informations de cet opérateur'
      });
      return;
    }

    // Récupérer les détails de l'opérateur
    const operateur = await User.findById(operateurId)
      .select('nom prenom email adresse telephone role actif');

    if (!operateur) {
      res.status(404).json({
        success: false,
        message: 'Opérateur non trouvé'
      });
      return;
    }

    // Renvoyer les détails de l'opérateur
    res.status(200).json({
      success: true,
      message: 'Détails de l\'opérateur récupérés avec succès',
      data: operateur
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des détails de l\'opérateur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des détails de l\'opérateur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};
