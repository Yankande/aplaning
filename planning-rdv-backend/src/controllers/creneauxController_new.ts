import { Request, Response } from 'express';

interface CreneauData {
  typeRdvId: string;
  date: string;
  heureDebut: string;
  heureFin: string;
  recurrence?: string;
  dateFin?: string;
}

// Créer des créneaux disponibles
export const creerCreneaux = async (req: Request, res: Response): Promise<void> => {
  try {
    const { creneaux }: { creneaux: CreneauData[] } = req.body;
    const operateurId = req.user?.userId;

    if (!creneaux || !Array.isArray(creneaux) || creneaux.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Les données des créneaux sont requises'
      });
      return;
    }

    // Ajouter l'ID de l'opérateur à chaque créneau
    const creneauxAvecOperateur = creneaux.map((creneau: CreneauData) => ({
      ...creneau,
      operateurId,
      dateCreation: new Date(),
      statut: 'disponible'
    }));

    // Pour le moment, on simule la sauvegarde
    // Plus tard, nous créerons un modèle Creneau dédié
    console.log(`Créneaux créés pour l'opérateur ${operateurId}:`, creneauxAvecOperateur);

    res.json({
      success: true,
      message: `${creneaux.length} créneaux créés avec succès`,
      data: creneauxAvecOperateur
    });

  } catch (error) {
    console.error('Erreur lors de la création des créneaux:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
};

// Obtenir les créneaux disponibles d'un opérateur
export const obtenirCreneauxDisponibles = async (req: Request, res: Response): Promise<void> => {
  try {
    const operateurId = req.user?.userId;
    const { date, typeRdvId } = req.query;

    // Pour le moment, retourner des créneaux simulés
    const creneauxSimules = [
      {
        id: '1',
        operateurId,
        typeRdvId: (typeRdvId as string) || '1',
        date: (date as string) || new Date().toISOString().split('T')[0],
        heureDebut: '09:00',
        heureFin: '09:30',
        statut: 'disponible'
      },
      {
        id: '2',
        operateurId,
        typeRdvId: (typeRdvId as string) || '1',
        date: (date as string) || new Date().toISOString().split('T')[0],
        heureDebut: '10:00',
        heureFin: '10:30',
        statut: 'disponible'
      },
      {
        id: '3',
        operateurId,
        typeRdvId: (typeRdvId as string) || '2',
        date: (date as string) || new Date().toISOString().split('T')[0],
        heureDebut: '14:00',
        heureFin: '14:45',
        statut: 'disponible'
      }
    ];

    res.json({
      success: true,
      data: creneauxSimules,
      total: creneauxSimules.length
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des créneaux:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
};

// Mettre à jour un créneau
export const mettreAJourCreneau = async (req: Request, res: Response): Promise<void> => {
  try {
    const { creneauId } = req.params;
    const operateurId = req.user?.userId;
    const updateData = req.body;

    // Simulation de la mise à jour
    console.log(`Mise à jour du créneau ${creneauId} pour l'opérateur ${operateurId}:`, updateData);

    res.json({
      success: true,
      message: 'Créneau mis à jour avec succès',
      data: {
        id: creneauId,
        operateurId,
        ...updateData,
        dateModification: new Date()
      }
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du créneau:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
};

// Supprimer un créneau
export const supprimerCreneau = async (req: Request, res: Response): Promise<void> => {
  try {
    const { creneauId } = req.params;
    const operateurId = req.user?.userId;

    // Simulation de la suppression
    console.log(`Suppression du créneau ${creneauId} pour l'opérateur ${operateurId}`);

    res.json({
      success: true,
      message: 'Créneau supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression du créneau:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
};
