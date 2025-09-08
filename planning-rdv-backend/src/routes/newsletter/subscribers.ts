import express from 'express';
import { Newsletter } from '../../models/Newsletter';

const router = express.Router();

// Route protégée par un token secret dans l'URL
router.get('/subscribers/:token', async (req, res) => {
    const { token } = req.params;
    
    // Vérifier le token secret (à définir dans les variables d'environnement)
    const secretToken = process.env.NEWSLETTER_ADMIN_TOKEN || 'aplanning-secret-2025';
    
    if (token !== secretToken) {
        return res.status(401).json({
            success: false,
            message: 'Accès non autorisé'
        });
    }

    try {
        const subscribers = await Newsletter.find()
            .select('email createdAt')
            .sort({ createdAt: -1 });

        return res.json({
            success: true,
            count: subscribers.length,
            subscribers
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des abonnés:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des abonnés'
        });
    }
});

export default router;
