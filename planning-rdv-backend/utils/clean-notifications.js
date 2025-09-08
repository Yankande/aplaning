// Script pour nettoyer les notifications de test et ajouter des notifications réelles
const mongoose = require('mongoose');
require('dotenv').config();

// URI de MongoDB provenant de l'environnement ou par défaut
const MONGODB_URI = process.env.MONGO_URI || 'mongodb://admin:password123@178.16.130.185:27017/yangaexpress?authSource=admin';

async function main() {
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
        
        // Charger le modèle de notification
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
        
        // 1. Supprimer toutes les notifications existantes
        console.log('🧹 Suppression des notifications existantes...');
        const deleteResult = await Notification.deleteMany({});
        console.log(`✅ ${deleteResult.deletedCount} notifications supprimées.`);
        
        // 2. Créer de nouvelles notifications réelles
        console.log('🌱 Création de nouvelles notifications...');
        
        // Notifications systèmes pour tous les utilisateurs
        const systemNotifications = [
            {
                title: 'Bienvenue sur APlanning',
                message: 'Merci d\'utiliser notre application de gestion de rendez-vous. N\'hésitez pas à nous faire part de vos retours.',
                type: 'info',
                relatedTo: 'system',
                userId: 'all',
                dateCreated: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 jours dans le passé
                read: false
            },
            {
                title: 'Mise à jour importante',
                message: 'Une mise à jour a été effectuée pour améliorer les performances de l\'application.',
                type: 'info',
                relatedTo: 'system',
                userId: 'all',
                dateCreated: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 jours dans le passé
                read: false
            },
            {
                title: 'Maintenance planifiée',
                message: 'Une maintenance est prévue ce dimanche de 2h à 4h du matin. Le service sera indisponible pendant cette période.',
                type: 'warning',
                relatedTo: 'system',
                userId: 'all',
                dateCreated: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 jours dans le passé
                read: false
            }
        ];
        
        await Notification.insertMany(systemNotifications);
        console.log(`✅ ${systemNotifications.length} notifications système créées.`);
        
        // Récupérer tous les utilisateurs pour leur créer des notifications personnalisées
        const UserSchema = new mongoose.Schema({
            nom: String,
            prenom: String,
            email: String,
            telephone: String,
            role: {
                type: String,
                enum: ['ADMIN', 'OPERATEUR', 'CLIENT']
            }
        });
        
        const User = mongoose.model('User', UserSchema);
        const clients = await User.find({ role: 'CLIENT' });
        
        console.log(`🔍 ${clients.length} clients trouvés dans la base de données.`);
        
        // Créer des notifications personnalisées pour chaque client
        let countPersonalNotifications = 0;
        
        for (const client of clients) {
            const clientNotifications = [
                {
                    title: 'Votre compte a été créé',
                    message: `Bonjour ${client.prenom}, votre compte a été créé avec succès.`,
                    type: 'success',
                    relatedTo: 'user',
                    userId: client._id.toString(),
                    dateCreated: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 jours dans le passé
                    read: true
                },
                {
                    title: 'Rappel de rendez-vous',
                    message: 'Vous avez un rendez-vous prochain, n\'oubliez pas de vous présenter à l\'heure.',
                    type: 'info',
                    relatedTo: 'appointment',
                    userId: client._id.toString(),
                    dateCreated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 jours dans le passé
                    read: Math.random() > 0.5 // Aléatoirement lu ou non lu
                },
                {
                    title: 'Documents requis pour votre dossier',
                    message: 'Certains documents sont manquants dans votre dossier. Veuillez les fournir avant votre prochain rendez-vous.',
                    type: 'warning',
                    relatedTo: 'document',
                    userId: client._id.toString(),
                    dateCreated: new Date(), // Aujourd'hui
                    read: false
                }
            ];
            
            await Notification.insertMany(clientNotifications);
            countPersonalNotifications += clientNotifications.length;
        }
        
        console.log(`✅ ${countPersonalNotifications} notifications personnalisées créées.`);
        console.log('🎉 Opération terminée avec succès !');
        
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

main();
