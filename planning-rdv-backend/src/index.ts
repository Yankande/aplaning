import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Import des routes
import authRoutes from './routes/auth';
import rendezVousRoutes from './routes/rendezVous';
import typesRendezVousRoutes from './routes/typesRendezVous';
import formulairesRoutes from './routes/formulaires';
import creneauxRoutes from './routes/creneaux';
import creneauxCapaciteRoutes from './routes/creneauxCapacite';
import plagesCreneauxRoutes from './routes/plagesCreneaux';
import operateursRoutes from './routes/operateurs';
import notificationsRoutes from './routes/notifications';
import adminRoutes from './routes/admin';
import operateurTypesRdvRoutes from './routes/operateurTypesRdv';
import operateurClientsRoutes from './routes/operateurClients';
import operateurCreneauxRoutes from './routes/operateurCreneaux';
import operateurLiensPartageRoutes from './routes/operateurLiensPartage';
import publicLiensPartageRoutes from './routes/publicLiensPartage';
import clientRoutes from './routes/client';
import newsletterRoutes from './routes/newsletter';
import { connectDB } from './config/database';
import { setupSwagger } from './config/swagger';
import { setupAdminUsers, verifyAdminAccess } from './utils/setupAdminUsers';
import { initializeScheduler } from './services/schedulerService';

// Chargement des variables d'environnement
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Configuration CORS
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3030',
  'http://localhost:5173', // Vite dev server
  'https://aplanning.eu',
  'https://coming-soon.aplanning.eu'
];
const corsOptions = {
  origin: function (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
    // Autorise les requêtes sans origin (ex: Postman) ou si dans la liste
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
};

// Middleware de sécurité
app.use(helmet());
app.use(cors(corsOptions));

// Middleware de parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes de base
app.get('/', (req, res) => {
  res.json({
    message: '🗓️ API Planning RDV - Serveur opérationnel',
    version: '1.0.0',
    documentation: '/api-docs',
    endpoints: {
      auth: '/api/auth',
      admin: '/api/admin',
      rendezVous: '/api/rdv',
      typeRdv: '/api/types-rdv',
      operatorTypeRdv: '/api/operateur/types-rdv',
      operatorClients: '/api/operateur/clients',
      operatorCreneaux: '/api/operateur/creneaux',
      operatorSharedLinks: '/api/operateur/liens-partage',
      publicSharedLinks: '/api/public',
      formulaires: '/api/formulaires',
      operateurs: '/api/operateurs',
      notifications: '/api/notifications',
      newsletter: '/api/newsletter',
      creneaux: '/api/creneaux'
    },
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Configuration Swagger
setupSwagger(app);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: {
      status: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      host: mongoose.connection.host || 'N/A'
    }
  });
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/rdv', rendezVousRoutes);
app.use('/api/types-rdv', typesRendezVousRoutes);
app.use('/api/operateur/types-rdv', operateurTypesRdvRoutes);
app.use('/api/operateur/clients', operateurClientsRoutes);
app.use('/api/operateur/creneaux', operateurCreneauxRoutes);
app.use('/api/operateur/liens-partage', operateurLiensPartageRoutes);
app.use('/api/public', publicLiensPartageRoutes);
app.use('/api/formulaires', formulairesRoutes);
app.use('/api/operateurs', operateursRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/plages-creneaux', plagesCreneauxRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/creneaux-capacite', creneauxCapaciteRoutes);
app.use('/api', creneauxRoutes);

// Middleware de gestion d'erreurs
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('❌ Erreur serveur:', error);
  res.status(500).json({
    success: false,
    message: 'Erreur interne du serveur',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Une erreur est survenue'
  });
});

// Route 404 - utilisation d'un middleware au lieu de route wildcard
app.use((req, res, next) => {
  // Si on arrive ici, aucune route n'a matché
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} non trouvée`,
    availableEndpoints: [
      'GET /',
      'GET /health',
      'GET /api/auth',
      'GET /api/admin',
      'GET /api/rdv',
      'GET /api/types-rdv',
      'GET /api/operateur/types-rdv',
      'GET /api/operateur/clients',
      'GET /api/operateur/liens-partage',
      'GET /api/public/rdv-token/{token}',
      'GET /api/formulaires',
      'GET /api/operateurs',
      'GET /api/notifications',
      'GET /api/creneaux'
    ]
  });
});

// Démarrage du serveur
const startServer = async () => {
  // Connecter à MongoDB
  await connectDB();
  
  // Configurer les utilisateurs admin
  await verifyAdminAccess();
  
  // Initialiser le planificateur de tâches
  initializeScheduler();
  
  app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur le port ${PORT}`);
    console.log(`📡 API accessible sur: http://localhost:${PORT}`);
    console.log(`🌐 Frontend autorisé: ${corsOptions.origin}`);
    console.log(`🗄️ MongoDB: ${mongoose.connection.readyState === 1 ? 'Connecté' : 'Déconnecté'}`);
  });
};

startServer().catch(console.error);

export default app;
