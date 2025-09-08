import express from 'express';
import { authentification } from '../middleware/auth';
import clientController from '../controllers/clientController';
import { getOperateurDetails } from '../controllers/clientOperateurController';
import User from '../models/User';

const router = express.Router();

// Routes nécessitant une authentification client
router.use(authentification);

// Route pour obtenir le profil complet du client connecté (avec son opérateur)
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

    // Récupérer le profil client avec le champ opérateur
    const client = await User.findById(userId).select('-motDePasse').populate('operateur');
    
    if (!client) {
      res.status(404).json({
        success: false,
        message: 'Profil client non trouvé'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Profil client récupéré avec succès',
      data: client
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil client:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

// Route pour mettre à jour le profil du client connecté
router.put('/profil', async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
      return;
    }

    const { nom, prenom, telephone } = req.body;
    
    // Mettre à jour uniquement les champs autorisés pour le client
    const clientMisAJour = await User.findByIdAndUpdate(
      userId,
      { 
        nom, 
        prenom, 
        telephone,
        updatedAt: new Date() 
      },
      { 
        new: true,
        select: '-motDePasse'
      }
    );

    if (!clientMisAJour) {
      res.status(404).json({
        success: false,
        message: 'Profil client non trouvé'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Profil client mis à jour avec succès',
      data: clientMisAJour
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil client:', error);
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
    
    // Mettre à jour automatiquement les rendez-vous passés confirmés en "TERMINE"
    const maintenant = new Date();
    const rdvAMettrAJour = await RendezVous.updateMany(
      { 
        client: userId, 
        statut: 'CONFIRME', 
        dateHeure: { $lt: maintenant } 
      },
      { $set: { statut: 'TERMINE' } }
    );
    
    if (rdvAMettrAJour.modifiedCount > 0) {
      console.log(`${rdvAMettrAJour.modifiedCount} rendez-vous passés ont été automatiquement marqués comme TERMINE`);
    }
    
    const rendezVous = await RendezVous.find({ client: userId })
      .populate('typeRendezVous')
      .populate({
        path: 'operateur',
        select: 'nom prenom email adresse telephone role'
      })
      .sort({ dateHeure: -1 });

    // Log pour debugging
    console.log(`Rendez-vous pour client ${userId} récupérés avec succès:`, 
      rendezVous.map((rdv: any) => ({
        id: rdv._id,
        statut: rdv.statut,
        dateHeure: rdv.dateHeure,
        operateur: typeof rdv.operateur === 'object' ? 
          { id: rdv.operateur._id, nom: rdv.operateur.nom, prenom: rdv.operateur.prenom } : 
          rdv.operateur
      }))
    );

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
    let rendezVous = await RendezVous.findOne({ 
      _id: rdvId,
      client: userId
    }).populate('typeRendezVous');

    if (!rendezVous) {
      res.status(404).json({
        success: false,
        message: 'Rendez-vous non trouvé ou non autorisé'
      });
      return;
    }
    
    // Vérifier si le rendez-vous est passé et confirmé, alors le mettre à jour en TERMINE
    const maintenant = new Date();
    if (rendezVous.statut === 'CONFIRME' && new Date(rendezVous.dateHeure) < maintenant) {
      rendezVous.statut = 'TERMINE';
      await rendezVous.save();
      console.log(`Rendez-vous ${rdvId} automatiquement marqué comme TERMINE car la date est passée`);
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

// Route pour créer un nouveau rendez-vous en tant que client
router.post('/rendez-vous', async (req, res) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
      return;
    }

    // Récupérer les données du rendez-vous
    const { typeRendezVous, dateHeure, duree, operateur, formulaireReponses } = req.body;
    
    // Vérifier que les champs requis sont présents
    if (!typeRendezVous || !dateHeure || !operateur) {
      res.status(400).json({
        success: false,
        message: 'Champs requis manquants'
      });
      return;
    }
    
    // Vérifier que l'opérateur du client correspond à celui de la requête
    const User = require('../models/User').default;
    const client = await User.findById(userId).select('operateur');
    
    if (!client) {
      res.status(404).json({
        success: false,
        message: 'Client non trouvé'
      });
      return;
    }
    
    // Vérifier que l'opérateur est bien celui associé au client
    if (client.operateur?.toString() !== operateur.toString() &&
        client.operateur?._id?.toString() !== operateur.toString() &&
        client.operateur?.id?.toString() !== operateur.toString()) {
      res.status(403).json({
        success: false,
        message: "Ce client n'est pas associé à cet opérateur. Client operateur: " + 
                 client.operateur + ", request operateur: " + operateur
      });
      return;
    }

    // Vérifier que le créneau est disponible
    const CreneauReserve = require('../models/CreneauReserve').default;
    const dateRdv = new Date(dateHeure);
    
    const creneau = await CreneauReserve.findOne({
      operateur: client.operateur,
      typeRendezVous,
      dateHeure: {
        $gte: new Date(dateRdv.setHours(0, 0, 0, 0)),
        $lte: new Date(dateRdv.setHours(23, 59, 59, 999))
      },
      statut: 'DISPONIBLE'
    });
    
    if (!creneau) {
      res.status(400).json({ 
        success: false, 
        message: "Ce créneau n'est pas disponible ou n'existe pas." 
      });
      return;
    }
    
    // Marquer le créneau comme réservé
    creneau.statut = 'RESERVE';
    creneau.client = userId;
    await creneau.save();

    // Créer le rendez-vous
    const RendezVous = require('../models/RendezVous').default;
    
    const nouveauRdv = new RendezVous({
      client: userId,
      operateur: client.operateur,
      typeRendezVous,
      dateHeure,
      duree: duree || creneau.duree,
      statut: 'PLANIFIE',
      informationsClient: {
        nom: req.body.informationsClient?.nom || client.nom,
        prenom: req.body.informationsClient?.prenom || client.prenom,
        email: req.body.informationsClient?.email || client.email,
        telephone: req.body.informationsClient?.telephone || client.telephone
      },
      formulaireReponses,
      dateCreation: new Date(),
      dateModification: new Date()
    });
    
    await nouveauRdv.save();

    res.status(201).json({
      success: true,
      message: 'Rendez-vous créé avec succès',
      data: nouveauRdv
    });
  } catch (error) {
    console.error('Erreur lors de la création du rendez-vous client:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

// Route pour récupérer les détails d'un opérateur pour un client
router.get('/operateur/:operateurId', getOperateurDetails);

// Route pour supprimer son propre compte client
router.delete('/compte', async (req, res) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
      return;
    }

    // Récupérer le modèle User
    const User = require('../models/User').default;
    const RendezVous = require('../models/RendezVous').default;
    
    // Vérifier si l'utilisateur existe
    const utilisateur = await User.findById(userId);
    if (!utilisateur) {
      res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
      return;
    }
    
    // Option 1: Supprimer définitivement le compte (pour simplifier)
    await User.findByIdAndDelete(userId);
    
    // Marquer tous les rendez-vous associés comme annulés
    await RendezVous.updateMany(
      { client: userId },
      { 
        $set: { 
          statut: 'ANNULE',
          notes: utilisateur.notes ? 
            `${utilisateur.notes}\nCompte client supprimé le ${new Date().toISOString()}` :
            `Compte client supprimé le ${new Date().toISOString()}`
        } 
      }
    );
    
    console.log(`Compte client ${userId} supprimé avec succès`);
    
    res.json({
      success: true,
      message: 'Votre compte a été supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression du compte client:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

// Route pour récupérer les notifications du client
router.get('/notifications', authentification, async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
    }

    // Importer le modèle de notification
    const Notification = require('../models/Notification').default;

    // Filtrage selon les paramètres (si fournis)
    const { filter, page = 1, pageSize = 10 } = req.query;
    
    // Construire le filtre de requête MongoDB
    const queryFilter: any = {
      $or: [
        { userId },
        { userId: 'all' }
      ]
    };

    // Appliquer le filtre de lecture si spécifié
    if (filter === 'unread') {
      queryFilter.read = false;
    } else if (filter === 'read') {
      queryFilter.read = true;
    }

    // Compter le nombre total de notifications correspondant au filtre
    const totalNotifications = await Notification.countDocuments(queryFilter);

    // Récupérer les notifications paginées
    const notifications = await Notification.find(queryFilter)
      .sort({ dateCreated: -1 })
      .skip((Number(page) - 1) * Number(pageSize))
      .limit(Number(pageSize));

    return res.json({
      success: true,
      message: 'Notifications récupérées avec succès',
      data: {
        notifications,
        total: totalNotifications,
        page: Number(page),
        pageSize: Number(pageSize),
        totalPages: Math.ceil(totalNotifications / Number(pageSize))
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des notifications:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

// Route pour marquer une notification comme lue
router.put('/notifications/:id/read', authentification, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const notificationId = req.params.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
    }

    // Importer le modèle de notification
    const Notification = require('../models/Notification').default;

    // Trouver la notification et vérifier qu'elle appartient à l'utilisateur ou est globale
    const notification = await Notification.findById(notificationId);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification non trouvée'
      });
    }
    
    if (notification.userId !== userId && notification.userId !== 'all') {
      return res.status(403).json({
        success: false,
        message: 'Vous n\'êtes pas autorisé à modifier cette notification'
      });
    }

    // Mettre à jour la notification
    notification.read = true;
    await notification.save();

    return res.json({
      success: true,
      message: 'Notification marquée comme lue',
      data: notification
    });
  } catch (error) {
    console.error('Erreur lors du marquage de la notification:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

// Route pour supprimer une notification
router.delete('/notifications/:id', authentification, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const notificationId = req.params.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
    }

    // Importer le modèle de notification
    const Notification = require('../models/Notification').default;

    // Trouver la notification et vérifier qu'elle appartient à l'utilisateur ou est globale
    const notification = await Notification.findById(notificationId);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification non trouvée'
      });
    }
    
    if (notification.userId !== userId && notification.userId !== 'all') {
      return res.status(403).json({
        success: false,
        message: 'Vous n\'êtes pas autorisé à supprimer cette notification'
      });
    }

    // Si c'est une notification globale (pour tous les utilisateurs)
    // On ne la supprime pas vraiment, on marque juste qu'elle a été supprimée par cet utilisateur
    if (notification.userId === 'all') {
      // On pourrait créer une collection "NotificationsDeleted" pour stocker les IDs des notifications
      // supprimées par chaque utilisateur, mais pour simplifier, on va juste la marquer comme lue
      notification.read = true;
      await notification.save();
      
      console.log(`Notification globale ${notificationId} marquée comme lue pour l'utilisateur ${userId}`);
    } else {
      // Si c'est une notification spécifique à l'utilisateur, on la supprime
      await Notification.findByIdAndDelete(notificationId);
      console.log(`Notification ${notificationId} supprimée pour l'utilisateur ${userId}`);
    }

    return res.json({
      success: true,
      message: 'Notification supprimée avec succès',
      data: { id: notificationId }
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de la notification:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

// Route pour récupérer les préférences de notifications
router.get('/notifications/preferences', authentification, async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
    }

    // Dans une implémentation réelle, vous récupéreriez les préférences depuis la base de données
    // Pour le moment, nous utilisons des valeurs par défaut
    const mockPreferences = {
      reminderEnabled: true,
      emailEnabled: true,
      smsEnabled: false,
      pushEnabled: false
    };

    return res.json({
      success: true,
      message: 'Préférences de notifications récupérées avec succès',
      data: mockPreferences
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des préférences:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

// Route pour mettre à jour les préférences de notifications
router.put('/notifications/preferences', authentification, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const preferences = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
    }

    // Valider les données reçues
    if (typeof preferences !== 'object' || preferences === null) {
      return res.status(400).json({
        success: false,
        message: 'Données de préférences invalides'
      });
    }

    // Dans une implémentation réelle, vous mettriez à jour les préférences dans la base de données
    console.log(`Préférences de notifications mises à jour pour l'utilisateur ${userId}:`, preferences);

    return res.json({
      success: true,
      message: 'Préférences de notifications mises à jour avec succès',
      data: preferences
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour des préférences:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

export default router;
