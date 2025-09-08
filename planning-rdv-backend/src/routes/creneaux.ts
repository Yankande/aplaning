import express from 'express';
import { TypeRendezVousController } from '../controllers/typeRendezVousController';
import {
  creerCreneaux,
  obtenirCreneauxDisponibles,
  mettreAJourCreneau,
  supprimerCreneau
} from '../controllers/creneauxController';
import { creerRendezVous } from '../controllers/rendezVousController';
import { authentification, adminSeulement } from '../middleware/auth';

const router = express.Router();
const typeRendezVousController = new TypeRendezVousController();

/**
 * @swagger
 * tags:
 *   name: Créneaux
 *   description: Gestion des créneaux et types de RDV
 */

// Routes publiques - Types de RDV
/**
 * @swagger
 * /api/types-rdv:
 *   get:
 *     summary: Récupérer tous les types de RDV actifs
 *     tags: [Créneaux]
 *     responses:
 *       200:
 *         description: Liste des types de RDV
 */
router.get('/types-rdv', typeRendezVousController.obtenirTous);

/**
 * @swagger
 * /api/types-rdv/{id}/creneaux-disponibles:
 *   get:
 *     summary: Récupérer les créneaux disponibles pour un type de RDV
 *     tags: [Créneaux]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du type de RDV
 *       - in: query
 *         name: dateDebut
 *         schema:
 *           type: string
 *           format: date
 *         description: Date de début de recherche
 *       - in: query
 *         name: dateFin
 *         schema:
 *           type: string
 *           format: date
 *         description: Date de fin de recherche
 *     responses:
 *       200:
 *         description: Créneaux disponibles
 */
router.get('/types-rdv/:id/creneaux-disponibles', typeRendezVousController.obtenirCreneauxDisponibles);

/**
 * @swagger
 * /api/creneaux/reserver:
 *   post:
 *     summary: Réserver un créneau
 *     tags: [Créneaux]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - typeRendezVousId
 *               - dateHeure
 *               - informationsClient
 *             properties:
 *               typeRendezVousId:
 *                 type: string
 *               dateHeure:
 *                 type: string
 *                 format: date-time
 *               informationsClient:
 *                 type: object
 *     responses:
 *       201:
 *         description: Créneau réservé avec succès
 */
router.post('/creneaux/reserver', creerRendezVous);

// Routes admin - Gestion des types de RDV
/**
 * @swagger
 * /api/admin/types-rdv:
 *   post:
 *     summary: Créer un nouveau type de RDV (Admin uniquement)
 *     tags: [Créneaux]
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
 *               icone:
 *                 type: string
 *               prix:
 *                 type: number
 *               creneauxDisponibles:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     jourSemaine:
 *                       type: number
 *                     heureDebut:
 *                       type: string
 *                     heureFin:
 *                       type: string
 *                     intervalleMinutes:
 *                       type: number
 *                     actif:
 *                       type: boolean
 *     responses:
 *       201:
 *         description: Type de RDV créé
 */
router.post('/admin/types-rdv', authentification, adminSeulement, typeRendezVousController.creer);

/**
 * @swagger
 * /api/admin/types-rdv/{id}:
 *   put:
 *     summary: Modifier un type de RDV (Admin uniquement)
 *     tags: [Créneaux]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du type de RDV
 *     responses:
 *       200:
 *         description: Type de RDV modifié
 */
router.put('/admin/types-rdv/:id', authentification, adminSeulement, typeRendezVousController.mettreAJour);

export default router;
