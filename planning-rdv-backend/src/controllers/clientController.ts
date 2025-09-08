import { Request, Response } from 'express';
import User from '../models/User';

class ClientController {
  // Récupérer tous les clients (accessible aux opérateurs et admins)
  public obtenirTous = async (req: Request, res: Response): Promise<void> => {
    try {
      const clients = await User.find(
        { role: 'CLIENT' },
        { motDePasse: 0 } // Exclure le mot de passe
      ).sort({ createdAt: -1 });

      res.json({
        success: true,
        message: 'Clients récupérés avec succès',
        data: clients
      });
    } catch (error: any) {
      console.error('Erreur récupération clients:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };

  // Créer un nouveau client
  public creer = async (req: Request, res: Response): Promise<void> => {
    try {
      const { nom, prenom, email, telephone, motDePasse = 'client123', adresse, dateNaissance } = req.body;
      // Récupérer l'ID opérateur depuis le token ou le body
      const operateurId = req.user?.userId || req.body.operateurId;

      // Validation des champs obligatoires
      if (!nom || !prenom || !email) {
        res.status(400).json({
          success: false,
          message: 'Nom, prénom et email sont obligatoires'
        });
        return;
      }

      // Vérifier si l'email existe déjà
      const utilisateurExistant = await User.findOne({ email });
      if (utilisateurExistant) {
        res.status(409).json({
          success: false,
          message: 'Un utilisateur avec cet email existe déjà'
        });
        return;
      }

      // Créer le nouveau client
      const nouveauClient = new User({
        nom,
        prenom,
        email,
        telephone,
        adresse,
        dateNaissance,
        motDePasse, // Dans un vrai système, on hasherait le mot de passe
        role: 'CLIENT',
        operateur: operateurId,
        actif: true,
        emailVerifie: false
      });

      await nouveauClient.save();

      // Envoi de l'email de bienvenue au client
      try {
        const { sendMail } = await import('../utils/emailService');
        await sendMail({
          to: email,
          subject: 'Bienvenue sur APlanning',
          html: `
            <div style="font-family: Arial, sans-serif; color: #222;">
              <h2>Bienvenue sur APlanning !</h2>
              <p>Bonjour ${prenom} ${nom},</p>
              <p>Votre compte client a été créé par votre opérateur.</p>
              <p>Voici vos identifiants de connexion :</p>
              <ul>
                <li><strong>Email :</strong> ${email}</li>
                <li><strong>Mot de passe :</strong> ${motDePasse}</li>
              </ul>
              <p>
                <strong>Important :</strong> Pour la sécurité de votre compte, nous vous recommandons de changer votre mot de passe dès votre première connexion.
              </p>
              <p>Vous pouvez maintenant accéder à la plateforme et gérer vos rendez-vous.</p>
              <br/>
              <p style="color: #555; font-size: 0.95em;">Cordialement,<br/>Support technique Aplanning</p>
            </div>
          `
        });
      } catch (err) {
        console.error('Erreur envoi email de bienvenue client:', err);
      }

      // Retourner le client sans le mot de passe
      const clientSansMotDePasse = await User.findById(nouveauClient._id, { motDePasse: 0 });

      res.status(201).json({
        success: true,
        message: 'Client créé avec succès',
        data: clientSansMotDePasse
      });
    } catch (error: any) {
      console.error('Erreur création client:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };

  // Récupérer un client par ID
  public obtenirParId = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      const client = await User.findOne(
        { _id: id, role: 'CLIENT' },
        { motDePasse: 0 }
      );

      if (!client) {
        res.status(404).json({
          success: false,
          message: 'Client non trouvé'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Client récupéré avec succès',
        data: client
      });
    } catch (error: any) {
      console.error('Erreur récupération client:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };

  // Mettre à jour un client
  public mettreAJour = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { nom, prenom, email, telephone, actif, adresse, dateNaissance } = req.body;

      // Vérifier si le client existe
      const client = await User.findOne({ _id: id, role: 'CLIENT' });
      if (!client) {
        res.status(404).json({
          success: false,
          message: 'Client non trouvé'
        });
        return;
      }

      // Vérifier si l'email n'est pas déjà utilisé par un autre utilisateur
      if (email && email !== client.email) {
        const emailExistant = await User.findOne({ email, _id: { $ne: id } });
        if (emailExistant) {
          res.status(409).json({
            success: false,
            message: 'Un utilisateur avec cet email existe déjà'
          });
          return;
        }
      }

      // Mettre à jour le client
      const clientMisAJour = await User.findByIdAndUpdate(
        id,
        {
          nom,
          prenom,
          email,
          telephone,
          actif,
          adresse,
          dateNaissance,
          updatedAt: new Date()
        },
        { 
          new: true,
          select: '-motDePasse' // Exclure le mot de passe
        }
      );

      res.json({
        success: true,
        message: 'Client mis à jour avec succès',
        data: clientMisAJour
      });
    } catch (error: any) {
      console.error('Erreur mise à jour client:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };

  // Supprimer un client
  public supprimer = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      const client = await User.findOneAndDelete({ _id: id, role: 'CLIENT' });

      if (!client) {
        res.status(404).json({
          success: false,
          message: 'Client non trouvé'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Client supprimé avec succès'
      });
    } catch (error: any) {
      console.error('Erreur suppression client:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };

  // Rechercher des clients
  public rechercher = async (req: Request, res: Response): Promise<void> => {
    try {
      const { q } = req.query; // terme de recherche

      if (!q || typeof q !== 'string') {
        res.status(400).json({
          success: false,
          message: 'Terme de recherche requis'
        });
        return;
      }

      const clients = await User.find(
        {
          role: 'CLIENT',
          $or: [
            { nom: { $regex: q, $options: 'i' } },
            { prenom: { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } }
          ]
        },
        { motDePasse: 0 }
      ).limit(20);

      res.json({
        success: true,
        message: 'Recherche effectuée avec succès',
        data: clients
      });
    } catch (error: any) {
      console.error('Erreur recherche clients:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: error.message
      });
    }
  };
}

export default new ClientController();
