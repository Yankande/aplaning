import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { TypeRendezVous } from '../models/TypeRendezVous';
import { RendezVous } from '../models/RendezVous';
import User from '../models/User';

// Données de test pour les types de rendez-vous
const typesRendezVousTest = [
  {
    nom: 'Consultation générale',
    description: 'Rendez-vous de consultation générale pour tout type de demande',
    duree: 30,
    couleur: '#0066CC',
    icone: 'user-check',
    prix: 0,
    ordre: 1,
    actif: true,
    formulaire: {
      champs: [
        {
          id: 'motif',
          type: 'textarea',
          label: 'Motif de la consultation',
          placeholder: 'Décrivez brièvement le motif de votre rendez-vous',
          requis: true
        },
        {
          id: 'pieceJointe',
          type: 'file',
          label: 'Pièce justificative (optionnel)',
          requis: false
        }
      ]
    }
  },
  {
    nom: 'Entretien technique',
    description: 'Rendez-vous technique pour support et assistance',
    duree: 45,
    couleur: '#22C55E',
    icone: 'settings',
    prix: 0,
    ordre: 2,
    actif: true,
    formulaire: {
      champs: [
        {
          id: 'typeProbleme',
          type: 'select',
          label: 'Type de problème',
          requis: true,
          options: ['Installation', 'Configuration', 'Dépannage', 'Formation', 'Autre']
        },
        {
          id: 'description',
          type: 'textarea',
          label: 'Description du problème',
          placeholder: 'Décrivez votre problème en détail',
          requis: true
        },
        {
          id: 'urgence',
          type: 'radio',
          label: 'Niveau d\'urgence',
          requis: true,
          options: ['Faible', 'Moyen', 'Élevé', 'Critique']
        }
      ]
    }
  },
  {
    nom: 'Formation individuelle',
    description: 'Session de formation personnalisée',
    duree: 60,
    couleur: '#F59E0B',
    icone: 'book-open',
    prix: 50,
    ordre: 3,
    actif: true,
    formulaire: {
      champs: [
        {
          id: 'sujet',
          type: 'select',
          label: 'Sujet de formation',
          requis: true,
          options: ['Bureautique', 'Internet', 'Logiciel spécialisé', 'Sécurité informatique', 'Autre']
        },
        {
          id: 'niveau',
          type: 'radio',
          label: 'Votre niveau actuel',
          requis: true,
          options: ['Débutant', 'Intermédiaire', 'Avancé']
        },
        {
          id: 'objectifs',
          type: 'textarea',
          label: 'Objectifs de la formation',
          placeholder: 'Que souhaitez-vous apprendre ?',
          requis: true
        }
      ]
    }
  },
  {
    nom: 'Rendez-vous express',
    description: 'Consultation rapide pour demandes simples',
    duree: 15,
    couleur: '#EF4444',
    icone: 'clock',
    prix: 0,
    ordre: 4,
    actif: true,
    formulaire: {
      champs: [
        {
          id: 'typedemande',
          type: 'select',
          label: 'Type de demande',
          requis: true,
          options: ['Information', 'Document', 'Signature', 'Réclamation', 'Autre']
        }
      ]
    }
  }
];

// Données de test pour les utilisateurs
const utilisateursTest = [
  {
    email: 'admin.test@example.com',
    motDePasse: 'password123',
    nom: 'Admin',
    prenom: 'Super',
    telephone: '0123456789',
    role: 'ADMIN',
    emailVerifie: true,
    actif: true
  },
  {
    email: 'operateur.test@example.com',
    motDePasse: 'password123',
    nom: 'Martin',
    prenom: 'Jean',
    telephone: '0123456790',
    role: 'OPERATEUR',
    emailVerifie: true,
    actif: true,
    abonnementActif: true,
    dateDebutAbonnement: new Date(),
    dateFinAbonnement: new Date(Date.now() + 30*24*60*60*1000),
    essaiExpire: false
  }
  // Les clients seront ajoutés après la création de l'opérateur pour associer le champ operateur
];

// Fonction pour créer des données de test
export class DataSeeder {
  
  static async nettoyer(): Promise<void> {
    console.log('🧹 Nettoyage des données existantes...');
    
    await Promise.all([
      RendezVous.deleteMany({}),
      TypeRendezVous.deleteMany({}),
      User.deleteMany({})
    ]);
    
    console.log('✅ Données nettoyées');
  }

  static async creerTypesRendezVous(): Promise<any[]> {
    console.log('📅 Création des types de rendez-vous...');
    
    const typesCreees = await TypeRendezVous.insertMany(typesRendezVousTest);
    console.log(`✅ ${typesCreees.length} types de rendez-vous créés`);
    
    return typesCreees;
  }

  static async creerUtilisateurs(): Promise<any[]> {
    console.log('👥 Création des utilisateurs...');
    
    // Créer d'abord admin et opérateur
    const utilisateursCreees = [];
    for (const userData of utilisateursTest) {
      try {
        // Hashage manuel du mot de passe pour garantir la compatibilité
        const salt = await bcrypt.genSalt(12);
        userData.motDePasse = await bcrypt.hash(userData.motDePasse, salt);
        const utilisateur = await User.create(userData);
        utilisateursCreees.push(utilisateur);
      } catch (error: any) {
        if (error.code === 11000) {
          console.log(`⚠️ Utilisateur ${userData.email} existe déjà, ignoré`);
        } else {
          throw error;
        }
      }
    }

    // Récupérer l'opérateur créé
    const operateur = utilisateursCreees.find(u => u.role === 'OPERATEUR');
    console.log('Operateur trouvé pour les clients:', operateur ? operateur._id : operateur);
    if (!operateur || !operateur._id) {
      console.error('❌ Impossible de créer les clients : opérateur non trouvé ou _id manquant');
      return utilisateursCreees;
    }
    // Si opérateur bien trouvé, créer les clients associés
    const clientsTest = [
      {
        email: 'client.test@example.com',
        motDePasse: 'password123',
        nom: 'Dupont',
        prenom: 'Marie',
        telephone: '0123456791',
        role: 'CLIENT',
        emailVerifie: true,
        actif: true,
        operateur: operateur._id
      },
      {
        email: 'client2.test@example.com',
        motDePasse: 'password123',
        nom: 'Durand',
        prenom: 'Pierre',
        telephone: '0123456792',
        role: 'CLIENT',
        emailVerifie: true,
        actif: true,
        operateur: operateur._id
      }
    ];
    for (const clientData of clientsTest) {
      try {
        // Hashage manuel du mot de passe pour les clients
        const salt = await bcrypt.genSalt(12);
        clientData.motDePasse = await bcrypt.hash(clientData.motDePasse, salt);
        const client = await User.create(clientData);
        utilisateursCreees.push(client);
      } catch (error: any) {
        if (error.code === 11000) {
          console.log(`⚠️ Utilisateur ${clientData.email} existe déjà, ignoré`);
        } else {
          throw error;
        }
      }
    }

    console.log(`✅ ${utilisateursCreees.length} utilisateurs créés/vérifiés`);
    return utilisateursCreees;
  }

  static async creerRendezVousTest(
    types: any[], 
    utilisateurs: any[]
  ): Promise<void> {
    console.log('📝 Création des rendez-vous de test...');
    
    const client1 = utilisateurs.find(u => u.email === 'client.test@example.com');
    const client2 = utilisateurs.find(u => u.email === 'client2.test@example.com');
    const operateur = utilisateurs.find(u => u.role === 'OPERATEUR');
    
    const maintenant = new Date();
    
    // Rendez-vous futurs
    const rdvTest = [
      {
        typeRendezVous: types[0]._id, // Consultation générale
        dateHeure: new Date(maintenant.getTime() + 24 * 60 * 60 * 1000), // Demain
        duree: 30,
        statut: 'CONFIRME',
        client: client1._id,
        notes: 'Premier rendez-vous de test',
        operateur: operateur._id,
        informationsClient: {
          nom: client1.nom,
          prenom: client1.prenom,
          email: client1.email,
          telephone: client1.telephone
        }
      },
      {
        typeRendezVous: types[1]._id, // Entretien technique
        dateHeure: new Date(maintenant.getTime() + 2 * 24 * 60 * 60 * 1000), // Après-demain
        duree: 45,
        statut: 'PLANIFIE',
        client: client2._id,
        notes: 'Problème de configuration',
        operateur: operateur._id,
        informationsClient: {
          nom: client2.nom,
          prenom: client2.prenom,
          email: client2.email,
          telephone: client2.telephone
        }
      },
      {
        typeRendezVous: types[2]._id, // Formation
        dateHeure: new Date(maintenant.getTime() + 7 * 24 * 60 * 60 * 1000), // Dans 1 semaine
        duree: 60,
        statut: 'CONFIRME',
        client: client1._id,
        notes: 'Formation bureautique',
        operateur: operateur._id,
        informationsClient: {
          nom: 'Formation',
          prenom: 'Client',
          email: 'formation@example.com',
          telephone: '0123456799'
        }
      }
    ];
    
    // Fixer les heures pour les créneaux (9h, 10h30, 14h)
    rdvTest[0].dateHeure.setHours(9, 0, 0, 0);
    rdvTest[1].dateHeure.setHours(10, 30, 0, 0);
    rdvTest[2].dateHeure.setHours(14, 0, 0, 0);
    
    const rdvCreees = await RendezVous.insertMany(rdvTest);
    console.log(`✅ ${rdvCreees.length} rendez-vous créés`);
  }

  static async executerTout(): Promise<void> {
    try {
      console.log('🚀 Début du peuplement de la base de données...');
      
      // Nettoyer d'abord
      await this.nettoyer();
      
      // Créer les données dans l'ordre
  const types = await this.creerTypesRendezVous();
  const utilisateurs = await this.creerUtilisateurs();
  // Associer automatiquement tous les utilisateurs aux opérateurs
  const { associerUtilisateursAuxOperateurs } = await import('./associerUtilisateursAuxOperateurs');
  await associerUtilisateursAuxOperateurs();
  await this.creerRendezVousTest(types, utilisateurs);
      
      console.log('🎉 Base de données peuplée avec succès !');
      console.log('\n📊 Résumé des données créées :');
      console.log(`- ${types.length} types de rendez-vous`);
      console.log(`- ${utilisateurs.length} utilisateurs`);
      console.log('- 3 rendez-vous de test');
      
      console.log('\n🔑 Comptes de test :');
      console.log('Admin : admin.test@example.com / password123');
      console.log('Opérateur : operateur.test@example.com / password123');
      console.log('Client 1 : client.test@example.com / password123');
      console.log('Client 2 : client2.test@example.com / password123');
      
    } catch (error) {
      console.error('❌ Erreur lors du peuplement:', error);
      throw error;
    }
  }

  static async executerSiVide(): Promise<void> {
    try {
      // Vérifier si des données existent déjà
      const [nbTypes, nbUsers, nbRdv] = await Promise.all([
        TypeRendezVous.countDocuments(),
        User.countDocuments(),
        RendezVous.countDocuments()
      ]);
      
      if (nbTypes === 0 && nbUsers === 0 && nbRdv === 0) {
        console.log('🔍 Base de données vide détectée, peuplement automatique...');
        await this.executerTout();
      } else {
        console.log('📊 Données existantes détectées :');
        console.log(`- ${nbTypes} types de rendez-vous`);
        console.log(`- ${nbUsers} utilisateurs`);
        console.log(`- ${nbRdv} rendez-vous`);
        console.log('⏭️ Peuplement ignoré');
      }
    } catch (error) {
      console.error('❌ Erreur lors de la vérification des données:', error);
    }
  }
}

// Script d'exécution direct
if (require.main === module) {
  const mongoose = require('mongoose');
  const dotenv = require('dotenv');
  
  dotenv.config();
  
  const executerSeeder = async () => {
    try {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://178.16.130.185:27017/yangaexpress');
      console.log('📡 Connexion MongoDB établie');
      
      await DataSeeder.executerTout();
      
      await mongoose.disconnect();
      console.log('👋 Déconnexion MongoDB');
      
    } catch (error) {
      console.error('💥 Erreur fatale:', error);
      process.exit(1);
    }
  };
  
  executerSeeder();
}
