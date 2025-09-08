import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { sendEmail } from '../services/notificationService';

// Import models at the top level to avoid redeclaration issues
const User = require('../models/User').default;
const RendezVous = require('../models/RendezVous').default;
const CreneauReserve = require('../models/CreneauReserve').default;
const TypeRendezVous = require('../models/TypeRendezVous').default;

// Créer un rendez-vous par le client
export const creerRendezVousClient = async (req: Request, res: Response): Promise<void> => {
  try {
    const { typeRendezVous, dateHeure, duree, operateur, formulaireReponses, informationsClient } = req.body;
    
    // Validation des données requises
    if (!typeRendezVous || !dateHeure || !operateur) {
      res.status(400).json({
        success: false,
        message: 'Type de rendez-vous, date/heure et opérateur sont requis'
      });
      return;
    }

    // Récupérer l'ID du client depuis le token JWT
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
      return;
    }

    const clientUser = await User.findById(userId);
    if (!clientUser) {
      res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
      return;
    }

    // Vérifier si le client a déjà un rendez-vous de ce type qui est actif (ni annulé, ni terminé)
    const rendezVousExistant = await RendezVous.findOne({
      client: userId,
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

      // Return a 409 conflict status with a detailed error message that will be shown in a popup
      res.status(409).json({
        success: false,
        message: `Erreur lors de la création du rendez-vous. Détails: Vous avez déjà un rendez-vous actif de type "${typeRendezVousNom}" qui n'est pas encore terminé. Veuillez l'annuler avant d'en prendre un nouveau.`,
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

    // Création du rendez-vous
    const nouveauRdv = await RendezVous.create({
      client: userId,
      operateur: new mongoose.Types.ObjectId(operateur),
      typeRendezVous,
      dateHeure: new Date(dateHeure),
      duree: duree || 60,
      formulaireReponses,
      statut: 'PLANIFIE',
      dateCreation: new Date(),
      dateModification: new Date(),
      informationsClient: {
        nom: clientUser.nom,
        prenom: clientUser.prenom,
        email: clientUser.email,
        telephone: clientUser.telephone,
        ...informationsClient // Informations supplémentaires si fournies
      }
    });

    // Mettre à jour le statut du créneau s'il existe
    try {
      const creneau = await CreneauReserve.findOne({
        operateur,
        dateHeure: new Date(dateHeure),
        statut: 'DISPONIBLE'
      });

      if (creneau) {
        creneau.statut = 'RESERVE';
        await creneau.save();
        console.log(`Créneau ${creneau._id} marqué comme réservé`);
      }
    } catch (creneauError) {
      console.error('Erreur lors de la mise à jour du créneau:', creneauError);
      // Ne pas bloquer la création du RDV si erreur sur le créneau
    }

    // Envoyer des emails de confirmation
    try {
      // Récupérer le type de rendez-vous pour avoir son nom
      let serviceNameStr = 'Rendez-vous';
      try {
        const typeRdvDoc = await TypeRendezVous.findById(typeRendezVous);
        if (typeRdvDoc && typeRdvDoc.nom) {
          serviceNameStr = typeRdvDoc.nom;
        }
      } catch (typeError) {
        console.warn('Erreur récupération nom type RDV:', typeError);
      }

      // Récupérer l'opérateur
      const operateurUser = await User.findById(operateur);
      const operatorName = operateurUser 
        ? `${operateurUser.prenom} ${operateurUser.nom}` 
        : 'Votre conseiller';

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

      // Properly log before attempting to send
      console.log(`💌 Tentative d'envoi d'email au client: ${clientUser.email}`);
      console.log(`💌 Tentative d'envoi d'email à l'opérateur: ${operateurUser?.email || 'N/A'}`);

      // Email client - ensure promise is properly awaited
      const clientEmailResult = await sendEmail(
        clientUser.email,
        'Confirmation de votre rendez-vous',
        'appointment-confirmation',
        {
          clientName: `${clientUser.prenom} ${clientUser.nom}`,
          serviceName: serviceNameStr,
          date: formattedDate,
          time: formattedTime,
          duration: duree || 60,
          operatorName,
          location: operateurUser?.adresse || 'Nos locaux',
        }
      );
      
      console.log(`Email au client ${clientEmailResult ? 'envoyé avec succès' : 'échoué'}`);

      // Email opérateur
      let operatorEmailResult = false;
      if (operateurUser && operateurUser.email) {
        operatorEmailResult = await sendEmail(
          operateurUser.email,
          'Nouveau rendez-vous créé',
          'appointment-confirmation',
          {
            clientName: `${clientUser.prenom} ${clientUser.nom}`,
            serviceName: serviceNameStr,
            date: formattedDate,
            time: formattedTime,
            duration: duree || 60,
            operatorName: 'Vous',
            location: operateurUser?.adresse || 'Vos locaux',
          }
        );
  //      console.log(`Email à l'opérateur ${operatorEmailResult ? 'envoyé avec succès' : 'échoué'}`);
      }

   //   console.log(`✅ Emails de confirmation envoyés - Client: ${clientUser.email} (${clientEmailResult ? 'OK' : 'ERREUR'}), Opérateur: ${operateurUser?.email || 'N/A'} (${operatorEmailResult ? 'OK' : 'N/A'})`);
    } catch (emailError) {
      console.error('Erreur lors de l\'envoi des emails de confirmation:', emailError);
      // Ne pas bloquer la création du RDV si erreur sur les emails
    }

    res.status(201).json({
      success: true,
      message: 'Rendez-vous créé avec succès',
      data: nouveauRdv
    });
  } catch (error) {
    console.error('Erreur lors de la création du rendez-vous client:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du rendez-vous',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};
