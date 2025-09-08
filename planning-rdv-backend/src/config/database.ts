import mongoose from 'mongoose';
import { DataSeeder } from '../utils/dataSeeder';

// URI avec authentification basée sur le docker-compose
const MONGODB_URI = process.env.MONGO_URI || 'mongodb://admin:password123@178.16.130.185:27017/yangaexpress?authSource=admin';

export const connectDB = async (): Promise<void> => {
  try {
    console.log('🔄 Tentative de connexion à MongoDB...');
    
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 30000, // Increased from 5000 to 30000
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
      maxPoolSize: 10,
      retryWrites: true
    });
    
    console.log('✅ Connexion MongoDB réussie');
    console.log(`📍 Host: ${mongoose.connection.host}`);
    console.log(`🗄️ Base: ${mongoose.connection.name}`);
    
    // Peupler la base de données si elle est vide
    await DataSeeder.executerSiVide();
    
  } catch (error: any) {
    console.error('❌ Erreur de connexion MongoDB:', error.message);
    console.log('⚠️ Le serveur continue sans MongoDB (mode développement)');
    
    // En développement, on continue sans MongoDB
    if (process.env.NODE_ENV !== 'production') {
      console.log('🔧 Mode développement: serveur opérationnel sans base de données');
    } else {
      // En production, on arrête le serveur
      console.error('💥 Impossible de démarrer en production sans MongoDB');
      process.exit(1);
    }
  }
};

// Gestionnaire d'événements de connexion
mongoose.connection.on('connected', () => {
  console.log('📡 MongoDB connecté');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Erreur MongoDB:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('📴 MongoDB déconnecté');
});

// Gestionnaire de fermeture propre
process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    console.log('👋 Connexion MongoDB fermée proprement');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la fermeture MongoDB:', error);
    process.exit(1);
  }
});
