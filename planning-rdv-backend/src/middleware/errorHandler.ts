import { Request, Response, NextFunction } from 'express';
import { IApiResponse } from '../types';

// Classe d'erreur personnalisée
export class AppError extends Error {
  public statusCode: number;
  public status: string;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Middleware de gestion d'erreurs globales
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let error = { ...err };
  error.message = err.message;

  // Log de l'erreur pour le debugging
  console.error('❌ Erreur capturée:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    timestamp: new Date().toISOString()
  });

  // Erreur de validation Mongoose
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((val: any) => val.message).join(', ');
    error = new AppError(message, 400);
  }

  // Erreur de clé dupliquée MongoDB
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `${field} existe déjà. Veuillez utiliser une autre valeur.`;
    error = new AppError(message, 400);
  }

  // Erreur de cast MongoDB (ID invalide)
  if (err.name === 'CastError') {
    const message = 'Identifiant invalide';
    error = new AppError(message, 400);
  }

  // Erreur JWT
  if (err.name === 'JsonWebTokenError') {
    const message = 'Token invalide';
    error = new AppError(message, 401);
  }

  // Erreur JWT expiré
  if (err.name === 'TokenExpiredError') {
    const message = 'Token expiré';
    error = new AppError(message, 401);
  }

  // Erreur de syntaxe JSON
  if (err.type === 'entity.parse.failed') {
    const message = 'Format JSON invalide';
    error = new AppError(message, 400);
  }

  const response: IApiResponse = {
    success: false,
    error: error.message || 'Erreur interne du serveur'
  };

  // En développement, inclure la stack trace
  if (process.env.NODE_ENV === 'development') {
    response.data = {
      stack: err.stack,
      details: error
    };
  }

  const statusCode = error.statusCode || 500;
  res.status(statusCode).json(response);
};

// Middleware pour les routes non trouvées
export const notFound = (req: Request, res: Response, next: NextFunction): void => {
  const error = new AppError(`Route ${req.originalUrl} non trouvée`, 404);
  next(error);
};

// Helper pour encapsuler les fonctions async et capturer les erreurs
export const catchAsync = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
};
