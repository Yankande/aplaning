import express from 'express';
import {
  creerOperateur,
  obtenirTousLesOperateurs,
  obtenirOperateurParId,
  modifierOperateur,
  supprimerOperateur,
  ajouterUtilisateur,
  retirerUtilisateur,
  obtenirStatistiques,
  changerStatut,
  activerAbonnementOperateur
} from '../controllers/operateurController';
import { authentification, adminSeulement, autorisation } from '../middleware/auth';
import { checkOperateurAbonnement } from '../middleware/abonnementOperateur';

const router = express.Router();
// Route admin pour activer/réabonner un opérateur
router.post('/:id/activer-abonnement', authentification, adminSeulement, activerAbonnementOperateur);

/**
 * @swagger
 * /api/operateurs:
 *   post:
 *     summary: Créer un nouvel opérateur
 *     tags: [Opérateurs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nomEntreprise
 *               - typeActivite
 *               - adresse
 *               - telephone
 *               - email
 *             properties:
 *               nomEntreprise:
 *                 type: string
 *                 example: "Centre Médical Espoir"
 *               typeActivite:
 *                 type: string
 *                 enum: [MEDICAL, DENTAIRE, VETERINAIRE, BEAUTE, COIFFURE, ADMINISTRATIF, JURIDIQUE, EDUCATION, SPORT, AUTRE]
 *               siret:
 *                 type: string
 *                 example: "12345678901234"
 *               description:
 *                 type: string
 *               adresse:
 *                 type: object
 *                 properties:
 *                   rue:
 *                     type: string
 *                   ville:
 *                     type: string
 *                   codePostal:
 *                     type: string
 *                   pays:
 *                     type: string
 *               telephone:
 *                 type: string
 *               email:
 *                 type: string
 *               planAbonnement:
 *                 type: string
 *                 enum: [STARTER, PROFESSIONAL, ENTERPRISE]
 *     responses:
 *       201:
 *         description: Opérateur créé avec succès
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Non autorisé
 *       403:
 *         description: Accès refusé
 */
router.post('/', authentification, adminSeulement, creerOperateur);
// Toutes les routes opérateur (hors admin) doivent vérifier l'abonnement
router.use(authentification, checkOperateurAbonnement);

/**
 * @swagger
 * /api/operateurs:
 *   get:
 *     summary: Obtenir la liste des opérateurs
 *     tags: [Opérateurs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Numéro de page
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Nombre d'éléments par page
 *       - in: query
 *         name: statut
 *         schema:
 *           type: string
 *           enum: [ACTIF, SUSPENDU, EXPIRE]
 *         description: Filtrer par statut
 *       - in: query
 *         name: planAbonnement
 *         schema:
 *           type: string
 *           enum: [STARTER, PROFESSIONAL, ENTERPRISE]
 *         description: Filtrer par plan d'abonnement
 *     responses:
 *       200:
 *         description: Liste des opérateurs
 *       401:
 *         description: Non autorisé
 *       403:
 *         description: Accès refusé
 */
router.get('/', authentification, adminSeulement, obtenirTousLesOperateurs);

/**
 * @swagger
 * /api/operateurs/{id}:
 *   get:
 *     summary: Obtenir un opérateur par ID
 *     tags: [Opérateurs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de l'opérateur
 *     responses:
 *       200:
 *         description: Détails de l'opérateur
 *       404:
 *         description: Opérateur non trouvé
 *       401:
 *         description: Non autorisé
 */
router.get('/:id', authentification, autorisation(['ADMIN', 'OPERATEUR']), obtenirOperateurParId);

/**
 * @swagger
 * /api/operateurs/{id}:
 *   put:
 *     summary: Modifier un opérateur
 *     tags: [Opérateurs]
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
 *               nomEntreprise:
 *                 type: string
 *               description:
 *                 type: string
 *               telephone:
 *                 type: string
 *               email:
 *                 type: string
 *               horairesOuverture:
 *                 type: object
 *               parametres:
 *                 type: object
 *     responses:
 *       200:
 *         description: Opérateur modifié avec succès
 *       404:
 *         description: Opérateur non trouvé
 *       401:
 *         description: Non autorisé
 */
router.put('/:id', authentification, autorisation(['ADMIN', 'OPERATEUR']), modifierOperateur);

/**
 * @swagger
 * /api/operateurs/{id}:
 *   delete:
 *     summary: Supprimer un opérateur
 *     tags: [Opérateurs]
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
 *         description: Opérateur supprimé avec succès
 *       404:
 *         description: Opérateur non trouvé
 *       401:
 *         description: Non autorisé
 *       403:
 *         description: Accès refusé (admin uniquement)
 */
router.delete('/:id', authentification, adminSeulement, supprimerOperateur);

/**
 * @swagger
 * /api/operateurs/{id}/utilisateurs:
 *   post:
 *     summary: Ajouter un utilisateur à un opérateur
 *     tags: [Opérateurs]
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
 *             required:
 *               - utilisateurId
 *             properties:
 *               utilisateurId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Utilisateur ajouté avec succès
 *       404:
 *         description: Opérateur ou utilisateur non trouvé
 *       401:
 *         description: Non autorisé
 */
router.post('/:id/utilisateurs', authentification, autorisation(['ADMIN', 'OPERATEUR']), ajouterUtilisateur);

/**
 * @swagger
 * /api/operateurs/{id}/utilisateurs/{utilisateurId}:
 *   delete:
 *     summary: Retirer un utilisateur d'un opérateur
 *     tags: [Opérateurs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: utilisateurId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Utilisateur retiré avec succès
 *       404:
 *         description: Opérateur non trouvé
 *       401:
 *         description: Non autorisé
 */
router.delete('/:id/utilisateurs/:utilisateurId', authentification, autorisation(['ADMIN', 'OPERATEUR']), retirerUtilisateur);

/**
 * @swagger
 * /api/operateurs/{id}/statistiques:
 *   get:
 *     summary: Obtenir les statistiques d'un opérateur
 *     tags: [Opérateurs]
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
 *         description: Statistiques de l'opérateur
 *       404:
 *         description: Opérateur non trouvé
 *       401:
 *         description: Non autorisé
 */
router.get('/:id/statistiques', authentification, autorisation(['ADMIN', 'OPERATEUR']), obtenirStatistiques);

/**
 * @swagger
 * /api/operateurs/{id}/statut:
 *   patch:
 *     summary: Changer le statut d'un opérateur
 *     tags: [Opérateurs]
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
 *             required:
 *               - statut
 *             properties:
 *               statut:
 *                 type: string
 *                 enum: [ACTIF, SUSPENDU, EXPIRE]
 *     responses:
 *       200:
 *         description: Statut changé avec succès
 *       404:
 *         description: Opérateur non trouvé
 *       401:
 *         description: Non autorisé
 *       403:
 *         description: Accès refusé (admin uniquement)
 */
router.patch('/:id/statut', authentification, adminSeulement, changerStatut);

export default router;
