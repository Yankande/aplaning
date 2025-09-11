import express from 'express';
import {
  verifierTokenLien,
  getTypesRdvOperateurPublic,
  creerRendezVousViaLien
} from '../controllers/sharedLinkController';

const router = express.Router();

// Routes publiques pour les liens partagés
router.route('/rdv-token/:token')
  .get(verifierTokenLien);

router.route('/operateur/:operateurId/types-rdv')
  .get(getTypesRdvOperateurPublic);

router.route('/rdv-token')
  .post(creerRendezVousViaLien);

export default router;
