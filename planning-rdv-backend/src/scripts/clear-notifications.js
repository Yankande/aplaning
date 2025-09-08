// Script pour supprimer toutes les notifications existantes dans la base de données
const mongoose = require('mongoose');
require('dotenv').config();

// URI de MongoDB provenant de l'environnement ou par défaut
const MONGODB_URI = process.env.MONGO_URI || 'mongodb://admin:password123@178.16.130.185:27017/yangaexpress?authSource=admin';

console.log('🔄 Tentative de connexion à MongoDB...');
console.log(`📡 URI utilisée: ${MONGODB_URI}`);

// Connexion à la base de données
mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 30000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 30000,
  maxPoolSize: 10,
  retryWrites: true
})
  .then(() => {
    console.log('✅ Connexion MongoDB réussie');
    console.log(`📍 Host: ${mongoose.connection.host}`);
    console.log(`🗄️ Base: ${mongoose.connection.name}`);
  })
  .catch(err => {
    console.error('❌ Erreur de connexion à MongoDB:', err);
    process.exit(1);
  });

// Importer le modèle de notification (la structure du schéma doit correspondre à celle définie dans models/Notification.ts)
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
    enum: ['info', 'warning', 'success', 'error'],
    default: 'info'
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
    enum: ['appointment', 'system', 'user', 'document', 'profile', null],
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

// Fonction pour supprimer toutes les notifications
async function clearAllNotifications() {
  try {
    console.log('🧹 Suppression de toutes les notifications...');
    
    // D'abord, compter le nombre total de notifications
    const count = await Notification.countDocuments({});
    console.log(`📊 Nombre total de notifications avant suppression: ${count}`);
    
    if (count === 0) {
      console.log('✅ La base de données est déjà vide.');
      return;
    }
    
    // Supprimer toutes les notifications
    const result = await Notification.deleteMany({});
    console.log(`✅ ${result.deletedCount} notifications ont été supprimées avec succès.`);
    
    // Vérifier qu'il n'y a plus de notifications
    const remainingCount = await Notification.countDocuments({});
    if (remainingCount === 0) {
      console.log('🎉 Toutes les notifications ont été supprimées avec succès.');
    } else {
      console.error(`⚠️ Il reste encore ${remainingCount} notifications dans la base de données.`);
    }
  } catch (error) {
    console.error('❌ Erreur lors de la suppression des notifications:', error);
  } finally {
    try {
      await mongoose.connection.close();
      console.log('👋 Connexion à MongoDB fermée proprement.');
    } catch (err) {
      console.error('❌ Erreur lors de la fermeture de la connexion MongoDB:', err);
    }
    process.exit(0);
  }
}

// Exécuter la fonction
clearAllNotifications();
