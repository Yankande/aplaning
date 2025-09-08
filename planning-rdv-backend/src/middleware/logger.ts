import { Request, Response, NextFunction } from 'express';

// Interface pour enrichir la Request avec des informations de timing
interface RequestWithTiming extends Request {
  startTime?: number;
}

// Middleware de logging des requêtes
export const logger = (req: RequestWithTiming, res: Response, next: NextFunction): void => {
  // Enregistrer l'heure de début de la requête
  req.startTime = Date.now();

  // Informations de base de la requête
  const logData = {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  };

  console.log(`📝 ${logData.method} ${logData.url} - IP: ${logData.ip}`);

  // Intercepter la réponse pour logger le temps de traitement
  const originalSend = res.send;
  res.send = function(body: any) {
    const responseTime = req.startTime ? Date.now() - req.startTime : 0;
    
    // Log de la réponse avec code de statut et temps de traitement
    const statusEmoji = getStatusEmoji(res.statusCode);
    console.log(
      `${statusEmoji} ${logData.method} ${logData.url} - ${res.statusCode} - ${responseTime}ms`
    );

    // Log détaillé en cas d'erreur
    if (res.statusCode >= 400) {
      console.error(`🚨 Erreur détaillée:`, {
        ...logData,
        statusCode: res.statusCode,
        responseTime: `${responseTime}ms`,
        body: body ? JSON.stringify(body).substring(0, 500) : 'Pas de body'
      });
    }

    // Appeler la méthode send originale
    return originalSend.call(this, body);
  };

  next();
};

// Helper pour obtenir l'emoji selon le code de statut
function getStatusEmoji(statusCode: number): string {
  if (statusCode >= 200 && statusCode < 300) return '✅';
  if (statusCode >= 300 && statusCode < 400) return '🔄';
  if (statusCode >= 400 && statusCode < 500) return '⚠️';
  if (statusCode >= 500) return '❌';
  return '📤';
}

// Middleware de logging des erreurs critiques
export const logError = (error: Error, context?: any): void => {
  console.error('🔥 Erreur critique:', {
    message: error.message,
    stack: error.stack,
    context,
    timestamp: new Date().toISOString()
  });
};

// Middleware de logging des actions importantes (audit)
export const logAudit = (action: string, userId: string, details?: any): void => {
  console.log('📋 Action audit:', {
    action,
    userId,
    details,
    timestamp: new Date().toISOString()
  });
};

export default { logger, logError, logAudit };
