import { authentification } from '../middleware/auth';
import express from 'express';
import { 
  creerRendezVous, 
  obtenirTousRendezVous, 
  obtenirRendezVousParId, 
  modifierRendezVous, 
  supprimerRendezVous 
} from '../controllers/rendezVousController';
import { 
  obtenirCreneauxDisponibles, 
  obtenirStatistiques, 
  annulerRendezVous,
  updateRendezVousStatus
} from '../controllers/rendezVousExtensions';
import { creerRendezVousClient } from '../controllers/clientRendezVousController';

const router = express.Router();

/**
 * @swagger
 * /api/rdv:
 *   post:
 *     tags: [Rendez-vous]
 *     summary: Créer un nouveau rendez-vous
 *     description: Créer un rendez-vous avec ou sans compte client
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [typeRdv, dateHeure]
 *             properties:
 *               typeRdv:
 *                 type: string
 *                 pattern: "^[0-9a-fA-F]{24}$"
 *                 description: ID du type de rendez-vous
 *                 example: "66a1234567890abcdef12346"
 *               dateHeure:
 *                 type: string
 *                 format: date-time
 *                 description: Date et heure du rendez-vous
 *                 example: "2024-02-15T10:30:00Z"
 *               client:
 *                 type: string
 *                 pattern: "^[0-9a-fA-F]{24}$"
 *                 description: ID du client (optionnel si informationsClient fourni)
 *                 example: "66a1234567890abcdef12345"
 *               informationsClient:
 *                 type: object
 *                 description: Informations client pour RDV sans compte
 *                 properties:
 *                   nom:
 *                     type: string
 *                     example: "Dupont"
 *                   prenom:
 *                     type: string
 *                     example: "Jean"
 *                   email:
 *                     type: string
 *                     format: email
 *                     example: "jean.dupont@example.com"
 *                   telephone:
 *                     type: string
 *                     example: "0123456789"
 *               notes:
 *                 type: string
 *                 maxLength: 1000
 *                 description: Notes optionnelles
 *                 example: "Première consultation"
 *     responses:
 *       201:
 *         description: Rendez-vous créé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Rendez-vous créé avec succès"
 *                 data:
 *                   $ref: '#/components/schemas/RendezVous'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */

router.post('/', authentification, creerRendezVous);

/**
 * @swagger
 * /api/rdv/client:
 *   post:
 *     tags: [Rendez-vous]
 *     summary: Créer un rendez-vous en tant que client
 *     description: Permet à un client de créer un rendez-vous avec envoi d'emails de confirmation
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [typeRendezVous, dateHeure, operateur]
 *             properties:
 *               typeRendezVous:
 *                 type: string
 *                 pattern: "^[0-9a-fA-F]{24}$"
 *                 description: ID du type de rendez-vous
 *                 example: "66a1234567890abcdef12346"
 *               dateHeure:
 *                 type: string
 *                 format: date-time
 *                 description: Date et heure du rendez-vous
 *                 example: "2024-02-15T10:30:00Z"
 *               operateur:
 *                 type: string
 *                 pattern: "^[0-9a-fA-F]{24}$"
 *                 description: ID de l'opérateur
 *                 example: "66a1234567890abcdef12347"
 *               duree:
 *                 type: number
 *                 description: Durée du rendez-vous en minutes
 *                 example: 60
 *               formulaireReponses:
 *                 type: object
 *                 description: Réponses au formulaire associé au type de rendez-vous
 *     responses:
 *       201:
 *         description: Rendez-vous créé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Rendez-vous créé avec succès"
 *                 data:
 *                   $ref: '#/components/schemas/RendezVous'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/client', authentification, creerRendezVousClient);

/**
 * @swagger
 * /api/rdv:
 *   get:
 *     tags: [Rendez-vous]
 *     summary: Obtenir la liste des rendez-vous
 *     description: Récupérer les rendez-vous avec filtres et pagination
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/pageParam'
 *       - $ref: '#/components/parameters/limiteParam'
 *       - $ref: '#/components/parameters/dateDebutParam'
 *       - $ref: '#/components/parameters/dateFinParam'
 *       - name: statut
 *         in: query
 *         description: Filtrer par statut
 *         schema:
 *           type: string
 *           enum: [EN_ATTENTE, CONFIRME, ANNULE, REPORTE, TERMINE, NON_PRESENTE]
 *           example: "CONFIRME"
 *       - name: typeRdv
 *         in: query
 *         description: Filtrer par type de RDV
 *         schema:
 *           type: string
 *           pattern: "^[0-9a-fA-F]{24}$"
 *           example: "66a1234567890abcdef12346"
 *       - name: client
 *         in: query
 *         description: Filtrer par client
 *         schema:
 *           type: string
 *           pattern: "^[0-9a-fA-F]{24}$"
 *           example: "66a1234567890abcdef12345"
 *       - name: search
 *         in: query
 *         description: Recherche textuelle
 *         schema:
 *           type: string
 *           example: "Dupont"
 *     responses:
 *       200:
 *         description: Liste des rendez-vous récupérée
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/PaginationResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/RendezVous'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/', obtenirTousRendezVous);

/**
 * @swagger
 * /api/rdv/creneaux-disponibles:
 *   get:
 *     tags: [Rendez-vous]
 *     summary: Obtenir les créneaux disponibles
 *     description: Récupérer les créneaux libres pour un type de RDV et une date
 *     parameters:
 *       - name: date
 *         in: query
 *         required: true
 *         description: Date pour laquelle chercher les créneaux
 *         schema:
 *           type: string
 *           format: date
 *           example: "2024-02-15"
 *       - name: typeRdv
 *         in: query
 *         required: true
 *         description: ID du type de rendez-vous
 *         schema:
 *           type: string
 *           pattern: "^[0-9a-fA-F]{24}$"
 *           example: "66a1234567890abcdef12346"
 *     responses:
 *       200:
 *         description: Créneaux disponibles récupérés
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: string
 *                     format: date-time
 *                     example: "2024-02-15T10:30:00Z"
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/creneaux-disponibles', obtenirCreneauxDisponibles);

/**
 * @swagger
 * /api/rdv/statistiques:
 *   get:
 *     tags: [Statistiques]
 *     summary: Obtenir les statistiques des rendez-vous
 *     description: Récupérer les statistiques et analyses des rendez-vous
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/dateDebutParam'
 *       - $ref: '#/components/parameters/dateFinParam'
 *     responses:
 *       200:
 *         description: Statistiques récupérées
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/StatistiquesRendezVous'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/statistiques', obtenirStatistiques);

/**
 * @swagger
 * /api/rdv/{id}:
 *   get:
 *     tags: [Rendez-vous]
 *     summary: Obtenir un rendez-vous par ID
 *     description: Récupérer les détails complets d'un rendez-vous
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Rendez-vous récupéré
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/RendezVous'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/:id', obtenirRendezVousParId);

/**
 * @swagger
 * /api/rdv/{id}:
 *   put:
 *     tags: [Rendez-vous]
 *     summary: Modifier un rendez-vous
 *     description: Mettre à jour les informations d'un rendez-vous
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dateHeure:
 *                 type: string
 *                 format: date-time
 *                 description: Nouvelle date et heure
 *                 example: "2024-02-16T14:00:00Z"
 *               statut:
 *                 type: string
 *                 enum: [EN_ATTENTE, CONFIRME, ANNULE, REPORTE, TERMINE, NON_PRESENTE]
 *                 description: Nouveau statut
 *                 example: "CONFIRME"
 *               notes:
 *                 type: string
 *                 maxLength: 1000
 *                 description: Notes mises à jour
 *                 example: "Client a confirmé sa présence"
 *               informationsClient:
 *                 type: object
 *                 description: Informations client mises à jour
 *                 properties:
 *                   nom:
 *                     type: string
 *                   prenom:
 *                     type: string
 *                   email:
 *                     type: string
 *                     format: email
 *                   telephone:
 *                     type: string
 *     responses:
 *       200:
 *         description: Rendez-vous modifié avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Rendez-vous modifié avec succès"
 *                 data:
 *                   $ref: '#/components/schemas/RendezVous'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.put('/:id', modifierRendezVous);

/**
 * @swagger
 * /api/rdv/{id}/annuler:
 *   patch:
 *     tags: [Rendez-vous]
 *     summary: Annuler un rendez-vous
 *     description: Annuler un rendez-vous avec une raison optionnelle
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               raison:
 *                 type: string
 *                 maxLength: 500
 *                 description: Raison de l'annulation
 *                 example: "Empêchement de dernière minute"
 *     responses:
 *       200:
 *         description: Rendez-vous annulé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Rendez-vous annulé avec succès"
 *                 data:
 *                   $ref: '#/components/schemas/RendezVous'
 *       400:
 *         description: Rendez-vous ne peut pas être annulé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.patch('/:id/annuler', annulerRendezVous);

/**
 * @swagger
 * /api/rdv/{id}/statut:
 *   patch:
 *     tags: [Rendez-vous]
 *     summary: Mettre à jour le statut d'un rendez-vous
 *     description: Changer le statut d'un rendez-vous (planifié, confirmé, en cours, terminé, etc.)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [statut]
 *             properties:
 *               statut:
 *                 type: string
 *                 enum: [PLANIFIE, CONFIRME, EN_COURS, TERMINE, ANNULE, REPORTE]
 *                 description: Nouveau statut du rendez-vous
 *                 example: "CONFIRME"
 *     responses:
 *       200:
 *         description: Statut mis à jour avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Statut du rendez-vous modifié avec succès"
 *                 data:
 *                   $ref: '#/components/schemas/RendezVous'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.patch('/:id/statut', authentification, updateRendezVousStatus);

// Route temporaire pour tester
router.delete('/:id', authentification, supprimerRendezVous);

// Route temporaire pour tester
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Routes des rendez-vous disponibles',
    endpoints: [
      'POST /api/rdv - Créer un rendez-vous',
      'GET /api/rdv - Liste des rendez-vous (avec filtres)',
      'GET /api/rdv/creneaux-disponibles?date=YYYY-MM-DD&typeRdv=ID - Créneaux disponibles',
      'GET /api/rdv/statistiques - Statistiques des RDV',
      'GET /api/rdv/:id - Détails d\'un rendez-vous',
      'PUT /api/rdv/:id - Modifier un rendez-vous',
      'PATCH /api/rdv/:id/annuler - Annuler un rendez-vous',
      'DELETE /api/rdv/:id - Supprimer un rendez-vous'
    ]
  });
});

export default router;
