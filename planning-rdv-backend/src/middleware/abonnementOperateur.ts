import { Request, Response, NextFunction } from 'express';
import User from '../models/User';

// Middleware: vérifie l'abonnement opérateur
export async function checkOperateurAbonnement(req: Request, res: Response, next: NextFunction) {
  try {
    // Vérifie si l'utilisateur est opérateur
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Non authentifié' });
    const user = await User.findById(userId);
    if (!user || user.role !== 'OPERATEUR') return next(); // Ne bloque que les opérateurs

    // Vérifie l'abonnement
    if (!user.abonnementActif || (user.dateFinAbonnement && new Date() > user.dateFinAbonnement)) {
      // Désactive l'accès
      await User.findByIdAndUpdate(userId, { abonnementActif: false, essaiExpire: true });
      return res.status(403).json({ success: false, message: 'Abonnement expiré. Contactez l’admin pour réactiver.' });
    }
    next();
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur vérification abonnement', error: err });
  }
}
