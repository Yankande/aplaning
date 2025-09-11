// routes/creneauxCapacite.ts
import express from 'express';
import { authentification, optionalAuthentication } from '../middleware/auth';
import { 
  getCreneauxAvecCapacite, 
  reserverCreneauAvecCapacite, 
  annulerRendezVous 
} from '../controllers/creneauCapaciteController';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: CreneauxCapacite
 *   description: Gestion des créneaux avec capacité multiple
 */

/**
 * @swagger
 * /api/creneaux-capacite:
 *   get:
 *     summary: Récupérer les créneaux disponibles avec leur capacité restante
 *     tags: [CreneauxCapacite]
 *     parameters:
 *       - in: query
 *         name: typeRdvId
 *         schema:
 *           type: string
 *         description: ID du type de rendez-vous
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Date spécifique pour filtrer les créneaux (YYYY-MM-DD)
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Date de début pour filtrer les créneaux
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Date de fin pour filtrer les créneaux
 *     responses:
 *       200:
 *         description: Liste des créneaux disponibles avec leur capacité
 */
router.get('/', getCreneauxAvecCapacite);

/**
 * @swagger
 * /api/creneaux-capacite/reserver:
 *   post:
 *     summary: Réserver un créneau en tenant compte de sa capacité
 *     tags: [CreneauxCapacite]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - creneauId
 *               - informationsClient
 *             properties:
 *               creneauId:
 *                 type: string
 *               informationsClient:
 *                 type: object
 *                 properties:
 *                   nom:
 *                     type: string
 *                   prenom:
 *                     type: string
 *                   email:
 *                     type: string
 *                   telephone:
 *                     type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Créneau réservé avec succès
 *       400:
 *         description: Requête invalide ou créneau complet
 *       404:
 *         description: Créneau non trouvé
 */
router.post('/reserver', optionalAuthentication, reserverCreneauAvecCapacite);

/**
 * @swagger
 * /api/creneaux-capacite/annuler:
 *   post:
 *     summary: Annuler un rendez-vous
 *     tags: [CreneauxCapacite]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rendezVousId:
 *                 type: string
 *               codeConfirmation:
 *                 type: string
 *     responses:
 *       200:
 *         description: Rendez-vous annulé avec succès
 *       400:
 *         description: Requête invalide
 *       404:
 *         description: Rendez-vous non trouvé
 */
router.post('/annuler', optionalAuthentication, annulerRendezVous);

export default router;
