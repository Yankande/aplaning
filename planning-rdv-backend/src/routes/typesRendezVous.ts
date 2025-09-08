
import express from 'express';
import typeRendezVousController from '../controllers/typeRendezVousController';
import { getPlagesDisponiblesByType } from '../controllers/plagesController';

const router = express.Router();

// Route pour obtenir les créneaux disponibles pour un type de RDV
router.get('/:id/creneaux-disponibles', typeRendezVousController.obtenirCreneauxDisponibles);

// Nouvelle route pour obtenir les plages disponibles (jours disponibles) pour un type de RDV
router.get('/:id/plages-disponibles', getPlagesDisponiblesByType);

// Route de test simple
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Route de test fonctionnelle',
    timestamp: new Date().toISOString()
  });
});

// IMPORTANT: Route pour les types de RDV disponibles (DOIT être avant /:id)
router.get('/disponibles', (req, res) => {
  console.log('[Route /disponibles] Appel reçu');
  return typeRendezVousController.obtenirDisponibles(req, res);
});

/**
 * @swagger
 * /api/types-rdv:
 *   get:
 *     tags: [Types de Rendez-vous]
 *     summary: Récupérer tous les types de rendez-vous
 *     description: Obtenir la liste de tous les types de rendez-vous disponibles
 *     responses:
 *       200:
 *         description: Liste des types de rendez-vous récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Erreur serveur
 */
router.get('/', typeRendezVousController.obtenirTous);

/**
 * @swagger
 * /api/types-rdv/{id}:
 *   get:
 *     tags: [Types de Rendez-vous]
 *     summary: Récupérer un type de rendez-vous par ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Type de rendez-vous trouvé
 *       404:
 *         description: Type non trouvé
 */
router.get('/:id', typeRendezVousController.obtenirParId);

/**
 * @swagger
 * /api/types-rdv:
 *   post:
 *     tags: [Types de Rendez-vous]
 *     summary: Créer un nouveau type de rendez-vous
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nom
 *               - description
 *               - duree
 *             properties:
 *               nom:
 *                 type: string
 *               description:
 *                 type: string
 *               duree:
 *                 type: number
 *               couleur:
 *                 type: string
 *               prix:
 *                 type: number
 *     responses:
 *       201:
 *         description: Type créé avec succès
 *       400:
 *         description: Données invalides
 */
router.post('/', typeRendezVousController.creer);

/**
 * @swagger
 * /api/types-rdv/{id}:
 *   put:
 *     tags: [Types de Rendez-vous]
 *     summary: Mettre à jour un type de rendez-vous
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Type mis à jour
 *       404:
 *         description: Type non trouvé
 */
router.put('/:id', typeRendezVousController.mettreAJour);

/**
 * @swagger
 * /api/types-rdv/{id}:
 *   delete:
 *     tags: [Types de Rendez-vous]
 *     summary: Supprimer un type de rendez-vous
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Type supprimé
 *       404:
 *         description: Type non trouvé
 */
router.delete('/:id', typeRendezVousController.supprimer);

export default router;