import express from 'express';
import { authentification, operateurOuAdmin } from '../middleware/auth';
import clientController from '../controllers/clientController';

const router = express.Router();

// Middleware : authentification et droits opérateur/admin pour toutes les routes
router.use(authentification);
router.use(operateurOuAdmin);

/**
 * @swagger
 * /api/operateur/clients:
 *   get:
 *     tags: [Opérateur - Clients]
 *     summary: Récupérer tous les clients
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des clients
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
 *                     $ref: '#/components/schemas/User'
 */
router.get('/', clientController.obtenirTous);

/**
 * @swagger
 * /api/operateur/clients/search:
 *   get:
 *     tags: [Opérateur - Clients]
 *     summary: Rechercher des clients
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Terme de recherche
 *     responses:
 *       200:
 *         description: Résultats de recherche
 */
router.get('/search', clientController.rechercher);

/**
 * @swagger
 * /api/operateur/clients:
 *   post:
 *     tags: [Opérateur - Clients]
 *     summary: Créer un nouveau client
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
 *               - prenom
 *               - email
 *             properties:
 *               nom:
 *                 type: string
 *                 description: Nom du client
 *               prenom:
 *                 type: string
 *                 description: Prénom du client
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email du client
 *               telephone:
 *                 type: string
 *                 description: Numéro de téléphone
 *               adresse:
 *                 type: string
 *                 description: Adresse du client (optionnel)
 *               dateNaissance:
 *                 type: string
 *                 format: date
 *                 description: Date de naissance (optionnel, format YYYY-MM-DD)
 *               motDePasse:
 *                 type: string
 *                 description: Mot de passe (optionnel, défaut client123)
 *     responses:
 *       201:
 *         description: Client créé avec succès
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Email déjà utilisé
 */
router.post('/', clientController.creer);

/**
 * @swagger
 * /api/operateur/clients/{id}:
 *   get:
 *     tags: [Opérateur - Clients]
 *     summary: Récupérer un client par ID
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
 *         description: Client trouvé
 *       404:
 *         description: Client non trouvé
 */
router.get('/:id', clientController.obtenirParId);

/**
 * @swagger
 * /api/operateur/clients/{id}:
 *   put:
 *     tags: [Opérateur - Clients]
 *     summary: Mettre à jour un client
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
 *               prenom:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               telephone:
 *                 type: string
 *               adresse:
 *                 type: string
 *                 description: Adresse du client (optionnel)
 *               dateNaissance:
 *                 type: string
 *                 format: date
 *                 description: Date de naissance (optionnel, format YYYY-MM-DD)
 *               actif:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Client mis à jour
 *       404:
 *         description: Client non trouvé
 *       409:
 *         description: Email déjà utilisé
 */
router.put('/:id', clientController.mettreAJour);

/**
 * @swagger
 * /api/operateur/clients/{id}:
 *   delete:
 *     tags: [Opérateur - Clients]
 *     summary: Supprimer un client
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
 *         description: Client supprimé avec succès
 *       404:
 *         description: Client non trouvé
 */
router.delete('/:id', clientController.supprimer);

export default router;
