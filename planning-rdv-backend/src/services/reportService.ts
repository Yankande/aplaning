import mongoose from 'mongoose';
import { sendEmail } from './notificationService';
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';

// Importer les modèles
const RendezVous = mongoose.model('RendezVous');
const User = mongoose.model('User');

// Types de rapport
type ReportType = 'daily' | 'weekly' | 'monthly';

// Fonction pour générer un rapport HTML
async function generateReportHtml(operateurId: string, type: ReportType): Promise<string> {
  let startDate: Date, endDate: Date;
  const now = new Date();
  
  // Définir la période du rapport
  if (type === 'daily') {
    startDate = startOfDay(now);
    endDate = endOfDay(now);
  } else if (type === 'weekly') {
    startDate = startOfWeek(now, { weekStartsOn: 1 }); // Semaine commence le lundi
    endDate = endOfWeek(now, { weekStartsOn: 1 });
  } else {
    startDate = startOfMonth(now);
    endDate = endOfMonth(now);
  }
  
  // Récupérer les rendez-vous pour la période
  const rendezVous = await RendezVous.find({
    operateur: operateurId,
    date: { $gte: startDate, $lte: endDate }
  })
  .populate('client', 'nom prenom email telephone')
  .populate('typeRendezVous', 'nom duree')
  .sort({ date: 1 });
  
  // Calculer les statistiques
  const totalRdv = rendezVous.length;
  const rdvConfirmes = rendezVous.filter(rdv => rdv.statut === 'CONFIRME').length;
  const rdvAnnules = rendezVous.filter(rdv => rdv.statut === 'ANNULE').length;
  const rdvEnAttente = rendezVous.filter(rdv => rdv.statut === 'EN_ATTENTE').length;
  const rdvTermines = rendezVous.filter(rdv => rdv.statut === 'TERMINE').length;
  
  // Formatage de la période
  let periodText;
  if (type === 'daily') {
    periodText = format(now, 'EEEE d MMMM yyyy', { locale: fr });
  } else if (type === 'weekly') {
    periodText = `Semaine du ${format(startDate, 'd MMMM', { locale: fr })} au ${format(endDate, 'd MMMM yyyy', { locale: fr })}`;
  } else {
    periodText = format(now, 'MMMM yyyy', { locale: fr });
  }
  
  // Générer le contenu HTML
  let html = `
    <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
      <div style="background-color: #2563eb; color: white; padding: 20px; text-align: center;">
        <h1 style="margin: 0;">Rapport ${type === 'daily' ? 'Journalier' : type === 'weekly' ? 'Hebdomadaire' : 'Mensuel'}</h1>
        <p style="margin-top: 5px; font-size: 18px;">${periodText}</p>
      </div>
      
      <div style="padding: 20px;">
        <h2>Synthèse des rendez-vous</h2>
        
        <div style="display: flex; justify-content: space-between; margin-bottom: 30px; flex-wrap: wrap;">
          <div style="background-color: #f0f9ff; border-radius: 8px; padding: 15px; margin: 10px 0; min-width: 150px; text-align: center; border-bottom: 3px solid #2563eb;">
            <h3 style="margin-top: 0; color: #0369a1;">Total</h3>
            <p style="font-size: 24px; font-weight: bold; margin: 5px 0;">${totalRdv}</p>
          </div>
          
          <div style="background-color: #ecfdf5; border-radius: 8px; padding: 15px; margin: 10px 0; min-width: 150px; text-align: center; border-bottom: 3px solid #059669;">
            <h3 style="margin-top: 0; color: #059669;">Confirmés</h3>
            <p style="font-size: 24px; font-weight: bold; margin: 5px 0;">${rdvConfirmes}</p>
          </div>
          
          <div style="background-color: #fef9c3; border-radius: 8px; padding: 15px; margin: 10px 0; min-width: 150px; text-align: center; border-bottom: 3px solid #ca8a04;">
            <h3 style="margin-top: 0; color: #ca8a04;">En attente</h3>
            <p style="font-size: 24px; font-weight: bold; margin: 5px 0;">${rdvEnAttente}</p>
          </div>
          
          <div style="background-color: #fee2e2; border-radius: 8px; padding: 15px; margin: 10px 0; min-width: 150px; text-align: center; border-bottom: 3px solid #dc2626;">
            <h3 style="margin-top: 0; color: #dc2626;">Annulés</h3>
            <p style="font-size: 24px; font-weight: bold; margin: 5px 0;">${rdvAnnules}</p>
          </div>
        </div>
  `;
  
  // Ajouter la liste des rendez-vous
  if (totalRdv > 0) {
    html += `
      <h2>Liste des rendez-vous</h2>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background-color: #f1f5f9;">
            <th style="padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0;">Date</th>
            <th style="padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0;">Heure</th>
            <th style="padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0;">Client</th>
            <th style="padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0;">Service</th>
            <th style="padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0;">Statut</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    rendezVous.forEach(rdv => {
      const date = format(new Date(rdv.date), 'dd/MM/yyyy', { locale: fr });
      const time = format(new Date(rdv.date), 'HH:mm', { locale: fr });
      const client = rdv.client ? `${rdv.client.prenom} ${rdv.client.nom}` : 'N/A';
      const service = rdv.typeRendezVous?.nom || 'N/A';
      
      let statusColor;
      switch(rdv.statut) {
        case 'CONFIRME': statusColor = '#059669'; break;
        case 'EN_ATTENTE': statusColor = '#ca8a04'; break;
        case 'ANNULE': statusColor = '#dc2626'; break;
        case 'TERMINE': statusColor = '#2563eb'; break;
        default: statusColor = '#6b7280';
      }
      
      html += `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px;">${date}</td>
          <td style="padding: 10px;">${time}</td>
          <td style="padding: 10px;">${client}</td>
          <td style="padding: 10px;">${service}</td>
          <td style="padding: 10px; color: ${statusColor}; font-weight: bold;">${rdv.statut}</td>
        </tr>
      `;
    });
    
    html += `
        </tbody>
      </table>
    `;
  } else {
    html += `
      <div style="background-color: #f1f5f9; padding: 20px; border-radius: 8px; text-align: center;">
        <p>Aucun rendez-vous pour cette période.</p>
      </div>
    `;
  }
  
  html += `
      </div>
      <div style="background-color: #f1f5f9; padding: 15px; text-align: center; margin-top: 30px;">
        <p style="margin: 0; color: #64748b;">Ce rapport a été généré automatiquement par PLANNING+</p>
        <p style="margin-top: 5px; color: #64748b;">© ${new Date().getFullYear()} PLANNING+ - Tous droits réservés</p>
      </div>
    </div>
  `;
  
  return html;
}

// Fonction pour envoyer les rapports journaliers
export async function sendDailyReports(): Promise<number> {
  return await sendReports('daily');
}

// Fonction pour envoyer les rapports hebdomadaires
export async function sendWeeklyReports(): Promise<number> {
  return await sendReports('weekly');
}

// Fonction pour envoyer les rapports mensuels
export async function sendMonthlyReports(): Promise<number> {
  return await sendReports('monthly');
}

// Fonction générique pour envoyer les rapports
async function sendReports(type: ReportType): Promise<number> {
  try {
    console.log(`Envoi des rapports ${type}...`);
    
    // Trouver tous les opérateurs actifs
    const operateurs = await User.find({
      role: 'OPERATEUR',
      actif: true,
      // Vous pourriez ajouter une condition pour vérifier si l'opérateur a activé les rapports
      // reportsEnabled: true
    });
    
    console.log(`${operateurs.length} opérateurs trouvés pour les rapports ${type}`);
    
    let successCount = 0;
    
    for (const operateur of operateurs) {
      try {
        // Générer le contenu du rapport
        const reportHtml = await generateReportHtml(operateur._id, type);
        
        // Définir le sujet en fonction du type de rapport
        let subject;
        if (type === 'daily') {
          subject = `Rapport journalier du ${format(new Date(), 'dd/MM/yyyy', { locale: fr })}`;
        } else if (type === 'weekly') {
          subject = `Rapport hebdomadaire - Semaine ${format(new Date(), 'w', { locale: fr })}`;
        } else {
          subject = `Rapport mensuel - ${format(new Date(), 'MMMM yyyy', { locale: fr })}`;
        }
        
        // Envoyer le rapport par email
        const emailSent = await sendEmail(
          operateur.email,
          subject,
          'test-email', // Utiliser un template existant et le remplacer par notre contenu
          {
            userName: `${operateur.prenom} ${operateur.nom}`,
            reportContent: reportHtml
          }
        );
        
        if (emailSent) {
          successCount++;
          console.log(`Rapport ${type} envoyé avec succès à ${operateur.email}`);
        }
      } catch (error) {
        console.error(`Erreur lors de l'envoi du rapport ${type} à l'opérateur ${operateur._id}:`, error);
      }
    }
    
    console.log(`Rapports ${type} envoyés avec succès: ${successCount}/${operateurs.length}`);
    return successCount;
  } catch (error) {
    console.error(`Erreur dans le service de rapports ${type}:`, error);
    return 0;
  }
}
