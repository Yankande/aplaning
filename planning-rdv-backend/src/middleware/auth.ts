import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { IJWTPayload } from '../types';

// Étendre l'interface Request pour inclure user
declare global {
  namespace Express {
    interface Request {
      user?: IJWTPayload;
    }
  }
}

// Middleware d'authentification
export const authentification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Accès refusé. Token requis.'
      });
      return;
    }

    const secret = process.env.JWT_SECRET || 'default-secret';
    const decoded = jwt.verify(token, secret) as IJWTPayload;
    // Correction : s'assurer que userId est bien transmis
    req.user = {
      userId: decoded.userId || (decoded as any)._id || '',
      email: decoded.email,
      role: decoded.role,
      iat: decoded.iat,
      exp: decoded.exp
    };
    // DEBUG : log du user injecté dans req
    console.log('AUTH MIDDLEWARE - req.user:', req.user);
    
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token invalide.'
    });
  }
};

// Middleware pour les admins seulement
export const adminSeulement = (req: Request, res: Response, next: NextFunction): void => {
  if (req.user?.role !== 'ADMIN') {
    res.status(403).json({
      success: false,
      message: 'Accès refusé. Droits administrateur requis.'
    });
    return;
  }
  next();
};

// Middleware pour les opérateurs et admins
export const operateurOuAdmin = (req: Request, res: Response, next: NextFunction): void => {
 
  if (req.user?.role !== 'OPERATEUR' && req.user?.role !== 'ADMIN') {
    res.status(403).json({
      success: false,
      message: 'Accès refusé. Droits opérateur ou administrateur requis.'
    });
    return;
  }
  next();
};

// Middleware d'autorisation générique par rôles
export const autorisation = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Accès refusé. Droits insuffisants.'
      });
      return;
    }
    next();
  };
};

// Middleware d'authentification optionnelle
// Utile pour les routes qui peuvent être utilisées par des utilisateurs authentifiés ou non
export const optionalAuthentication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      // Si pas de token, on continue simplement sans définir req.user
      console.log('AUTH OPTIONAL - Aucun token fourni, continue sans authentification');
      return next();
    }

    const secret = process.env.JWT_SECRET || 'default-secret';
    try {
      const decoded = jwt.verify(token, secret) as IJWTPayload;
      req.user = {
        userId: decoded.userId || (decoded as any)._id || '',
        email: decoded.email,
        role: decoded.role,
        iat: decoded.iat,
        exp: decoded.exp
      };
      console.log('AUTH OPTIONAL - Utilisateur authentifié:', req.user);
    } catch (tokenError) {
      // En cas d'erreur de token, on continue sans authentification
      console.log('AUTH OPTIONAL - Token invalide, continue sans authentification');
    }
    
    next();
  } catch (error) {
    // En cas d'erreur, on continue sans authentification
    console.log('AUTH OPTIONAL - Erreur générale, continue sans authentification');
    next();
  }
};