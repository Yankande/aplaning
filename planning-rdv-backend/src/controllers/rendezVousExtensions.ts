import { Request, Response } from 'express';
import { sendEmail } from '../services/notificationService';

// Obtenir les créneaux disponibles
export const obtenirCreneauxDisponibles = async (req: Request, res: Response): Promise<void> => {
  try {
    res.status(200).json({
      success: true,
      message: 'Créneaux disponibles récupérés avec succès',
      data: []
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des créneaux disponibles',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};

// Obtenir les statistiques
export const obtenirStatistiques = async (req: Request, res: Response): Promise<void> => {
  try {
    res.status(200).json({
      success: true,
      message: 'Statistiques récupérées avec succès',
      data: {
        totalRendezVous: 0,
        rendezVousAujourdhui: 0,
        rendezVousCetteSemaine: 0,
        tauxAnnulation: 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};

// Annuler un rendez-vous
export const annulerRendezVous = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { raison } = req.body; // Récupérer la raison d'annulation si fournie
    const RendezVous = require('../models/RendezVous').default;
    
    // Récupérer le RDV avec les données complètes pour l'email
    const rdv = await RendezVous.findById(id).populate('typeRendezVous');
    
    if (!rdv) {
      res.status(404).json({ success: false, message: 'RDV non trouvé' });
      return;
    }
    
    // Mettre à jour le statut
    rdv.statut = 'ANNULE';
    await rdv.save();

    // Envoyer un email de confirmation d'annulation
    try {
      const User = require('../models/User').default;
      
      // Récupérer les informations du client et de l'opérateur
      const clientInfo = rdv.informationsClient || {};
      const clientEmail = clientInfo.email;
      
      // Récupérer l'opérateur
      const operateur = await User.findById(rdv.operateur);
      
      if (clientEmail) {
        // Formatter la date pour l'email
        const dateObj = new Date(rdv.dateHeure);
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
        
        // Récupérer le nom du service
        const serviceNameStr = rdv.typeRendezVous?.nom || 'Rendez-vous';
        const operatorName = operateur ? `${operateur.prenom} ${operateur.nom}` : 'Votre conseiller';
        
     //   console.log(`💌 Tentative d'envoi d'email d'annulation au client: ${clientEmail}`);
        
        // Envoyer l'email au client
        await sendEmail(
          clientEmail,
          'Annulation de votre rendez-vous',
          'appointment-cancellation',
          {
            clientName: `${clientInfo.prenom || ''} ${clientInfo.nom || ''}`.trim() || 'Client',
            serviceName: serviceNameStr,
            date: formattedDate,
            time: formattedTime,
            operatorName: operatorName,
            reason: raison || 'Annulation demandée',
          }
        );
        
    //    console.log(`💌 Tentative d'envoi d'email d'annulation à l'opérateur: ${operateur?.email || 'N/A'}`);
        
        // Envoyer un email à l'opérateur si disponible
        if (operateur && operateur.email) {
          await sendEmail(
            operateur.email,
            'Un rendez-vous a été annulé',
            'appointment-cancellation',
            {
              clientName: `${clientInfo.prenom || ''} ${clientInfo.nom || ''}`.trim() || 'Client',
              serviceName: serviceNameStr,
              date: formattedDate,
              time: formattedTime,
              operatorName: 'Vous',
              reason: raison || 'Annulation demandée par le client',
            }
          );
        }
        
     //   console.log(`✅ Emails d'annulation envoyés - Client: ${clientEmail}, Opérateur: ${operateur?.email || 'N/A'}`);
      } else {
        console.warn("Email du client non trouvé pour l'envoi de confirmation d'annulation");
      }
    } catch (emailError) {
     // console.error("Erreur lors de l'envoi des emails d'annulation:", emailError);
      // Ne pas bloquer la réponse en cas d'erreur d'email
    }

    res.status(200).json({
      success: true,
      message: 'Rendez-vous annulé avec succès',
      data: rdv
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'annulation du rendez-vous',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};

// Mettre à jour le statut d'un rendez-vous
export const updateRendezVousStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { statut } = req.body;
    
    if (!statut) {
      res.status(400).json({ 
        success: false, 
        message: 'Le statut est obligatoire' 
      });
      return;
    }

    // Vérifier si le statut est valide
    const statutsValides = ['PLANIFIE', 'CONFIRME', 'EN_COURS', 'TERMINE', 'ANNULE', 'REPORTE'];
    if (!statutsValides.includes(statut)) {
      res.status(400).json({ 
        success: false, 
        message: `Statut invalide. Les statuts valides sont: ${statutsValides.join(', ')}` 
      });
      return;
    }

    const RendezVous = require('../models/RendezVous').default;
    const rdv = await RendezVous.findById(id);
    
    if (!rdv) {
      res.status(404).json({ success: false, message: 'RDV non trouvé' });
      return;
    }

    // Mettre à jour le statut
    rdv.statut = statut;
    rdv.dateModification = new Date();
    
    await rdv.save();
    
    // Log pour débogage
   // console.log(`RDV ${id} mis à jour: statut ${rdv.statut}`);

    res.status(200).json({
      success: true,
      message: 'Statut du rendez-vous modifié avec succès',
      data: rdv
    });
  } catch (error) {
    //console.error('Erreur lors de la mise à jour du statut du RDV:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la modification du statut',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
};