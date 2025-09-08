import { sendEmail } from './notificationService';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// Importer les modèles
import RendezVous, { IRendezVous } from '../models/RendezVous';
import User from '../models/User';
import { TypeRendezVous } from '../models/TypeRendezVous';
import { NotificationSettings } from '../models/NotificationSettings';

// Fonction pour vérifier les rendez-vous à venir et envoyer des rappels
export async function sendAppointmentReminders(): Promise<number> {
  try {
    console.log('Vérification des rappels de rendez-vous à envoyer...');
    
    // Date actuelle
    const now = new Date();
    // Rechercher les rendez-vous qui n'ont pas encore eu de rappel envoyé
    // et qui ont lieu dans les prochaines 24 heures
    const tomorrow = new Date(now);
    tomorrow.setHours(now.getHours() + 24);
    
    const rendezVous = await RendezVous.find({
      dateHeure: { $gte: now, $lte: tomorrow },
      statut: 'CONFIRME',
      rappelEnvoye: { $ne: true }
    }).populate([
      { path: 'client', select: 'nom prenom email telephone' },
      { path: 'typeRendezVous', select: 'nom duree' },
      { path: 'operateur', select: 'nom prenom email adresse' }
    ]);
    
    console.log(`Trouvé ${rendezVous.length} rendez-vous nécessitant un rappel`);
    
    let successCount = 0;
    
    for (const rdv of rendezVous) {
      try {
        const client = rdv.client as any; // Utilisé comme any pour éviter les problèmes de typage
        if (!client || !client.email) {
          console.log(`Client manquant ou sans email pour le RDV #${rdv._id}`);
          continue;
        }
        
        // Obtenir les données pour le template
        const date = format(new Date(rdv.dateHeure), 'EEEE d MMMM yyyy', { locale: fr });
        const time = format(new Date(rdv.dateHeure), 'HH:mm', { locale: fr });
        const serviceName = (rdv.typeRendezVous as any)?.nom || 'Service';
        const clientName = `${client.prenom} ${client.nom}`;
        const operateur = rdv.operateur as any;
        const operatorName = operateur ? `${operateur.prenom} ${operateur.nom}` : 'Notre équipe';
        const location = operateur?.adresse || 'Notre établissement';
        const duration = (rdv.typeRendezVous as any)?.duree || 30;
        
        // Envoyer le rappel par email
        const emailSent = await sendEmail(
          client.email,
          'Rappel de votre rendez-vous',
          'appointment-reminder',
          {
            clientName,
            serviceName,
            date,
            time,
            operatorName,
            location,
            duration
          }
        );
        
        if (emailSent) {
          // Marquer le rappel comme envoyé
          await RendezVous.findByIdAndUpdate(rdv._id, { rappelEnvoye: true });
          successCount++;
          console.log(`Rappel envoyé avec succès pour le RDV #${rdv._id} à ${client.email}`);
        }
      } catch (error) {
        console.error(`Erreur lors de l'envoi du rappel pour le RDV #${rdv._id}:`, error);
      }
    }
    
    console.log(`Rappels envoyés avec succès: ${successCount}/${rendezVous.length}`);
    return successCount;
  } catch (error) {
    console.error('Erreur dans le service de rappels:', error);
    return 0;
  }
}
