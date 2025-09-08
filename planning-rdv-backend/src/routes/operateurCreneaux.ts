import express from 'express';
import { Request, Response } from 'express';
import { authentification, operateurOuAdmin } from '../middleware/auth';
import {
  creerCreneaux,
  obtenirCreneauxDisponibles,
  mettreAJourCreneau,
  supprimerCreneau,
  obtenirTousCreneaux
} from '../controllers/creneauxController';

const router = express.Router();

// Routes pour la gestion des créneaux par les opérateurs
router.post('/', authentification, operateurOuAdmin, creerCreneaux);
router.get('/', authentification, operateurOuAdmin, obtenirCreneauxDisponibles);
// Route pour obtenir tous les créneaux de l'opérateur (tous statuts)
router.get('/creneaux', authentification, operateurOuAdmin, obtenirTousCreneaux);
router.get('/all', authentification, operateurOuAdmin, obtenirTousCreneaux);
router.put('/:creneauId', authentification, operateurOuAdmin, mettreAJourCreneau);
router.delete('/:creneauId', authentification, operateurOuAdmin, supprimerCreneau);

export default router;
