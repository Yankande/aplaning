import express from 'express';
import { protect, restrictTo } from '../middleware/authMiddleware';
import {
  getLiensPartage,
  creerLienPartage,
  toggleStatutLien,
  supprimerLienPartage,
  verifierTokenLien,
  getTypesRdvOperateurPublic,
  creerRendezVousViaLien
} from '../controllers/sharedLinkController';

const router = express.Router();

// Routes protégées pour opérateurs
router.route('/')
  .get(protect, restrictTo('OPERATEUR'), getLiensPartage)
  .post(protect, restrictTo('OPERATEUR'), creerLienPartage);

router.route('/:id/toggle')
  .patch(protect, restrictTo('OPERATEUR'), toggleStatutLien);

router.route('/:id')
  .delete(protect, restrictTo('OPERATEUR'), supprimerLienPartage);

export default router;
