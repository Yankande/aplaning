import { Request, Response } from 'express';
import SharedLink from '../models/SharedLink';
import User from '../models/User';
import TypeRendezVous from '../models/TypeRendezVous';
import RendezVous from '../models/RendezVous';
import { sendAppointmentConfirmation } from '../services/emailService';
import bcrypt from 'bcryptjs';

// Récupérer tous les liens partagés de l'opérateur
export const getLiensPartage = async (req: Request, res: Response): Promise<Response | void> => {
  try {
    // Vérifier que l'utilisateur est bien défini
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
    }
    
    const operateurId = req.user.id;
    
    const liens = await SharedLink.find({ operateur: operateurId })
      .sort({ dateCreation: -1 });
    
    return res.status(200).json({
      success: true,
      data: liens
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des liens partagés:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des liens partagés',
      error: (error as Error).message
    });
  }
};

// Créer un nouveau lien partagé
export const creerLienPartage = async (req: Request, res: Response): Promise<Response | void> => {
  try {
    const { nom, description, dureeJours } = req.body;
    
    // Vérifier que l'utilisateur est bien défini
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
    }
    
    const operateurId = req.user.id;
    
    // Validation des données
    if (!nom) {
      return res.status(400).json({
        success: false,
        message: 'Le nom du lien est obligatoire'
      });
    }
    
    // Générer un token unique
    const token = SharedLink.genererToken();
    
    // Calculer la date d'expiration si spécifiée
    let dateExpiration = undefined;
    if (dureeJours && dureeJours > 0) {
      dateExpiration = new Date();
      dateExpiration.setDate(dateExpiration.getDate() + dureeJours);
    }
    
    // Créer le lien
    const nouveauLien = await SharedLink.create({
      operateur: operateurId,
      nom,
      description,
      token,
      dateExpiration,
      actif: true,
      utilisations: 0
    });
    
    return res.status(201).json({
      success: true,
      data: nouveauLien,
      message: 'Lien partagé créé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la création du lien partagé:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du lien partagé',
      error: (error as Error).message
    });
  }
};

// Basculer l'état actif/inactif d'un lien
export const toggleStatutLien = async (req: Request, res: Response): Promise<Response | void> => {
  try {
    const { id } = req.params;
    
    // Vérifier que l'utilisateur est bien défini
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
    }
    
    const operateurId = req.user.id;
    
    // Trouver le lien et vérifier qu'il appartient à l'opérateur
    const lien = await SharedLink.findOne({ 
      _id: id, 
      operateur: operateurId 
    });
    
    if (!lien) {
      return res.status(404).json({
        success: false,
        message: 'Lien partagé non trouvé'
      });
    }
    
    // Inverser le statut
    lien.actif = !lien.actif;
    await lien.save();
    
    return res.status(200).json({
      success: true,
      data: lien,
      message: `Lien partagé ${lien.actif ? 'activé' : 'désactivé'} avec succès`
    });
  } catch (error) {
    console.error('Erreur lors de la modification du statut du lien:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la modification du statut du lien',
      error: (error as Error).message
    });
  }
};

// Supprimer un lien partagé
export const supprimerLienPartage = async (req: Request, res: Response): Promise<Response | void> => {
  try {
    const { id } = req.params;
    
    // Vérifier que l'utilisateur est bien défini
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
    }
    
    const operateurId = req.user.id;
    
    // Vérifier que le lien existe et appartient à l'opérateur
    const lien = await SharedLink.findOne({ 
      _id: id, 
      operateur: operateurId 
    });
    
    if (!lien) {
      return res.status(404).json({
        success: false,
        message: 'Lien partagé non trouvé'
      });
    }
    
    // Supprimer le lien
    await SharedLink.deleteOne({ _id: id });
    
    return res.status(200).json({
      success: true,
      message: 'Lien partagé supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression du lien partagé:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du lien partagé',
      error: (error as Error).message
    });
  }
};

// Vérifier un token de lien partagé
export const verifierTokenLien = async (req: Request, res: Response): Promise<Response | void> => {
  try {
    const { token } = req.params;
    
    // Vérifier que le token existe et est actif
    const lien = await SharedLink.findOne({ 
      token, 
      actif: true 
    }).populate('operateur', 'nom prenom _id email telephone');
    
    if (!lien) {
      return res.status(404).json({
        success: false,
        message: 'Lien partagé invalide ou expiré'
      });
    }
    
    // Vérifier si le lien est expiré
    if (lien.estExpire()) {
      return res.status(400).json({
        success: false,
        message: 'Ce lien a expiré'
      });
    }
    
    // Récupérer les types de RDV actifs de l'opérateur
    const operateurId = lien.operateur;
    
    const typesRdv = await TypeRendezVous.find({
      operateur: operateurId,
      actif: true
    }).sort({ ordre: 1 });
    
    // Retourner les informations sur l'opérateur et les types de RDV
    return res.status(200).json({
      success: true,
      data: {
        lienId: lien._id,
        token: lien.token,
        operateur: lien.operateur,
        typesRdv: typesRdv
      },
      message: 'Token valide'
    });
  } catch (error) {
    console.error('Erreur lors de la vérification du token:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification du token',
      error: (error as Error).message
    });
  }
};

// Récupérer les types de RDV d'un opérateur pour le lien public
export const getTypesRdvOperateurPublic = async (req: Request, res: Response): Promise<Response | void> => {
  try {
    const { operateurId } = req.params;
    
    // Vérifier que l'opérateur existe
    const operateur = await User.findById(operateurId);
    
    if (!operateur || operateur.role !== 'OPERATEUR') {
      return res.status(404).json({
        success: false,
        message: 'Opérateur non trouvé'
      });
    }
    
    // Récupérer les types de RDV actifs de l'opérateur
    const typesRdv = await TypeRendezVous.find({
      operateur: operateurId,
      actif: true
    }).sort({ ordre: 1 });
    
    return res.status(200).json({
      success: true,
      data: typesRdv
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des types de RDV:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des types de RDV',
      error: (error as Error).message
    });
  }
};

// Créer un rendez-vous via un lien partagé
export const creerRendezVousViaLien = async (req: Request, res: Response): Promise<Response | void> => {
  try {
    // Log the received data
    console.log("Données reçues pour la création du RDV:", JSON.stringify(req.body, null, 2));
    
    // Extraire les données, en gérant à la fois typeRdvId et typeRendezVous pour compatibilité
    const { token, typeRendezVous, typeRdvId, dateHeure, duree, operateur, informationsClient } = req.body;
    const typeRdvFinal = typeRendezVous || typeRdvId; // Utiliser l'un ou l'autre
    
    // Validation des données
    if (!token || !typeRdvFinal || !dateHeure || !duree || !informationsClient) {
      console.log("Validation échouée:", { 
        hasToken: !!token, 
        hasTypeRdv: !!typeRdvFinal,
        hasDateHeure: !!dateHeure,
        hasDuree: !!duree,
        hasInfosClient: !!informationsClient
      });
      
      return res.status(400).json({
        success: false,
        message: 'Données incomplètes pour la création du rendez-vous'
      });
    }
    
    // Vérifier que le lien existe et est actif
    const lien = await SharedLink.findOne({ 
      token, 
      actif: true 
    });
    
    if (!lien) {
      return res.status(404).json({
        success: false,
        message: 'Lien partagé invalide ou expiré'
      });
    }
    
    // Vérifier si le lien est expiré
    if (lien.estExpire()) {
      return res.status(400).json({
        success: false,
        message: 'Ce lien a expiré'
      });
    }
    
    // Vérifier que le type de RDV existe et appartient à l'opérateur
    const typeRdv = await TypeRendezVous.findOne({
      _id: typeRdvFinal,
      operateur: lien.operateur
    });
    
    if (!typeRdv) {
      return res.status(404).json({
        success: false,
        message: 'Type de rendez-vous non trouvé'
      });
    }
    
    // Valider les informations du client
    if (!informationsClient.nom || !informationsClient.prenom || !informationsClient.email) {
      return res.status(400).json({
        success: false,
        message: 'Informations client incomplètes'
      });
    }

    // Générer un mot de passe temporaire
    const motDePasse = "client123";
    const motDePasseHash = await bcrypt.hash(motDePasse, 12);
    
    // Vérifier si un compte existe déjà avec cet email
    let client = await User.findOne({ email: informationsClient.email.toLowerCase() });
    
    // Si le client n'existe pas, créer un nouveau compte
    if (!client) {
      client = await User.create({
        email: informationsClient.email.toLowerCase(),
        nom: informationsClient.nom,
        prenom: informationsClient.prenom,
        telephone: informationsClient.telephone || '',
        adresse: informationsClient.adresse || '',
        dateNaissance: informationsClient.dateNaissance || null,
        motDePasse: motDePasseHash,
        role: 'CLIENT',
        operateur: lien.operateur,
        actif: true,
        emailVerifie: false
      });
    }
    
    // Générer un code de confirmation
    const codeConfirmation = Math.random().toString(36).substring(2, 10).toUpperCase();
    
    // Créer le rendez-vous avec les noms de champs corrects selon le modèle
    const nouveauRdv = await RendezVous.create({
      typeRendezVous: typeRdvFinal,  // Utiliser notre variable compatible
      dateHeure: new Date(dateHeure),
      duree,
      statut: 'CONFIRME',
      client: client._id,
      operateur: lien.operateur, // Ajout du champ 'operateur' obligatoire
      informationsClient,
      dateCreation: new Date(),
      dateModification: new Date(),
      codeConfirmation
    });
    
    // Incrémenter le compteur d'utilisations du lien
    await lien.incrementerUtilisations();
    
    // Envoyer un email de confirmation
    try {
      await sendAppointmentConfirmation({
        to: informationsClient.email,
        rdvId: nouveauRdv._id.toString(),
        clientNom: `${informationsClient.prenom} ${informationsClient.nom}`,
        typeRdv: typeRdv.nom,
        dateHeure: new Date(dateHeure),
        duree,
        codeConfirmation,
        nouveauCompte: !client,
        motDePasse: motDePasse
      });
    } catch (emailError) {
      console.error('Erreur lors de l\'envoi de l\'email de confirmation:', emailError);
      // Continuer malgré l'erreur d'email
    }
    
    return res.status(201).json({
      success: true,
      data: {
        rendezVous: nouveauRdv,
        client: {
          id: client._id,
          email: client.email,
          nom: client.nom,
          prenom: client.prenom,
          nouveauCompte: !client
        }
      },
      message: 'Rendez-vous créé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la création du rendez-vous:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du rendez-vous',
      error: (error as Error).message
    });
  }
};
