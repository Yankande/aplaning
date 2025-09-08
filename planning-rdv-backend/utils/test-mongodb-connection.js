// Script pour tester la connexion à MongoDB
const mongoose = require('mongoose');
require('dotenv').config();

// URI de MongoDB provenant de l'environnement ou par défaut
const MONGODB_URI = process.env.MONGO_URI || 'mongodb://admin:password123@178.16.130.185:27017/yangaexpress?authSource=admin';

async function testConnection() {
    try {
        console.log('🔄 Tentative de connexion à MongoDB...');
        console.log(`📡 URI utilisée: ${MONGODB_URI}`);
        
        await mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 30000, // 30 secondes
            socketTimeoutMS: 45000,
            connectTimeoutMS: 30000,
            maxPoolSize: 10,
            retryWrites: true
        });
        
        console.log('✅ Connexion MongoDB réussie');
        console.log(`📍 Host: ${mongoose.connection.host}`);
        console.log(`🗄️ Base: ${mongoose.connection.name}`);
        
        // Vérifier si la collection notifications existe
        const collections = await mongoose.connection.db.listCollections().toArray();
        const collectionNames = collections.map(c => c.name);
        
        console.log('📋 Collections disponibles:', collectionNames);
        
        if (collectionNames.includes('notifications')) {
            const notificationCount = await mongoose.connection.db.collection('notifications').countDocuments();
            console.log(`📊 Nombre de notifications dans la base: ${notificationCount}`);
            
            // Afficher quelques exemples de notifications
            if (notificationCount > 0) {
                const examples = await mongoose.connection.db.collection('notifications').find().limit(3).toArray();
                console.log('📝 Exemples de notifications:');
                examples.forEach((doc, i) => {
                    console.log(`\nNotification #${i+1}:`);
                    console.log(JSON.stringify(doc, null, 2));
                });
            }
        } else {
            console.log('⚠️ La collection notifications n\'existe pas dans la base de données.');
        }
        
    } catch (error) {
        console.error('❌ Erreur de connexion MongoDB:', error);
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

testConnection();
