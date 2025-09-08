import express from 'express';
import { Request, Response } from 'express';
import { authentification, operateurOuAdmin } from '../middleware/auth';
import typeRendezVousController from '../controllers/typeRendezVousController';

const router = express.Router();

// Middleware : authentification et droits opérateur/admin pour toutes les routes
router.use(authentification);
router.use(operateurOuAdmin);

/**
 * @swagger
 * /api/operateur/types-rdv:
 *   get:
 *     tags: [Opérateur - Types RDV]
 *     summary: Récupérer tous les types de rendez-vous (opérateur)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des types de rendez-vous
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TypeRendezVous'
 */
router.get('/', typeRendezVousController.obtenirTous);

/**
 * @swagger
 * /api/operateur/types-rdv:
 *   post:
 *     tags: [Opérateur - Types RDV]
 *     summary: Créer un nouveau type de rendez-vous
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nom
 *               - duree
 *             properties:
 *               nom:
 *                 type: string
 *                 description: Nom du type de rendez-vous
 *               description:
 *                 type: string
 *                 description: Description du type
 *               duree:
 *                 type: number
 *                 description: Durée en minutes
 *               couleur:
 *                 type: string
 *                 description: Couleur hexadécimale
 *               prix:
 *                 type: number
 *                 description: Prix du service
 *               options:
 *                 type: object
 *                 description: Options supplémentaires
 *     responses:
 *       201:
 *         description: Type de rendez-vous créé avec succès
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Type déjà existant
 */
router.post('/', typeRendezVousController.creer);

/**
 * @swagger
 * /api/operateur/types-rdv/{id}:
 *   get:
 *     tags: [Opérateur - Types RDV]
 *     summary: Récupérer un type de rendez-vous par ID
 *     security:
 *       - bearerAuth: []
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
 * /api/operateur/types-rdv/{id}:
 *   put:
 *     tags: [Opérateur - Types RDV]
 *     summary: Mettre à jour un type de rendez-vous
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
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
 *               options:
 *                 type: object
 *               actif:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Type mis à jour
 *       404:
 *         description: Type non trouvé
 */
router.put('/:id', typeRendezVousController.mettreAJour);

/**
 * @swagger
 * /api/operateur/types-rdv/{id}/toggle:
 *   patch:
 *     tags: [Opérateur - Types RDV]
 *     summary: Activer/Désactiver un type de rendez-vous
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Statut modifié
 *       404:
 *         description: Type non trouvé
 */
router.patch('/:id/toggle', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    // Récupérer le type actuel
    const TypeRendezVous = require('../models/TypeRendezVous').TypeRendezVous;
    const type = await TypeRendezVous.findById(id);
    
    if (!type) {
      res.status(404).json({
        success: false,
        message: 'Type de rendez-vous non trouvé'
      });
      return;
    }

    // Log avant la modification
    console.log(`[TOGGLE] Type RDV "${type.nom}" (ID: ${type._id}) - Statut actuel: ${type.actif ? 'ACTIF' : 'INACTIF'}`);
    
    // Inverser le statut actif
    const ancienStatut = type.actif;
    type.actif = !type.actif;
    await type.save();
    
    // Log après la modification
    console.log(`[TOGGLE] Type RDV "${type.nom}" - Statut modifié: ${ancienStatut ? 'ACTIF' : 'INACTIF'} → ${type.actif ? 'ACTIF' : 'INACTIF'}`);
    
    // Double vérification
    const typeVerifie = await TypeRendezVous.findById(id);
    console.log(`[TOGGLE] Vérification après sauvegarde - Type RDV "${typeVerifie.nom}" - Statut en base: ${typeVerifie.actif ? 'ACTIF' : 'INACTIF'}`);

    res.json({
      success: true,
      message: `Type de rendez-vous ${type.actif ? 'activé' : 'désactivé'} avec succès`,
      data: type
    });
  } catch (error: any) {
    console.error('Erreur toggle type RDV:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/operateur/types-rdv/{id}:
 *   delete:
 *     tags: [Opérateur - Types RDV]
 *     summary: Supprimer un type de rendez-vous
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du type de rendez-vous à supprimer
 *     responses:
 *       200:
 *         description: Type supprimé avec succès
 *       404:
 *         description: Type non trouvé
 *       500:
 *         description: Erreur serveur
 */
router.delete('/:id', typeRendezVousController.supprimer);

export default router;
