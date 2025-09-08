import { Router } from 'express';
import { authentification } from '../middleware/auth';
import clientController from '../controllers/clientController';
import { creerRendezVous } from '../controllers/rendezVousController';

const router = Router();

// Middleware pour toutes les routes client - s'assurer que l'utilisateur est un client
router.use(authentification);
router.use((req, res, next) => {
  if (req.user?.role !== 'CLIENT') {
    res.status(403).json({
      success: false,
      message: 'Accès refusé. Seuls les clients peuvent accéder à ces ressources.'
    });
    return;
  }
  next();
});

// Route pour récupérer le profil complet du client
router.get('/profil-complet', async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
      return;
    }

    const Client = require('../models/Client').default;
    const client = await Client.findById(userId)
      .populate('formulaires')
      .populate('rendezVous');

    if (!client) {
      res.status(404).json({
        success: false,
        message: 'Client non trouvé'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Profil client récupéré avec succès',
      data: client
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil client complet:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

// Route pour récupérer les rendez-vous du client connecté
router.get('/rendez-vous', async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
      return;
    }

    const RendezVous = require('../models/RendezVous').default;
    const rendezVous = await RendezVous.find({ client: userId })
      .populate('typeRendezVous')
      .populate('operateur', 'nom prenom email') // Ajouté pour inclure les détails de l'opérateur
      .sort({ dateHeure: -1 });

    res.json({
      success: true,
      message: 'Rendez-vous récupérés avec succès',
      data: rendezVous
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des rendez-vous client:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

// Route pour récupérer un rendez-vous spécifique du client connecté
router.get('/rendez-vous/:id', async (req, res) => {
  try {
    const userId = req.user?.userId;
    const rdvId = req.params.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
      return;
    }

    const RendezVous = require('../models/RendezVous').default;
    const rendezVous = await RendezVous.findOne({ _id: rdvId, client: userId })
      .populate('typeRendezVous')
      .populate('operateur', 'nom prenom email'); // Ajouté pour inclure les détails de l'opérateur

    if (!rendezVous) {
      res.status(404).json({
        success: false,
        message: 'Rendez-vous non trouvé ou non autorisé'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Rendez-vous récupéré avec succès',
      data: rendezVous
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du rendez-vous client:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

// Route pour créer un rendez-vous en tant que client
router.post('/rendez-vous', creerRendezVous);

export default router;
