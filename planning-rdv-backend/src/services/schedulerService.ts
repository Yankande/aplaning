import { scheduleJob } from 'node-schedule';
import { sendAppointmentReminders } from './reminderService';
import { sendDailyReports, sendWeeklyReports, sendMonthlyReports } from './reportService';
import { getSystemConfiguration } from '../utils/configUtils';

/**
 * Planifie les tâches récurrentes du système
 */
export function initializeScheduler() {
  console.log('Initialisation du planificateur de tâches...');
  
  try {
    // Planification des rappels de rendez-vous (tous les jours à 9h00)
    scheduleJob('0 9 * * *', async () => {
      console.log('Exécution de la tâche planifiée: Rappels de rendez-vous');
      const config = await getSystemConfiguration();
      
      if (config?.rappelsActifs) {
        const count = await sendAppointmentReminders();
        console.log(`Tâche de rappels terminée: ${count} emails envoyés`);
      } else {
        console.log('Les rappels de rendez-vous sont désactivés dans la configuration');
      }
    });
    
    // Planification des rapports journaliers (tous les jours à 19h00)
    scheduleJob('0 19 * * *', async () => {
      console.log('Exécution de la tâche planifiée: Rapports journaliers');
      const config = await getSystemConfiguration();
      
      if (config?.rapportsActifs) {
        const count = await sendDailyReports();
        console.log(`Tâche de rapports journaliers terminée: ${count} emails envoyés`);
      } else {
        console.log('Les rapports sont désactivés dans la configuration');
      }
    });
    
    // Planification des rapports hebdomadaires (tous les dimanches à 20h00)
    scheduleJob('0 20 * * 0', async () => {
      console.log('Exécution de la tâche planifiée: Rapports hebdomadaires');
      const config = await getSystemConfiguration();
      
      if (config?.rapportsActifs) {
        const count = await sendWeeklyReports();
        console.log(`Tâche de rapports hebdomadaires terminée: ${count} emails envoyés`);
      } else {
        console.log('Les rapports sont désactivés dans la configuration');
      }
    });
    
    // Planification des rapports mensuels (le 1er du mois à 6h00)
    scheduleJob('0 6 1 * *', async () => {
      console.log('Exécution de la tâche planifiée: Rapports mensuels');
      const config = await getSystemConfiguration();
      
      if (config?.rapportsActifs) {
        const count = await sendMonthlyReports();
        console.log(`Tâche de rapports mensuels terminée: ${count} emails envoyés`);
      } else {
        console.log('Les rapports sont désactivés dans la configuration');
      }
    });
    
    console.log('Planificateur de tâches initialisé avec succès');
  } catch (error) {
    console.error('Erreur lors de l\'initialisation du planificateur de tâches:', error);
  }
}
