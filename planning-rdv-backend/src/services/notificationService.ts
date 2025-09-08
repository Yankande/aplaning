import nodemailer from 'nodemailer';
import SMTPTransport from 'nodemailer/lib/smtp-transport';

// Configuration email pour Hostinger
const emailTransporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.hostinger.com",
  port: parseInt(process.env.EMAIL_PORT || '465'),
  secure: true,
  auth: {
    user: process.env.EMAIL_USER || "no-reply@aplanning.eu",
    pass: process.env.EMAIL_PASS || "Yan0990609946.1"
  },
  tls: {
    rejectUnauthorized: false
  }
} as SMTPTransport.Options);

// Simulation SMS (remplace Twilio pour éviter les dépendances)
interface SMSConfig {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
}

// Templates d'emails
const emailTemplates = {
  'newsletter-welcome': {
    subject: 'Bienvenue à la newsletter PLANNING+',
    html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #2563eb;">PLANNING+</h1>
            </div>
            
            <p style="font-size: 16px; line-height: 1.5; color: #374151;">
                Merci de vous être inscrit à notre newsletter !
            </p>
            
            <p style="font-size: 16px; line-height: 1.5; color: #374151;">
                Vous recevrez bientôt nos actualités et les dernières mises à jour concernant PLANNING+.
            </p>
            
            <div style="margin: 30px 0; padding: 20px; background-color: #f3f4f6; border-radius: 8px;">
                <h3 style="color: #1f2937; margin-bottom: 15px;">Ce qui vous attend :</h3>
                <ul style="color: #4b5563; line-height: 1.6;">
                    <li>Les nouveautés de PLANNING+</li>
                    <li>Des conseils pour optimiser votre gestion de rendez-vous</li>
                    <li>Des offres exclusives</li>
                    <li>Et bien plus encore !</li>
                </ul>
            </div>
            
            <p style="font-size: 14px; color: #6b7280; margin-top: 30px;">
                Si vous souhaitez vous désabonner, cliquez sur ce lien : 
                <a href="{{unsubscribeLink}}" style="color: #2563eb;">Me désabonner</a>
            </p>
            
            <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #9ca3af;">
                <p style="font-size: 12px;">
                    © 2025 PLANNING+. Tous droits réservés.
                </p>
            </div>
        </div>
    `
  },
  'appointment-confirmation': {
    subject: 'Confirmation de votre rendez-vous',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 30px;">
        <div style="text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 20px;">
          <h1 style="color: #2563eb; margin: 0; font-size: 24px;">PLANNING+</h1>
          <p style="color: #6b7280; margin-top: 5px;">Gestion de vos rendez-vous</p>
        </div>
        
        <h2 style="color: #2563eb; margin-top: 0;">Confirmation de rendez-vous</h2>
        <p style="color: #374151; font-size: 16px;">Bonjour {{clientName}},</p>
        <p style="color: #374151; font-size: 16px;">Votre rendez-vous a été confirmé avec les détails suivants :</p>
        
        <div style="background: #f0f7ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 5px solid #2563eb;">
          <p style="margin: 8px 0;"><strong style="color: #1e40af;">Service :</strong> <span style="color: #374151;">{{serviceName}}</span></p>
          <p style="margin: 8px 0;"><strong style="color: #1e40af;">Date :</strong> <span style="color: #374151;">{{date}}</span></p>
          <p style="margin: 8px 0;"><strong style="color: #1e40af;">Heure :</strong> <span style="color: #374151;">{{time}}</span></p>
          <p style="margin: 8px 0;"><strong style="color: #1e40af;">Durée :</strong> <span style="color: #374151;">{{duration}} minutes</span></p>
          <p style="margin: 8px 0;"><strong style="color: #1e40af;">Avec :</strong> <span style="color: #374151;">{{operatorName}}</span></p>
          <p style="margin: 8px 0;"><strong style="color: #1e40af;">Lieu :</strong> <span style="color: #374151;">{{location}}</span></p>
        </div>
        
        <div style="background-color: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; color: #4b5563; font-size: 14px;">
            <strong>Rappel :</strong> Si vous avez besoin d'annuler ou de modifier ce rendez-vous, 
            veuillez nous contacter dès que possible ou vous connecter à votre espace personnel.
          </p>
        </div>
        
        <p style="color: #374151; font-size: 16px;">Nous vous remercions de votre confiance.</p>
        <p style="color: #374151; font-size: 16px;">À bientôt,</p>
        <p style="color: #374151; font-size: 16px;">L'équipe PLANNING+</p>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          <a href="http://localhost:3000/client/mes-rdv" style="display: inline-block; background-color: #2563eb; color: white; text-decoration: none; padding: 10px 20px; border-radius: 5px; font-weight: bold;">
            Accéder à mes rendez-vous
          </a>
          <p style="color: #6b7280; font-size: 12px; margin-top: 15px;">
            Ce message a été envoyé automatiquement, merci de ne pas y répondre.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; color: #9ca3af; font-size: 12px;">
          <p>© 2024 PLANNING+ - Tous droits réservés</p>
        </div>
      </div>
    `
  },
  'appointment-cancellation': {
    subject: 'Annulation de votre rendez-vous',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Annulation de rendez-vous</h2>
        <p>Bonjour {{clientName}},</p>
        <p>Nous vous informons que votre rendez-vous a été annulé :</p>
        <div style="background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
          <p><strong>Service :</strong> {{serviceName}}</p>
          <p><strong>Date :</strong> {{date}}</p>
          <p><strong>Heure :</strong> {{time}}</p>
          <p><strong>Avec :</strong> {{operatorName}}</p>
          <p><strong>Raison :</strong> {{reason}}</p>
        </div>
        <p>Nous nous excusons pour la gêne occasionnée.</p>
        <p>N'hésitez pas à reprendre rendez-vous à votre convenance.</p>
        <p>L'équipe RDV Manager</p>
      </div>
    `
  },
  'appointment-reminder': {
    subject: 'Rappel de votre rendez-vous',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #059669;">Rappel de rendez-vous</h2>
        <p>Bonjour {{clientName}},</p>
        <p>Nous vous rappelons votre rendez-vous prévu :</p>
        <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #059669;">
          <p><strong>Service :</strong> {{serviceName}}</p>
          <p><strong>Date :</strong> {{date}}</p>
          <p><strong>Heure :</strong> {{time}}</p>
          <p><strong>Avec :</strong> {{operatorName}}</p>
          <p><strong>Lieu :</strong> {{location}}</p>
        </div>
        <p>Nous vous attendons avec plaisir.</p>
        <p>L'équipe RDV Manager</p>
      </div>
    `
  },
  'test-email': {
    subject: 'Test de notification email',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Test de notification</h2>
        <p>Bonjour {{userName}},</p>
        <p>Ceci est un email de test pour vérifier le bon fonctionnement du système de notifications.</p>
        <p>Si vous recevez ce message, le service email fonctionne correctement.</p>
        <p>L'équipe RDV Manager</p>
      </div>
    `
  }
};

// Fonction pour remplacer les variables dans les templates
function replaceTemplateVariables(template: string, data: Record<string, any>): string {
  let result = template;
  for (const [key, value] of Object.entries(data)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, String(value));
  }
  return result;
}

// Envoyer un email
export async function sendEmail(
  to: string, 
  subject: string, 
  templateName: string, 
  data: Record<string, any> = {}
): Promise<boolean> {
  try {
    const template = emailTemplates[templateName as keyof typeof emailTemplates];
    if (!template) {
      console.error(`Template email introuvable: ${templateName}`);
      return false;
    }

    const html = replaceTemplateVariables(template.html, data);
    const finalSubject = replaceTemplateVariables(subject || template.subject, data);

    const mailOptions = {
      from: process.env.EMAIL_USER || 'no-reply@aplanning.eu', // Ensure correct sender
      to,
      subject: finalSubject,
      html
    };

    console.log(`Tentative d'envoi d'email à ${to} avec la configuration:`, {
      host: process.env.EMAIL_HOST || "smtp.hostinger.com",
      port: parseInt(process.env.EMAIL_PORT || '465'),
      secure: true,
      user: process.env.EMAIL_USER || "no-reply@aplanning.eu"
    });

    // Ensure we properly await and handle the promise
    const info = await emailTransporter.sendMail(mailOptions);
    console.log(`Email envoyé avec succès à ${to}. MessageId: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`Erreur envoi email à ${to}:`, error);
    return false;
  }
}

// Envoyer un SMS
export async function sendSMS(to: string, message: string): Promise<boolean> {
  try {
    // Simulation SMS pour éviter les dépendances externes
    console.log('SMS simulé envoyé:', { to, message, timestamp: new Date().toISOString() });
    
    // Dans un vrai projet, vous utiliseriez Twilio ou un autre service:
    // const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    // await twilioClient.messages.create({
    //   body: message,
    //   from: process.env.TWILIO_PHONE_NUMBER,
    //   to
    // });

    return true;
  } catch (error) {
    console.error('Erreur envoi SMS:', error);
    return false;
  }
}

// Tester la configuration email
export async function testEmailConfiguration(): Promise<boolean> {
  try {
    await emailTransporter.verify();
    console.log('Configuration email valide');
    return true;
  } catch (error) {
    console.error('Configuration email invalide:', error);
    return false;
  }
}

// Tester la configuration SMS
export async function testSMSConfiguration(): Promise<boolean> {
  try {
    console.log('Test SMS simulé - Configuration valide');
    
    // Dans un vrai projet avec Twilio:
    // if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    //   console.log('Configuration SMS simulée (variables d\'environnement manquantes)');
    //   return true;
    // }
    // await twilioClient.api.accounts.list({ limit: 1 });
    
    return true;
  } catch (error) {
    console.error('Configuration SMS invalide:', error);
    return false;
  }
}
