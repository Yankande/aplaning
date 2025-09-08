import mongoose from 'mongoose';

// Interface pour la configuration système
export interface SystemConfiguration {
  rappelsActifs: boolean;
  rapportsActifs: boolean;
  emailSender: string;
  smtpConfig: {
    host: string;
    port: number;
    secure: boolean;
    auth: {
      user: string;
      pass: string;
    }
  }
}

// Modèle pour la configuration (si pas déjà défini ailleurs)
const ConfigModel = mongoose.model('Config', new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: mongoose.Schema.Types.Mixed
}));

/**
 * Récupère la configuration du système
 */
export async function getSystemConfiguration(): Promise<SystemConfiguration | null> {
  try {
    const configDoc = await ConfigModel.findOne({ key: 'systemConfig' });
    
    if (!configDoc) {
      console.log('Aucune configuration système trouvée, utilisation des valeurs par défaut');
      return getDefaultConfiguration();
    }
    
    return configDoc.value as SystemConfiguration;
  } catch (error) {
    console.error('Erreur lors de la récupération de la configuration:', error);
    return getDefaultConfiguration();
  }
}

/**
 * Met à jour la configuration du système
 */
export async function updateSystemConfiguration(config: Partial<SystemConfiguration>): Promise<boolean> {
  try {
    const currentConfig = await getSystemConfiguration() || getDefaultConfiguration();
    const updatedConfig = { ...currentConfig, ...config };
    
    await ConfigModel.updateOne(
      { key: 'systemConfig' },
      { $set: { value: updatedConfig } },
      { upsert: true }
    );
    
    console.log('Configuration système mise à jour avec succès');
    return true;
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la configuration:', error);
    return false;
  }
}

/**
 * Renvoie la configuration par défaut
 */
function getDefaultConfiguration(): SystemConfiguration {
  return {
    rappelsActifs: true,
    rapportsActifs: true,
    emailSender: 'contact@planning-plus.com',
    smtpConfig: {
      host: 'smtp.example.com',
      port: 587,
      secure: false,
      auth: {
        user: 'user@example.com',
        pass: 'password'
      }
    }
  };
}
