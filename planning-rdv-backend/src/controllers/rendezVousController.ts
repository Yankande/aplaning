import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { sendEmail } from '../services/notificationService';

// Import models at the top level to avoid redeclaration issues
const User = require('../models/User').default;
const RendezVous = require('../models/RendezVous').default;
const CreneauReserve = require('../models/CreneauReserve').default;
const TypeRendezVous = require('../models/TypeRendezVous').default;

// Créer un rendez-vous
export const creerRendezVous = async (req: Request, res: Response): Promise<void> => {
  try {
    // DEBUG : log du user reçu dans le contrôleur
    const { client, operateur, typeRendezVous, dateHeure, duree, notes } = req.body;
    // Vérifier que l'opérateur est bien celui du client
    // Si l'utilisateur connecté est opérateur, il peut créer pour son client
    const userId = req.user?.userId;
    // Ici, on suppose que le middleware d'auth donne le rôle et l'id
    // (à adapter selon votre middleware)
    // Vérifier que le client existe et est bien associé à l'opérateur
    const clientUser = await User.findById(client);
    if (!clientUser || clientUser.operateur?.toString() !== userId?.toString()) {
      res.status(403).json({
        success: false,
        message: "Ce client n'est pas associé à cet opérateur."
      });
      return;
    }
    
    // Vérifier si le client a déjà un rendez-vous de ce type qui est actif (ni annulé, ni terminé)
    const rendezVousExistant = await RendezVous.findOne({
      client,
      typeRendezVous,
      statut: { $in: ['PLANIFIE', 'CONFIRME', 'EN_COURS'] } // Ne vérifie que les statuts actifs
    });
    
    if (rendezVousExistant) {
      // Récupérer le nom du type de rendez-vous pour l'afficher dans le message
      let typeRendezVousNom = 'ce type';
      try {
        const typeRdv = await TypeRendezVous.findById(typeRendezVous);
        if (typeRdv && typeRdv.nom) {
          typeRendezVousNom = typeRdv.nom;
        }
      } catch (err) {
        console.warn('Impossible de récupérer le nom du type de RDV:', err);
      }

      res.status(409).json({
        success: false,
        message: `Erreur lors de la création du rendez-vous. Détails: Le client a déjà un rendez-vous actif de type "${typeRendezVousNom}" qui n'est pas encore terminé. Il doit l'annuler avant d'en prendre un nouveau.`,
        data: {
          rendezVousExistant: {
            id: rendezVousExistant._id,
            dateHeure: rendezVousExistant.dateHeure,
            statut: rendezVousExistant.statut
          }
        }
      });
      return;
    }

    // Vérifier que le créneau appartient à l'opérateur
    // (à compléter selon votre logique de créneaux)

    // Mettre à jour le statut du créneau à RESERVE
    const creneau = await CreneauReserve.findOne({
      operateur: userId,
      typeRendezVous,
      dateHeure,
      statut: 'DISPONIBLE'
    });
    if (!creneau) {
      res.status(400).json({ success: false, message: "Ce créneau n'est pas disponible ou n'existe pas." });
      return;
    }
    creneau.statut = 'RESERVE';
    await creneau.save();

    // Créer le rendez-vous
    const rdvPayload = {
      client,
      operateur: new mongoose.Types.ObjectId(userId),
      typeRendezVous,
      dateHeure,
      duree,
      notes,
      statut: 'PLANIFIE',
      dateCreation: new Date(),
      dateModification: new Date(),
      informationsClient: {
        nom: clientUser.nom,
        prenom: clientUser.prenom,
        email: clientUser.email,
        telephone: clientUser.telephone
      }
    };
    const nouveauRdv = await RendezVous.create(rdvPayload);

    // Notifier opérateur et client
    try {
      // Récupérer l'opérateur depuis la base
      const operateurUser = await User.findById(userId);
      const operatorName = operateurUser ? (operateurUser.prenom + ' ' + operateurUser.nom) : '';
      
      // Formatter la date pour les emails
      const dateObj = new Date(dateHeure);
      const formattedDate = dateObj.toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric', 
        month: 'long', 
        day: 'numeric'
      });
      const formattedTime = dateObj.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
      });
      
      // Récupérer le type de rendez-vous pour avoir son nom
      let serviceNameStr = typeRendezVous;
      try {
        const typeRdvDoc = await TypeRendezVous.findById(typeRendezVous);
        if (typeRdvDoc && typeRdvDoc.nom) {
          serviceNameStr = typeRdvDoc.nom;
        }
      } catch (typeError) {
        console.warn('Erreur récupération nom type RDV:', typeError);
      }
      
      // Properly log before attempting to send
      console.log(`💌 Tentative d'envoi d'email au client: ${clientUser.email}`);
      console.log(`💌 Tentative d'envoi d'email à l'opérateur: ${operateurUser?.email || 'N/A'}`);
      
      // Email client - ensure promise is properly awaited
      const clientEmailResult = await sendEmail(
        clientUser.email,
        'Confirmation de votre rendez-vous',
        'appointment-confirmation',
        {
          clientName: clientUser.prenom + ' ' + clientUser.nom,
          serviceName: serviceNameStr,
          date: formattedDate,
          time: formattedTime,
          duration: duree,
          operatorName,
          location: operateurUser?.adresse || '',
        }
      );
      
      console.log(`Email au client ${clientEmailResult ? 'envoyé avec succès' : 'échoué'}`);
      
      // Email opérateur
      let operatorEmailResult = false;
      if (operateurUser?.email) {
        operatorEmailResult = await sendEmail(
          operateurUser.email,
          'Nouveau rendez-vous créé',
          'appointment-confirmation',
          {
            clientName: clientUser.prenom + ' ' + clientUser.nom,
            serviceName: serviceNameStr,
            date: formattedDate,
            time: formattedTime,
            duration: duree,
            operatorName: 'Vous',
            location: operateurUser?.adresse || '',
          }
        );
        console.log(`Email à l'opérateur ${operatorEmailResult ? 'envoyé avec succès' : 'échoué'}`);
      }
      
      console.log(`✅ Emails de confirmation envoyés - Client: ${clientUser.email} (${clientEmailResult ? 'OK' : 'ERREUR'}), Opérateur: ${operateurUser?.email || 'N/A'} (${operatorEmailResult ? 'OK' : 'N/A'})`);
    } catch (err) {
      console.error('Erreur notification RDV:', err);
      // L'erreur d'envoi d'email ne doit pas bloquer la création du RDV
    }

    res.status(201).json({
      success: true,
      message: 'Rendez-vous créé avec succès',
      data: nouveauRdv
    });
  } catch (error) {
    console.error('RDV CREATION ERROR:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du rendez-vous',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};

// Obtenir tous les rendez-vous
export const obtenirTousRendezVous = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const userRole = req.user?.role;
    const RendezVous = require('../models/RendezVous').default;
    let rdvs = [];
    if (userRole === 'CLIENT') {
      // Récupérer l'opérateur du client
      const User = require('../models/User').default;
      const clientUser = await User.findById(userId);
      if (!clientUser) {
        res.status(403).json({ success: false, message: 'Utilisateur non trouvé.' });
        return;
      }
      // Filtrer les RDV du client et de son opérateur
      rdvs = await RendezVous.find({ client: userId, operateur: clientUser.operateur }).populate('typeRendezVous');
    } else if (userRole === 'OPERATEUR') {
      // L'opérateur voit ses RDV
      rdvs = await RendezVous.find({ operateur: userId }).populate('typeRendezVous');
    } else {
      // Admin ou autre rôle : tout voir
      rdvs = await RendezVous.find().populate('typeRendezVous');
    }
    res.status(200).json({
      success: true,
      message: 'Rendez-vous récupérés avec succès',
      data: rdvs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des rendez-vous',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};

// Obtenir un rendez-vous par ID
export const obtenirRendezVousParId = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    res.status(200).json({
      success: true,
      message: 'Rendez-vous récupéré avec succès',
      data: { id }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du rendez-vous',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};

// Modifier un rendez-vous
export const modifierRendezVous = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;
    const userRole = req.user?.role;
    const RendezVous = require('../models/RendezVous').default;
    const rdv = await RendezVous.findById(id);
    if (!rdv) {
      res.status(404).json({ success: false, message: 'RDV non trouvé' });
      return;
    }
    // Si client, vérifier que le RDV appartient à son opérateur
    if (userRole === 'CLIENT') {
      const User = require('../models/User').default;
      const clientUser = await User.findById(userId);
      if (!clientUser || String(rdv.operateur) !== String(clientUser.operateur)) {
        res.status(403).json({ success: false, message: 'Accès refusé : ce RDV n’appartient pas à votre opérateur.' });
        return;
      }
    }
    // ... ici la logique de modification du RDV ...
    res.status(200).json({
      success: true,
      message: 'Rendez-vous modifié avec succès',
      data: { id }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la modification du rendez-vous',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};

// Supprimer un rendez-vous
export const supprimerRendezVous = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;
    const userRole = req.user?.role;
    const RendezVous = require('../models/RendezVous').default;
    const rdv = await RendezVous.findById(id);
    if (!rdv) {
      res.status(404).json({ success: false, message: 'RDV non trouvé' });
      return;
    }
    // Si client, vérifier que le RDV appartient à son opérateur
    if (userRole === 'CLIENT') {
      const User = require('../models/User').default;
      const clientUser = await User.findById(userId);
      if (!clientUser || String(rdv.operateur) !== String(clientUser.operateur)) {
        res.status(403).json({ success: false, message: 'Accès refusé : ce RDV n’appartient pas à votre opérateur.' });
        return;
      }
    }
    // Suppression réelle du RDV
    await RendezVous.findByIdAndDelete(id);
    res.status(200).json({
      success: true,
      message: 'Rendez-vous supprimé avec succès',
      data: { id }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du rendez-vous',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};