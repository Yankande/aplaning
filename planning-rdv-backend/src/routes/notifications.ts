import express from 'express';
import { authentification } from '../middleware/auth';
import { sendEmail, sendSMS } from '../services/notificationService';
import User from '../models/User';

const router = express.Router();

// Envoyer un email
router.post('/email', authentification, async (req, res) => {
  try {
    const { to, subject, template, data } = req.body;

    if (!to || !subject || !template) {
      return res.status(400).json({ 
        message: 'Paramètres manquants: to, subject, template requis' 
      });
    }

    const success = await sendEmail(to, subject, template, data);
    
    if (success) {
      return res.json({ message: 'Email envoyé avec succès' });
    } else {
      return res.status(500).json({ message: 'Erreur lors de l\'envoi de l\'email' });
    }
  } catch (error) {
    console.error('Erreur envoi email:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Envoyer un SMS
router.post('/sms', authentification, async (req, res) => {
  try {
    const { to, message } = req.body;

    if (!to || !message) {
      return res.status(400).json({ 
        message: 'Paramètres manquants: to, message requis' 
      });
    }

    const success = await sendSMS(to, message);
    
    if (success) {
      return res.json({ message: 'SMS envoyé avec succès' });
    } else {
      return res.status(500).json({ message: 'Erreur lors de l\'envoi du SMS' });
    }
  } catch (error) {
    console.error('Erreur envoi SMS:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Notification de confirmation de RDV (simulée)
router.post('/appointment/confirm/:appointmentId', authentification, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    
    // Simulation de récupération de RDV
    const mockAppointment = {
      client: { prenom: 'John', nom: 'Doe', email: 'john@example.com', telephone: '+33123456789' },
      operateur: { prenom: 'Dr.', nom: 'Smith', adresse: '123 Rue Example' },
      typeRdv: { nom: 'Consultation', duree: 30 },
      dateHeure: new Date()
    };

    const appointmentData = {
      clientName: `${mockAppointment.client.prenom} ${mockAppointment.client.nom}`,
      operatorName: `${mockAppointment.operateur.prenom} ${mockAppointment.operateur.nom}`,
      serviceName: mockAppointment.typeRdv.nom,
      date: mockAppointment.dateHeure.toLocaleDateString('fr-FR'),
      time: mockAppointment.dateHeure.toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      duration: mockAppointment.typeRdv.duree,
      location: mockAppointment.operateur.adresse
    };

    // Envoyer email de confirmation
    const emailSent = await sendEmail(
      mockAppointment.client.email,
      'Confirmation de votre rendez-vous',
      'appointment-confirmation',
      appointmentData
    );

    // Envoyer SMS de confirmation
    const smsMessage = `Votre RDV pour ${appointmentData.serviceName} est confirmé le ${appointmentData.date} à ${appointmentData.time} avec ${appointmentData.operatorName}.`;
    const smsSent = await sendSMS(mockAppointment.client.telephone, smsMessage);

    return res.json({
      message: 'Notifications envoyées',
      emailSent,
      smsSent
    });

  } catch (error) {
    console.error('Erreur notification confirmation:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Tests de connectivité
router.post('/test/email', authentification, async (req, res) => {
  try {
    const user = req.user as any;
    const success = await sendEmail(
      user.email,
      'Test de notification email',
      'test-email',
      { userName: `${user.prenom} ${user.nom}` }
    );

    return res.json({ success, message: success ? 'Email de test envoyé' : 'Échec envoi email' });
  } catch (error) {
    console.error('Erreur test email:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.post('/test/sms', authentification, async (req, res) => {
  try {
    const user = req.user as any;
    
    if (!user.telephone) {
      return res.status(400).json({ message: 'Numéro de téléphone manquant' });
    }

    const success = await sendSMS(
      user.telephone,
      `Test SMS depuis RDV Manager. Bonjour ${user.prenom} !`
    );

    return res.json({ success, message: success ? 'SMS de test envoyé' : 'Échec envoi SMS' });
  } catch (error) {
    console.error('Erreur test SMS:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
});

export default router;
