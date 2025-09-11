// services/emailService.ts
import nodemailer from 'nodemailer';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// Configuration du transporteur d'emails
let transporter: nodemailer.Transporter;

// Initialisation du transporteur
const initializeTransporter = () => {
  // Si déjà initialisé, ne pas recréer
  if (transporter) return transporter;

  // Récupération des configurations depuis les variables d'environnement
  const host = process.env.SMTP_HOST || 'smtp.example.com';
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true';
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';
  const fromEmail = process.env.FROM_EMAIL || 'no-reply@aplanning.eu';

  // Création du transporteur
  try {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass
      },
      tls: {
        // Ne pas échouer sur les certificats invalides
        rejectUnauthorized: process.env.NODE_ENV === 'production'
      }
    });

    console.log('Service d\'email initialisé avec succès');
    return transporter;
  } catch (error) {
    console.error('Erreur lors de l\'initialisation du service d\'email:', error);
    throw error;
  }
};

/**
 * Envoie un email de confirmation de rendez-vous
 * @param to Adresse email du destinataire
 * @param name Nom du destinataire
 * @param dateHeure Date et heure du rendez-vous
 * @param duree Durée du rendez-vous en minutes
 * @param codeConfirmation Code de confirmation du rendez-vous
 */
export const sendConfirmationEmail = async (
  to: string,
  name: string,
  dateHeure: Date,
  duree: number,
  codeConfirmation: string
): Promise<void> => {
  try {
    // S'assurer que le transporteur est initialisé
    const mailer = transporter || initializeTransporter();
    
    // Formater la date et l'heure
    const dateFormatee = format(dateHeure, 'PPPP', { locale: fr });
    const heureFormatee = format(dateHeure, 'HH:mm', { locale: fr });
    
    // Construire le sujet et le corps de l'email
    const subject = `Confirmation de votre rendez-vous - ${codeConfirmation}`;
    const text = `
Bonjour ${name},

Votre rendez-vous a été confirmé avec succès.

Date: ${dateFormatee}
Heure: ${heureFormatee}
Durée: ${duree} minutes
Code de confirmation: ${codeConfirmation}

Conservez précieusement ce code, il vous sera demandé si vous souhaitez modifier ou annuler votre rendez-vous.

Pour annuler votre rendez-vous, rendez-vous sur notre site et utilisez le code de confirmation.

Cordialement,
L'équipe APLanning
`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #4a6cf7; color: white; padding: 10px 20px; text-align: center; }
    .content { padding: 20px; background-color: #f9f9f9; }
    .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #999; }
    .code { font-size: 24px; font-weight: bold; color: #4a6cf7; text-align: center; margin: 20px 0; }
    .btn { display: inline-block; padding: 10px 20px; background-color: #4a6cf7; color: white; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Confirmation de Rendez-vous</h1>
    </div>
    <div class="content">
      <p>Bonjour ${name},</p>
      <p>Votre rendez-vous a été confirmé avec succès.</p>
      
      <ul>
        <li><strong>Date:</strong> ${dateFormatee}</li>
        <li><strong>Heure:</strong> ${heureFormatee}</li>
        <li><strong>Durée:</strong> ${duree} minutes</li>
      </ul>
      
      <p>Votre code de confirmation:</p>
      <div class="code">${codeConfirmation}</div>
      
      <p>Conservez précieusement ce code, il vous sera demandé si vous souhaitez modifier ou annuler votre rendez-vous.</p>
    </div>
    <div class="footer">
      <p>Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
      <p>© APLanning - Tous droits réservés</p>
    </div>
  </div>
</body>
</html>
`;

    // Envoyer l'email
    const info = await mailer.sendMail({
      from: process.env.FROM_EMAIL || 'no-reply@aplanning.eu',
      to,
      subject,
      text,
      html
    });

    console.log('Email de confirmation envoyé:', info.messageId);
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'email de confirmation:', error);
    throw error;
  }
};

/**
 * Envoie un email de rappel de rendez-vous
 * @param to Adresse email du destinataire
 * @param name Nom du destinataire
 * @param dateHeure Date et heure du rendez-vous
 * @param duree Durée du rendez-vous en minutes
 * @param codeConfirmation Code de confirmation du rendez-vous
 */
export const sendReminderEmail = async (
  to: string,
  name: string,
  dateHeure: Date,
  duree: number,
  codeConfirmation: string
): Promise<void> => {
  try {
    // S'assurer que le transporteur est initialisé
    const mailer = transporter || initializeTransporter();
    
    // Formater la date et l'heure
    const dateFormatee = format(dateHeure, 'PPPP', { locale: fr });
    const heureFormatee = format(dateHeure, 'HH:mm', { locale: fr });
    
    // Construire le sujet et le corps de l'email
    const subject = `Rappel de votre rendez-vous demain`;
    const text = `
Bonjour ${name},

Nous vous rappelons que vous avez un rendez-vous demain.

Date: ${dateFormatee}
Heure: ${heureFormatee}
Durée: ${duree} minutes
Code de confirmation: ${codeConfirmation}

Si vous ne pouvez pas honorer ce rendez-vous, merci de l'annuler dès que possible.

Cordialement,
L'équipe APLanning
`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #f7a74a; color: white; padding: 10px 20px; text-align: center; }
    .content { padding: 20px; background-color: #f9f9f9; }
    .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #999; }
    .code { font-size: 24px; font-weight: bold; color: #f7a74a; text-align: center; margin: 20px 0; }
    .btn { display: inline-block; padding: 10px 20px; background-color: #f7a74a; color: white; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Rappel de Rendez-vous</h1>
    </div>
    <div class="content">
      <p>Bonjour ${name},</p>
      <p>Nous vous rappelons que vous avez un rendez-vous demain.</p>
      
      <ul>
        <li><strong>Date:</strong> ${dateFormatee}</li>
        <li><strong>Heure:</strong> ${heureFormatee}</li>
        <li><strong>Durée:</strong> ${duree} minutes</li>
      </ul>
      
      <p>Votre code de confirmation:</p>
      <div class="code">${codeConfirmation}</div>
      
      <p>Si vous ne pouvez pas honorer ce rendez-vous, merci de l'annuler dès que possible.</p>
    </div>
    <div class="footer">
      <p>Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
      <p>© APLanning - Tous droits réservés</p>
    </div>
  </div>
</body>
</html>
`;

    // Envoyer l'email
    const info = await mailer.sendMail({
      from: process.env.FROM_EMAIL || 'no-reply@aplanning.eu',
      to,
      subject,
      text,
      html
    });

    console.log('Email de rappel envoyé:', info.messageId);
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'email de rappel:', error);
    throw error;
  }
};

// Exporter une fonction pour tester la connexion
export const testEmailConnection = async (): Promise<boolean> => {
  try {
    const mailer = transporter || initializeTransporter();
    await mailer.verify();
    console.log('Connexion au serveur SMTP établie avec succès');
    return true;
  } catch (error) {
    console.error('Erreur lors de la connexion au serveur SMTP:', error);
    return false;
  }
};

/**
 * Envoie un email de confirmation de rendez-vous avec informations de compte
 * @param options Options pour l'email de confirmation
 */
export const sendAppointmentConfirmation = async (options: {
  to: string;
  rdvId: string;
  clientNom: string;
  typeRdv: string;
  dateHeure: Date;
  duree: number;
  codeConfirmation: string;
  nouveauCompte?: boolean;
  motDePasse?: string;
}): Promise<void> => {
  try {
    // S'assurer que le transporteur est initialisé
    const mailer = transporter || initializeTransporter();
    
    // Formater la date et l'heure
    const dateFormatee = format(options.dateHeure, 'PPPP', { locale: fr });
    const heureFormatee = format(options.dateHeure, 'HH:mm', { locale: fr });
    
    // Construire le sujet
    const subject = `Confirmation de votre rendez-vous - ${options.codeConfirmation}`;
    
    // Section pour les informations de compte si c'est un nouveau compte
    const accountInfoText = options.nouveauCompte ? `
Un compte a été créé pour vous avec les informations suivantes:
Email: ${options.to}
Mot de passe temporaire: ${options.motDePasse}

Lors de votre première connexion, nous vous recommandons de changer votre mot de passe.
` : '';

    const accountInfoHtml = options.nouveauCompte ? `
      <div style="margin: 20px 0; padding: 15px; border: 1px solid #4a6cf7; background-color: #f0f4ff; border-radius: 5px;">
        <h3 style="color: #4a6cf7; margin-top: 0;">Informations de votre compte</h3>
        <p>Un compte a été créé pour vous avec les informations suivantes:</p>
        <ul>
          <li><strong>Email:</strong> ${options.to}</li>
          <li><strong>Mot de passe temporaire:</strong> ${options.motDePasse}</li>
        </ul>
        <p>Lors de votre première connexion, nous vous recommandons de changer votre mot de passe.</p>
      </div>
    ` : '';
    
    // Corps de l'email en texte brut
    const text = `
Bonjour ${options.clientNom},

Votre rendez-vous a été confirmé avec succès.

Type de rendez-vous: ${options.typeRdv}
Date: ${dateFormatee}
Heure: ${heureFormatee}
Durée: ${options.duree} minutes
Code de confirmation: ${options.codeConfirmation}
${accountInfoText}
Conservez précieusement ce code, il vous sera demandé si vous souhaitez modifier ou annuler votre rendez-vous.

Pour annuler votre rendez-vous, rendez-vous sur notre site et utilisez le code de confirmation.

Cordialement,
L'équipe APLanning
`;

    // Corps de l'email en HTML
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #4a6cf7; color: white; padding: 10px 20px; text-align: center; }
    .content { padding: 20px; background-color: #f9f9f9; }
    .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #999; }
    .code { font-size: 24px; font-weight: bold; color: #4a6cf7; text-align: center; margin: 20px 0; }
    .btn { display: inline-block; padding: 10px 20px; background-color: #4a6cf7; color: white; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Confirmation de Rendez-vous</h1>
    </div>
    <div class="content">
      <p>Bonjour ${options.clientNom},</p>
      <p>Votre rendez-vous a été confirmé avec succès.</p>
      
      <ul>
        <li><strong>Type de rendez-vous:</strong> ${options.typeRdv}</li>
        <li><strong>Date:</strong> ${dateFormatee}</li>
        <li><strong>Heure:</strong> ${heureFormatee}</li>
        <li><strong>Durée:</strong> ${options.duree} minutes</li>
      </ul>
      
      <p>Votre code de confirmation:</p>
      <div class="code">${options.codeConfirmation}</div>
      
      ${accountInfoHtml}
      
      <p>Conservez précieusement ce code, il vous sera demandé si vous souhaitez modifier ou annuler votre rendez-vous.</p>
    </div>
    <div class="footer">
      <p>Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
      <p>© APLanning - Tous droits réservés</p>
    </div>
  </div>
</body>
</html>
`;

    // Envoyer l'email
    const info = await mailer.sendMail({
      from: process.env.FROM_EMAIL || 'no-reply@aplanning.eu',
      to: options.to,
      subject,
      text,
      html: htmlContent
    });

    console.log('Email de confirmation avec informations de compte envoyé:', info.messageId);
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'email de confirmation avec informations de compte:', error);
    throw error;
  }
};
