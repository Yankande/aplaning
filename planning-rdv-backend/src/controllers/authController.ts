import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { IApiResponse, IJWTPayload } from '../types';
import { AppError } from '../middleware/errorHandler';

class AuthController {
  // Générer un token JWT
  private generateToken(payload: IJWTPayload): string {
    const secret = process.env.JWT_SECRET || 'default-secret';
    const expiration = process.env.JWT_EXPIRE || '24h';
    return jwt.sign(payload, secret, { expiresIn: expiration as any });
  }

  // Générer un refresh token
  private generateRefreshToken(payload: IJWTPayload): string {
    const secret = process.env.JWT_REFRESH_SECRET || 'default-refresh-secret';
    const expiration = process.env.JWT_REFRESH_EXPIRE || '7d';
    return jwt.sign(payload, secret, { expiresIn: expiration as any });
  }

  // Inscription
  public register = async (req: Request, res: Response): Promise<void> => {
    const { email, nom, prenom, telephone, motDePasse, role } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const utilisateurExistant = await User.findOne({ email });
    if (utilisateurExistant) {
      throw new AppError('Un compte avec cet email existe déjà', 400);
    }

    // Générer un token de vérification email
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Créer le nouvel utilisateur avec le token de vérification
    const nouvelUtilisateur = await User.create({
      email,
      nom,
      prenom,
      telephone,
      motDePasse,
      role: role || 'CLIENT',
      tokenVerificationEmail: verificationToken
    });

    // Générer les tokens
    const payload: IJWTPayload = {
      userId: nouvelUtilisateur._id,
      email: nouvelUtilisateur.email,
      role: nouvelUtilisateur.role
    };

    const token = this.generateToken(payload);
    const refreshToken = this.generateRefreshToken(payload);

    // Envoi de l'email de bienvenue et de vérification
    try {
      const { sendMail } = await import('../utils/emailService');
      await sendMail({
        to: email,
        subject: 'Bienvenue sur APlanning',
        html: `
          <div style="font-family: Arial, sans-serif; color: #222;">
            <h2>Bienvenue sur APlanning !</h2>
            <p>Bonjour ${prenom} ${nom},</p>
            <p>Votre compte opérateur a été créé avec succès.</p>
            <p>Vous pouvez maintenant vous connecter à la plateforme et commencer à gérer vos clients et rendez-vous.</p>
            <p>Pour activer votre compte, veuillez vérifier votre adresse email en cliquant sur le lien reçu dans un second email.</p>
            <br/>
            <p style="color: #555; font-size: 0.95em;">Support technique APlanning</p>
          </div>
        `
      });
      // Lien de vérification
      const verifyUrl = `${process.env.FRONTEND_URL || 'https://aplanning.eu'}/verify-email?token=${verificationToken}`;
      await sendMail({
        to: email,
        subject: 'Confirmez votre adresse email',
        html: `<p>Pour activer votre compte, veuillez cliquer sur le lien suivant :<br/><a href="${verifyUrl}">${verifyUrl}</a></p>`
      });
    } catch (err) {
      console.error('Erreur envoi email de bienvenue ou vérification:', err);
    }

    const response: IApiResponse = {
      success: true,
      message: 'Compte créé avec succès',
      data: {
        user: nouvelUtilisateur,
        token,
        refreshToken
      }
    };

    res.status(201).json(response);
  };

  // Connexion
  public login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, motDePasse, password } = req.body;
      const passwordToUse = motDePasse || password; // Accepter les deux formats

      // Validation des champs requis
      if (!email || !passwordToUse) {
        res.status(400).json({ success: false, message: 'Email et mot de passe obligatoires' });
        return;
      }

      // Trouver l'utilisateur avec le mot de passe
      const utilisateur = await User.findOne({ email }).select('+motDePasse');
      if (!utilisateur) {
        res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
        return;
      }

      // Vérifier le mot de passe
      const motDePasseCorrect = await utilisateur.comparerMotDePasse(passwordToUse);
      if (!motDePasseCorrect) {
        res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
        return;
      }

      // Vérifier si le compte est actif
      if (!utilisateur.actif) {
        res.status(401).json({ success: false, message: 'Compte désactivé. Contactez l\'administrateur' });
        return;
      }

      // Vérification spécifique pour les clients : le champ operateur doit être défini
      if (utilisateur.role === 'CLIENT' && !utilisateur.operateur) {
        res.status(401).json({ success: false, message: 'Compte client non associé à un opérateur. Veuillez contacter votre opérateur.' });
        return;
      }

      // Mettre à jour le dernier login
      await utilisateur.mettreAJourDernierLogin();

      // Générer les tokens
      const payload: IJWTPayload = {
        userId: utilisateur._id,
        email: utilisateur.email,
        role: utilisateur.role
      };

      const token = this.generateToken(payload);
      const refreshToken = this.generateRefreshToken(payload);

      // Retirer le mot de passe de la réponse
      utilisateur.motDePasse = undefined as any;

      const response: IApiResponse = {
        success: true,
        message: 'Connexion réussie',
        data: {
          user: utilisateur,
          token,
          refreshToken
        }
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Erreur login:', error);
      res.status(500).json({ success: false, message: error.message || 'Erreur interne du serveur' });
    }
  };

  // Rafraîchir le token
  public refreshToken = async (req: Request, res: Response): Promise<void> => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new AppError('Refresh token manquant', 400);
    }

    try {
      // Vérifier le refresh token
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as IJWTPayload;
      
      // Vérifier que l'utilisateur existe toujours
      const utilisateur = await User.findById(decoded.userId);
      if (!utilisateur || !utilisateur.actif) {
        throw new AppError('Utilisateur non trouvé ou désactivé', 401);
      }

      // Générer de nouveaux tokens
      const payload: IJWTPayload = {
        userId: utilisateur._id,
        email: utilisateur.email,
        role: utilisateur.role
      };

      const newToken = this.generateToken(payload);
      const newRefreshToken = this.generateRefreshToken(payload);

      const response: IApiResponse = {
        success: true,
        message: 'Token rafraîchi avec succès',
        data: {
          token: newToken,
          refreshToken: newRefreshToken
        }
      };

      res.status(200).json(response);
    } catch (error) {
      throw new AppError('Refresh token invalide', 401);
    }
  };

  // Mot de passe oublié
  public forgotPassword = async (req: Request, res: Response): Promise<void> => {
    const { email } = req.body;

    const utilisateur = await User.findOne({ email });
    if (!utilisateur) {
      throw new AppError('Aucun compte trouvé avec cet email', 404);
    }

    // Générer un token de reset
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Sauvegarder le token avec expiration (10 minutes)
    utilisateur.tokenResetMotDePasse = hashedToken;
    utilisateur.dateExpirationTokenReset = new Date(Date.now() + 10 * 60 * 1000);
    await utilisateur.save();

    // Envoi de l'email avec le lien de reset
  let emailSent = false;
  let emailError: string | undefined = undefined;
    try {
      const { sendMail } = await import('../utils/emailService');
      const resetUrl = `${process.env.FRONTEND_URL || 'https://aplanning.eu'}/reset-password?token=${resetToken}`;
      await sendMail({
        to: email,
        subject: 'Réinitialisation de votre mot de passe',
        html: `
          <div style="font-family: Arial, sans-serif; color: #222;">
            <h2>Réinitialisation de votre mot de passe</h2>
            <p>Bonjour,</p>
            <p>Vous avez demandé la réinitialisation de votre mot de passe sur APlanning.</p>
            <p>Pour choisir un nouveau mot de passe, cliquez sur le lien ci-dessous :</p>
            <p><a href="${resetUrl}" style="color: #1976d2;">Réinitialiser mon mot de passe</a></p>
            <p>Ce lien est valable 10 minutes pour des raisons de sécurité.</p>
            <p>Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet email.</p>
            <br/>
            <p style="color: #555; font-size: 0.95em;">Support technique APlanning</p>
          </div>
        `
      });
      emailSent = true;
    } catch (err) {
      if (err instanceof Error) {
        emailError = err.message;
      } else {
        emailError = String(err);
      }
      console.error('Erreur envoi email reset password:', err);
    }

    const response: IApiResponse = {
      success: emailSent,
      message: emailSent
        ? 'Instructions envoyées par email'
        : `Impossible d'envoyer l'email, réessayez plus tard. ${emailError ? 'Erreur: ' + emailError : ''}`,
      error: emailError
    };

    res.status(emailSent ? 200 : 500).json(response);
  };

  // Réinitialiser le mot de passe
  public resetPassword = async (req: Request, res: Response): Promise<void> => {
    const { token, nouveauMotDePasse } = req.body;

    // Hasher le token reçu
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    // Trouver l'utilisateur avec le token valide
    const utilisateur = await User.findOne({
      tokenResetMotDePasse: hashedToken,
      dateExpirationTokenReset: { $gt: Date.now() }
    });

    if (!utilisateur) {
      throw new AppError('Token invalide ou expiré', 400);
    }

    // Mettre à jour le mot de passe
    utilisateur.motDePasse = nouveauMotDePasse;
    utilisateur.tokenResetMotDePasse = undefined;
    utilisateur.dateExpirationTokenReset = undefined;
    await utilisateur.save();

    const response: IApiResponse = {
      success: true,
      message: 'Mot de passe réinitialisé avec succès'
    };

    res.status(200).json(response);
  };

  // Vérifier l'email
  public verifyEmail = async (req: Request, res: Response): Promise<void> => {
    const { token } = req.params;

    const utilisateur = await User.findOne({ tokenVerificationEmail: token });
    if (!utilisateur) {
      throw new AppError('Token de vérification invalide', 400);
    }

    utilisateur.emailVerifie = true;
    utilisateur.tokenVerificationEmail = undefined;
    await utilisateur.save();

    const response: IApiResponse = {
      success: true,
      message: 'Email vérifié avec succès'
    };

    res.status(200).json(response);
  };

  // Déconnexion (côté client principalement)
  public logout = async (req: Request, res: Response): Promise<void> => {
    // En JWT, la déconnexion se fait côté client en supprimant le token
    // Ici on peut logger l'action ou invalider le token dans une blacklist
    
    const response: IApiResponse = {
      success: true,
      message: 'Déconnexion réussie'
    };

    res.status(200).json(response);
  };

  // Obtenir l'utilisateur actuel
  public getCurrentUser = async (req: Request, res: Response): Promise<void> => {
    try {
      // On suppose que le middleware d'authentification ajoute req.user (contenant userId)
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Non authentifié' });
        return;
      }
      // Récupérer l'utilisateur en base
      const user = await (await import('../models/User')).default.findById(userId).select('-motDePasse');
      if (!user) {
        res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
        return;
      }
      res.status(200).json({ success: true, message: 'Utilisateur récupéré', data: user });
    } catch (error: any) {
      console.error('Erreur getCurrentUser:', error);
      res.status(500).json({ success: false, message: 'Erreur serveur', error: error.message });
    }
  };

  // Mettre à jour le profil
  public updateProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Non authentifié' });
        return;
      }

      const { nom, prenom, telephone, adresse, bio } = req.body;

      // Ne pas autoriser la modification de l'email ou du mot de passe via cette route
      const updateData = {
        nom,
        prenom,
        telephone,
        adresse,
        bio
      };

      const user = await (await import('../models/User')).default.findByIdAndUpdate(
        userId,
        updateData,
        { new: true, runValidators: true }
      ).select('-motDePasse');

      if (!user) {
        res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Profil mis à jour avec succès',
        data: user
      });
    } catch (error: any) {
      console.error('Erreur updateProfile:', error);
      res.status(500).json({ success: false, message: 'Erreur serveur', error: error.message });
    }
  };

  // Changer le mot de passe
  public changePassword = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Non authentifié' });
        return;
      }
      
      const { currentPassword, newPassword } = req.body;
      
      // Vérification des données requises
      if (!currentPassword || !newPassword) {
        res.status(400).json({ 
          success: false, 
          message: 'Le mot de passe actuel et le nouveau mot de passe sont requis' 
        });
        return;
      }
      
      // Vérification de la longueur du nouveau mot de passe
      if (newPassword.length < 6) {
        res.status(400).json({ 
          success: false, 
          message: 'Le nouveau mot de passe doit contenir au moins 6 caractères' 
        });
        return;
      }
      
      // Récupération de l'utilisateur
      const User = (await import('../models/User')).default;
      // Récupération de l'utilisateur avec le champ mot de passe
      const user = await User.findById(userId).select('+motDePasse');
      
      if (!user) {
        res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
        return;
      }
      
      // Vérification du mot de passe actuel en utilisant la méthode du modèle
      const isMatch = await user.comparerMotDePasse(currentPassword);
      if (!isMatch) {
        res.status(400).json({ success: false, message: 'Mot de passe actuel incorrect' });
        return;
      }
      
      // Mise à jour du mot de passe
      // Le hachage sera géré automatiquement par le middleware pre-save du modèle
      user.motDePasse = newPassword;
      await user.save();
      
      // Réponse de succès
      res.status(200).json({
        success: true,
        message: 'Mot de passe modifié avec succès'
      });
      
    } catch (error: any) {
      console.error('Erreur changePassword:', error);
      res.status(500).json({ success: false, message: 'Erreur serveur', error: error.message });
    }
  };
}

export const authController = new AuthController();
