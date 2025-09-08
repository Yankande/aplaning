import express from 'express';
import { authController } from '../controllers/authController';
import { authentification } from '../middleware/auth';

const router = express.Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Authentification]
 *     summary: Inscription d'un nouvel utilisateur
 *     description: Créer un nouveau compte utilisateur avec email et mot de passe
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Utilisateur créé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TokenResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/register', authController.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Authentification]
 *     summary: Connexion utilisateur
 *     description: Authentifier un utilisateur avec email et mot de passe
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Connexion réussie
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TokenResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         description: Identifiants invalides
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/login', authController.login);

/**
 * @swagger
 * /api/auth/refresh-token:
 *   post:
 *     tags: [Authentification]
 *     summary: Rafraîchir le token d'accès
 *     description: Obtenir un nouveau token d'accès en utilisant le refresh token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Token de rafraîchissement
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     responses:
 *       200:
 *         description: Token rafraîchi avec succès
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
 *                   example: "Token rafraîchi avec succès"
 *                 data:
 *                   type: object
 *                   properties:
 *                     accessToken:
 *                       type: string
 *                       example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/refresh-token', authController.refreshToken);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     tags: [Authentification]
 *     summary: Demander la réinitialisation du mot de passe
 *     description: Envoyer un email avec un lien de réinitialisation du mot de passe
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "client@example.com"
 *                 description: Email de l'utilisateur
 *     responses:
 *       200:
 *         description: Email de réinitialisation envoyé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/forgot-password', authController.forgotPassword);

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     tags: [Authentification]
 *     summary: Réinitialiser le mot de passe
 *     description: Définir un nouveau mot de passe avec le token de réinitialisation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, nouveauMotDePasse]
 *             properties:
 *               token:
 *                 type: string
 *                 description: Token de réinitialisation reçu par email
 *                 example: "abc123def456"
 *               nouveauMotDePasse:
 *                 type: string
 *                 minLength: 8
 *                 description: Nouveau mot de passe
 *                 example: "NouveauMotDePasse123!"
 *     responses:
 *       200:
 *         description: Mot de passe réinitialisé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         description: Token invalide ou expiré
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/reset-password', authController.resetPassword);

/**
 * @swagger
 * /api/auth/verify-email/{token}:
 *   get:
 *     tags: [Authentification]
 *     summary: Vérifier l'adresse email
 *     description: Confirmer l'adresse email avec le token de vérification
 *     parameters:
 *       - name: token
 *         in: path
 *         required: true
 *         description: Token de vérification email
 *         schema:
 *           type: string
 *           example: "abc123def456"
 *     responses:
 *       200:
 *         description: Email vérifié avec succès
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Token invalide
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/verify-email/:token', authController.verifyEmail);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags: [Authentification]
 *     summary: Déconnexion utilisateur
 *     description: Invalider le token de rafraîchissement
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Token de rafraîchissement à invalider
 *     responses:
 *       200:
 *         description: Déconnexion réussie
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/logout', authController.logout);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     tags: [Authentification]
 *     summary: Obtenir le profil utilisateur connecté
 *     description: Récupérer les informations de l'utilisateur authentifié
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil utilisateur récupéré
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
 *                   example: "Profil utilisateur"
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/me', authentification, authController.getCurrentUser);

/**
 * @swagger
 * /api/auth/profile:
 *   put:
 *     tags: [Authentification]
 *     summary: Modifier le profil utilisateur
 *     description: Mettre à jour les informations du profil utilisateur
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nom:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 example: "Dupont"
 *               prenom:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 example: "Marie"
 *               telephone:
 *                 type: string
 *                 pattern: "^[0-9+\\-\\s()]+$"
 *                 example: "0123456789"
 *     responses:
 *       200:
 *         description: Profil modifié avec succès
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
 *                   example: "Profil modifié avec succès"
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.put('/profile', authentification, authController.updateProfile);

/**
 * @swagger
 * /api/auth/current-user:
 *   get:
 *     tags: [Authentification]
 *     summary: Récupérer le profil de l'utilisateur connecté
 *     description: Obtient les informations de l'utilisateur actuellement connecté
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil de l'utilisateur récupéré avec succès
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
 *                   example: "Utilisateur récupéré"
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         description: Utilisateur non trouvé
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/current-user', authentification, authController.getCurrentUser);

/**
 * @swagger
 * /api/auth/change-password:
 *   put:
 *     tags: [Authentification]
 *     summary: Changer le mot de passe
 *     description: Modifier le mot de passe de l'utilisateur connecté
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [motDePasseActuel, nouveauMotDePasse]
 *             properties:
 *               motDePasseActuel:
 *                 type: string
 *                 description: Mot de passe actuel
 *                 example: "AncienMotDePasse123!"
 *               nouveauMotDePasse:
 *                 type: string
 *                 minLength: 8
 *                 description: Nouveau mot de passe
 *                 example: "NouveauMotDePasse123!"
 *     responses:
 *       200:
 *         description: Mot de passe modifié avec succès
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.put('/change-password', authController.changePassword);

// Route temporaire pour tester
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Routes d\'authentification disponibles',
    endpoints: [
      'POST /api/auth/register - Inscription',
      'POST /api/auth/login - Connexion',
      'POST /api/auth/refresh-token - Rafraîchir le token',
      'POST /api/auth/forgot-password - Mot de passe oublié',
      'POST /api/auth/reset-password - Réinitialiser le mot de passe',
      'GET /api/auth/verify-email/:token - Vérifier l\'email',
      'POST /api/auth/logout - Déconnexion',
      'GET /api/auth/me - Profil utilisateur (connecté)',
      'PUT /api/auth/profile - Modifier le profil (connecté)',
      'PUT /api/auth/change-password - Changer le mot de passe (connecté)'
    ]
  });
});

export default router;
