import express from 'express';
import mongoose from 'mongoose';
import { sendEmail } from '../services/notificationService';

const router = express.Router();

// Modèle pour les abonnés à la newsletter
const NewsletterSubscriber = mongoose.model('NewsletterSubscriber', new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
}));

// Route pour s'abonner à la newsletter
router.post('/subscribe', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email requis'
      });
    }

    // Vérifier si l'email existe déjà
    const existingSubscriber = await NewsletterSubscriber.findOne({ email });
    if (existingSubscriber) {
      if (!existingSubscriber.isActive) {
        existingSubscriber.isActive = true;
        await existingSubscriber.save();
        return res.json({
          success: true,
          message: 'Réabonnement effectué avec succès'
        });
      }
      return res.status(400).json({
        success: false,
        message: 'Cet email est déjà abonné à la newsletter'
      });
    }

    // Créer un nouvel abonné
    const subscriber = new NewsletterSubscriber({ email });
    await subscriber.save();

    // Envoyer l'email de bienvenue
    await sendEmail(
      email,
      'Bienvenue à la newsletter PLANNING+',
      'newsletter-welcome',
      {
        unsubscribeLink: `https://aplanning.eu/newsletter/unsubscribe?email=${encodeURIComponent(email)}`
      }
    );

    res.status(201).json({
      success: true,
      message: 'Inscription à la newsletter réussie'
    });
    return;
  } catch (error) {
    console.error('Erreur inscription newsletter:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'inscription à la newsletter'
    });
    return;
  }
});

// Route pour se désabonner
router.post('/unsubscribe', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email requis'
      });
    }

    const subscriber = await NewsletterSubscriber.findOne({ email });
    if (!subscriber) {
      return res.status(404).json({
        success: false,
        message: 'Abonné non trouvé'
      });
    }

    subscriber.isActive = false;
    await subscriber.save();

    res.json({
      success: true,
      message: 'Désabonnement effectué avec succès'
    });
    return;
  } catch (error) {
    console.error('Erreur désabonnement:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du désabonnement'
    });
    return;
  }
});

// Route pour obtenir la liste des abonnés (protégée par token)
router.get('/subscribers/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const ADMIN_TOKEN = 'aplanning-secret-2025'; // À déplacer dans les variables d'environnement

    if (token !== ADMIN_TOKEN) {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      });
    }

    const subscribers = await NewsletterSubscriber.find({ isActive: true })
      .sort({ createdAt: -1 })
      .select('email createdAt');

    res.json({
      success: true,
      subscribers
    });
    return;
  } catch (error) {
    console.error('Erreur récupération abonnés:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des abonnés'
    });
    return;
  }
});

export default router;
