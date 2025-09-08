// Script pour ajouter des notifications en temps réel pour un utilisateur spécifique
const mongoose = require('mongoose');
require('dotenv').config();

// URI de MongoDB provenant de l'environnement ou par défaut
const MONGODB_URI = process.env.MONGO_URI || 'mongodb://admin:password123@178.16.130.185:27017/yangaexpress?authSource=admin';

// Définir les types de notification disponibles
const NOTIFICATION_TYPES = {
  INFO: 'info',
  WARNING: 'warning',
  SUCCESS: 'success',
  ERROR: 'error'
};

// Définir les catégories de notification
const NOTIFICATION_CATEGORIES = {
  APPOINTMENT: 'appointment',
  SYSTEM: 'system',
  USER: 'user',
  DOCUMENT: 'document',
  PROFILE: 'profile'
};

async function main() {
  // Récupérer les arguments de la ligne de commande
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log(`
    ❌ Utilisation incorrecte. Syntaxe:
    
    node add-real-notifications.js <userId> <title> [message] [type] [category]
    
    Arguments:
      - userId:   'all' pour tous les utilisateurs, ou l'ID spécifique d'un utilisateur
      - title:    Titre de la notification (obligatoire)
      - message:  Message de la notification (par défaut: correspondant au titre)
      - type:     Type de notification (info, warning, success, error) (par défaut: info)
      - category: Catégorie (appointment, system, user, document, profile) (par défaut: system)
    
    Exemple:
      node add-real-notifications.js all "Maintenance planifiée" "Le système sera en maintenance demain" warning system
    `);
    process.exit(1);
  }
  
  const userId = args[0];
  const title = args[1];
  const message = args[2] || `Notification: ${title}`;
  const type = args[3] || NOTIFICATION_TYPES.INFO;
  const category = args[4] || NOTIFICATION_CATEGORIES.SYSTEM;
  
  // Valider le type de notification
  if (!Object.values(NOTIFICATION_TYPES).includes(type)) {
    console.error(`❌ Type de notification invalide: ${type}`);
    console.log(`Types valides: ${Object.values(NOTIFICATION_TYPES).join(', ')}`);
    process.exit(1);
  }
  
  // Valider la catégorie de notification
  if (!Object.values(NOTIFICATION_CATEGORIES).includes(category)) {
    console.error(`❌ Catégorie de notification invalide: ${category}`);
    console.log(`Catégories valides: ${Object.values(NOTIFICATION_CATEGORIES).join(', ')}`);
    process.exit(1);
  }

  try {
    console.log('🔄 Connexion à MongoDB...');
    
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
      maxPoolSize: 10,
      retryWrites: true
    });
    
    console.log('✅ Connexion MongoDB réussie');
    console.log(`📍 Host: ${mongoose.connection.host}`);
    console.log(`🗄️ Base: ${mongoose.connection.name}`);
    
    // Vérifier l'utilisateur si ce n'est pas 'all'
    if (userId !== 'all') {
      const User = mongoose.model('User', new mongoose.Schema({}));
      const userExists = await User.exists({ _id: userId });
      
      if (!userExists) {
        console.error(`❌ Utilisateur avec ID ${userId} non trouvé dans la base de données.`);
        process.exit(1);
      }
      
      console.log(`✅ Utilisateur ${userId} trouvé dans la base de données.`);
    }
    
    // Créer le schéma de notification
    const NotificationSchema = new mongoose.Schema({
      title: {
        type: String,
        required: true,
        trim: true
      },
      message: {
        type: String,
        required: true,
        trim: true
      },
      type: {
        type: String,
        enum: Object.values(NOTIFICATION_TYPES),
        default: NOTIFICATION_TYPES.INFO
      },
      dateCreated: {
        type: Date,
        default: Date.now
      },
      read: {
        type: Boolean,
        default: false
      },
      relatedTo: {
        type: String,
        enum: Object.values(NOTIFICATION_CATEGORIES).concat([null]),
        default: null
      },
      userId: {
        type: String,
        required: true
      },
      link: {
        type: String,
        default: null
      }
    });
    
    const Notification = mongoose.model('Notification', NotificationSchema);
    
    // Créer la notification
    const notification = new Notification({
      title,
      message,
      type,
      relatedTo: category,
      userId,
      dateCreated: new Date(),
      read: false,
      link: null
    });
    
    // Enregistrer la notification
    await notification.save();
    
    console.log(`✅ Notification créée avec succès:`);
    console.log(`📌 ID: ${notification._id}`);
    console.log(`👤 Utilisateur: ${userId}`);
    console.log(`🏷️ Titre: ${title}`);
    console.log(`💬 Message: ${message}`);
    console.log(`🎨 Type: ${type}`);
    console.log(`📁 Catégorie: ${category}`);
    console.log(`⏰ Date: ${notification.dateCreated}`);
    
    // Afficher les notifications actuelles pour l'utilisateur
    const query = userId === 'all' 
      ? { userId: 'all' }
      : { $or: [{ userId }, { userId: 'all' }] };
    
    const notificationCount = await Notification.countDocuments(query);
    console.log(`📊 L'utilisateur a maintenant ${notificationCount} notifications au total.`);
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'exécution du script:', error);
  } finally {
    // Fermer la connexion MongoDB
    try {
      await mongoose.disconnect();
      console.log('👋 Connexion MongoDB fermée.');
    } catch (err) {
      console.error('❌ Erreur lors de la fermeture de la connexion MongoDB:', err);
    }
    process.exit(0);
  }
}

// Exécuter le script si appelé directement
if (require.main === module) {
  main();
}
