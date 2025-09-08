// Script pour générer des exemples de notifications réelles
const mongoose = require('mongoose');
require('dotenv').config();

// URI de MongoDB provenant de l'environnement ou par défaut
const MONGODB_URI = process.env.MONGO_URI || 'mongodb://admin:password123@178.16.130.185:27017/yangaexpress?authSource=admin';

async function main() {
  try {
    console.log('🔄 Connexion à MongoDB...');
    console.log(`📡 URI utilisée: ${MONGODB_URI}`);
    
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

    // Définir le schéma des notifications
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

    // Créer des notifications système (pour tous les utilisateurs)
    const systemNotifications = [
      {
        title: "Bienvenue sur PLANNING+",
        message: "Bienvenue sur notre plateforme de gestion de rendez-vous. N'hésitez pas à nous contacter si vous avez des questions.",
        type: "info",
        dateCreated: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 jours dans le passé
        read: true,
        relatedTo: "system",
        userId: "all",
        link: null
      },
      {
        title: "Maintenance prévue",
        message: "Une maintenance est prévue le 15 septembre 2025 de 2h à 4h du matin. Le service sera indisponible pendant cette période.",
        type: "warning",
        dateCreated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 jours dans le passé
        read: false,
        relatedTo: "system",
        userId: "all",
        link: null
      },
      {
        title: "Nouvelle fonctionnalité disponible",
        message: "Vous pouvez maintenant recevoir des rappels SMS pour vos rendez-vous. Activez cette option dans vos paramètres de notification.",
        type: "success",
        dateCreated: new Date(), // Aujourd'hui
        read: false,
        relatedTo: "system",
        userId: "all",
        link: "/client/notifications"
      }
    ];

    console.log('🌱 Création des notifications système...');
    await Notification.insertMany(systemNotifications);
    console.log(`✅ ${systemNotifications.length} notifications système créées avec succès.`);

    // Récupérer les utilisateurs pour leur créer des notifications personnalisées
    const UserSchema = new mongoose.Schema({
      nom: String,
      prenom: String,
      email: String,
      role: String,
      _id: String
    });
    
    const User = mongoose.model('User', UserSchema);
    
    // Récupérer tous les clients
    const clients = await User.find({ role: 'CLIENT' });
    console.log(`🔍 ${clients.length} clients trouvés dans la base de données.`);

    // Si aucun client n'est trouvé, on utilise un ID factice pour la démonstration
    if (clients.length === 0) {
      console.log('⚠️ Aucun client trouvé, utilisation d\'un ID factice pour la démonstration.');
      
      // Création de notifications exemple avec un ID factice
      const demoClientId = "demo_client_id";
      const demoNotifications = [
        {
          title: "Confirmation de rendez-vous",
          message: "Votre rendez-vous du 10 septembre 2025 à 14h30 a été confirmé.",
          type: "success",
          dateCreated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 jour dans le passé
          read: true,
          relatedTo: "appointment",
          userId: demoClientId,
          link: "/client/mes-rendez-vous"
        },
        {
          title: "Documents manquants",
          message: "Certains documents sont manquants dans votre dossier. Veuillez les fournir avant votre prochain rendez-vous.",
          type: "warning",
          dateCreated: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 heures dans le passé
          read: false,
          relatedTo: "document",
          userId: demoClientId,
          link: null
        },
        {
          title: "Rappel de rendez-vous",
          message: "Rappel : Vous avez un rendez-vous demain à 10h00.",
          type: "info",
          dateCreated: new Date(), // Maintenant
          read: false,
          relatedTo: "appointment",
          userId: demoClientId,
          link: "/client/mes-rendez-vous"
        }
      ];
      
      await Notification.insertMany(demoNotifications);
      console.log(`✅ ${demoNotifications.length} notifications de démonstration créées avec succès.`);
    } else {
      // Pour chaque client, créer quelques notifications personnalisées
      let totalClientNotifications = 0;
      
      for (const client of clients) {
        console.log(`👤 Création de notifications pour le client ${client.prenom} ${client.nom} (${client._id})`);
        
        const clientNotifications = [
          {
            title: "Confirmation de rendez-vous",
            message: `Bonjour ${client.prenom}, votre rendez-vous a été confirmé.`,
            type: "success",
            dateCreated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 jours dans le passé
            read: true,
            relatedTo: "appointment",
            userId: client._id.toString(),
            link: "/client/mes-rendez-vous"
          },
          {
            title: "Rappel de rendez-vous",
            message: "Rappel : Vous avez un rendez-vous demain.",
            type: "info",
            dateCreated: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 heures dans le passé
            read: Math.random() > 0.5, // Aléatoirement lu ou non lu
            relatedTo: "appointment",
            userId: client._id.toString(),
            link: "/client/mes-rendez-vous"
          },
          {
            title: "Mise à jour du profil",
            message: "Veuillez vérifier et mettre à jour vos informations de contact.",
            type: "warning",
            dateCreated: new Date(), // Maintenant
            read: false,
            relatedTo: "profile",
            userId: client._id.toString(),
            link: "/client/profil"
          }
        ];
        
        await Notification.insertMany(clientNotifications);
        totalClientNotifications += clientNotifications.length;
      }
      
      console.log(`✅ ${totalClientNotifications} notifications client créées avec succès.`);
    }

    // Vérifier le nombre total de notifications créées
    const totalNotifications = await Notification.countDocuments();
    console.log(`📊 ${totalNotifications} notifications au total dans la base de données.`);
    
    console.log('🎉 Génération des exemples de notifications terminée avec succès !');
    
  } catch (error) {
    console.error('❌ Erreur lors de la génération des notifications:', error);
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

main();
