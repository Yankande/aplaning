import express from 'express';
import { authentification, operateurOuAdmin } from '../middleware/auth';
import {
  creerPlageCreneau,
  obtenirPlagesCreneaux,
  mettreAJourPlageCreneau,
  supprimerPlageCreneau
} from '../controllers/plageCreneauxController';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: PlagesCreneaux
 *   description: Gestion des plages de créneaux
 */

/**
 * @swagger
 * /api/plages-creneaux:
 *   get:
 *     summary: Obtenir toutes les plages de créneaux
 *     tags: [PlagesCreneaux]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: typeRdvId
 *         schema:
 *           type: string
 *         description: ID du type de RDV
 *       - in: query
 *         name: formulaireId
 *         schema:
 *           type: string
 *         description: ID du formulaire associé
 *       - in: query
 *         name: actif
 *         schema:
 *           type: boolean
 *         description: Statut actif/inactif
 *     responses:
 *       200:
 *         description: Liste des plages de créneaux
 */
router.get('/', authentification, operateurOuAdmin, obtenirPlagesCreneaux);

/**
 * @swagger
 * /api/plages-creneaux:
 *   post:
 *     summary: Créer une nouvelle plage de créneaux
 *     tags: [PlagesCreneaux]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - typeRendezVousId
 *               - formulaireId
 *               - dateDebut
 *               - dateFin
 *               - heureDebut
 *               - heureFin
 *               - dureeCreneau
 *             properties:
 *               typeRendezVousId:
 *                 type: string
 *               formulaireId:
 *                 type: string
 *               dateDebut:
 *                 type: string
 *                 format: date
 *               dateFin:
 *                 type: string
 *                 format: date
 *               heureDebut:
 *                 type: string
 *               heureFin:
 *                 type: string
 *               dureeCreneau:
 *                 type: number
 *               frequence:
 *                 type: number
 *               nombreMaxRdvParCreneau:
 *                 type: number
 *               jours:
 *                 type: array
 *                 items:
 *                   type: number
 *               exceptions:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: date
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Plage de créneaux créée
 */
router.post('/', authentification, operateurOuAdmin, creerPlageCreneau);

/**
 * @swagger
 * /api/plages-creneaux/{plageId}:
 *   put:
 *     summary: Mettre à jour une plage de créneaux
 *     tags: [PlagesCreneaux]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: plageId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la plage à modifier
 *     responses:
 *       200:
 *         description: Plage de créneaux mise à jour
 */
router.put('/:plageId', authentification, operateurOuAdmin, mettreAJourPlageCreneau);

/**
 * @swagger
 * /api/plages-creneaux/{plageId}:
 *   delete:
 *     summary: Supprimer une plage de créneaux
 *     tags: [PlagesCreneaux]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: plageId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la plage à supprimer
 *     responses:
 *       200:
 *         description: Plage de créneaux supprimée
 */
router.delete('/:plageId', authentification, operateurOuAdmin, supprimerPlageCreneau);

export default router;
