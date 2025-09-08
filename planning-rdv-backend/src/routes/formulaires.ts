import express from 'express';
import { authentification, operateurOuAdmin } from '../middleware/auth';
import { 
  creerFormulaire, 
  obtenirFormulaires, 
  obtenirFormulaireParId,
  mettreAJourFormulaire,
  supprimerFormulaire,
  basculerStatutFormulaire,
  obtenirFormulaireParTypeRdv,
  obtenirFormulaireParCreneau
} from '../controllers/formulaireController';

const router = express.Router();

// Route GET pour obtenir tous les formulaires dynamiques
router.get('/', authentification, operateurOuAdmin, obtenirFormulaires);

// Route POST pour créer un formulaire dynamique
router.post('/', authentification, operateurOuAdmin, creerFormulaire);

// Route GET pour obtenir un formulaire par type de rendez-vous
router.get('/type-rdv/:typeRdvId', obtenirFormulaireParTypeRdv);

// Route GET pour obtenir un formulaire par créneau (pas d'authentification requise pour les clients)
router.get('/pour-creneau/:creneauId', obtenirFormulaireParCreneau);

// Route GET pour obtenir un formulaire par ID
router.get('/:formulaireId', authentification, operateurOuAdmin, obtenirFormulaireParId);

// Route PUT pour mettre à jour un formulaire
router.put('/:formulaireId', authentification, operateurOuAdmin, mettreAJourFormulaire);

// Route DELETE pour supprimer un formulaire
router.delete('/:formulaireId', authentification, operateurOuAdmin, supprimerFormulaire);

// Route PATCH pour changer le statut d'un formulaire (activer/désactiver)
router.patch('/:formulaireId/statut', authentification, operateurOuAdmin, basculerStatutFormulaire);

export default router;