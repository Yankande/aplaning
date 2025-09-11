import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { IJWTPayload } from '../types';
import User from '../models/User';

// We won't redefine the Request.user type here since it's already defined in auth.ts
// Instead, we'll just add the id property when we assign to req.user

/**
 * Middleware de protection des routes - vérifie que l'utilisateur est authentifié
 */
export const protect = async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
  try {
    let token;

    // Vérifier si le token est présent dans les headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Si pas de token, renvoyer une erreur
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Vous n\'êtes pas autorisé à accéder à cette ressource'
      });
    }

    // Vérifier le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as IJWTPayload;

    // Vérifier si l'utilisateur existe toujours
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'L\'utilisateur n\'existe plus'
      });
    }

    // Vérifier si l'utilisateur est actif
    if (!user.actif) {
      return res.status(401).json({
        success: false,
        message: 'Votre compte a été désactivé. Veuillez contacter un administrateur.'
      });
    }

    // Ajouter l'utilisateur à la requête
    req.user = {
      id: user._id.toString(),
      userId: user._id.toString(),
      email: user.email,
      role: user.role
    };

    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        success: false,
        message: 'Token invalide ou expiré',
        error: error.message
      });
    }

    console.error('Erreur dans le middleware protect:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: (error as Error).message
    });
  }
};

/**
 * Middleware de restriction d'accès par rôle
 * @param {...string} roles Les rôles autorisés
 */
export const restrictTo = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): Response | void => {
    // Vérifier que l'utilisateur est attaché à la requête
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Vous n\'êtes pas authentifié'
      });
    }

    // Vérifier que le rôle de l'utilisateur est autorisé
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Vous n\'avez pas les permissions nécessaires pour effectuer cette action'
      });
    }

    return next();
  };
};

/**
 * Middleware optionnel pour les routes qui peuvent être soit publiques soit authentifiées
 */
export const optionalAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    let token;

    // Vérifier si le token est présent dans les headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Si pas de token, continuer sans authentifier
    if (!token) {
      return next();
    }

    // Vérifier le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as IJWTPayload;

    // Vérifier si l'utilisateur existe toujours
    const user = await User.findById(decoded.userId);
    if (user && user.actif) {
      // Ajouter l'utilisateur à la requête
      req.user = {
        id: user._id.toString(),
        userId: user._id.toString(),
        email: user.email,
        role: user.role
      };
    }

    return next();
  } catch (error) {
    // En cas d'erreur de token, continuer sans authentifier
    return next();
  }
};
