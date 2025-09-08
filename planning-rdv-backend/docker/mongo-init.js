// Script d'initialisation MongoDB
db = db.getSiblingDB('planning_rdv');

// Créer les collections principales
db.createCollection('users');
db.createCollection('typerendezvouss');
db.createCollection('rendezvous');
db.createCollection('creneaureserves');
db.createCollection('formulairedynamiques');

// Créer des index pour améliorer les performances
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "role": 1 });

db.typerendezvouss.createIndex({ "nom": 1 });
db.typerendezvouss.createIndex({ "actif": 1 });

db.rendezvous.createIndex({ "dateHeure": 1 });
db.rendezvous.createIndex({ "statut": 1 });
db.rendezvous.createIndex({ "clientId": 1 });
db.rendezvous.createIndex({ "operateurId": 1 });

// Insérer un utilisateur admin par défaut
db.users.insertOne({
    email: "admin@planning-rdv.com",
    password: "$2b$10$rOqH7UqYKlKM8KXuJ4KF3.YrVLyxdOKbZlK8YHf5XqKg0M7u2N8V6", // password: admin123
    nom: "Administrateur",
    prenom: "Système",
    role: "ADMIN",
    actif: true,
    createdAt: new Date(),
    updatedAt: new Date()
});

// // Insérer quelques types de RDV par défaut
// db.typerendezvouss.insertMany([
//     {
//         nom: "Consultation Générale",
//         description: "Consultation médicale générale",
//         duree: 30,
//         couleur: "#3B82F6",
//         prix: 50,
//         actif: true,
//         ordre: 1,
//         createdAt: new Date(),
//         updatedAt: new Date()
//     },
//     {
//         nom: "Urgence",
//         description: "Consultation d'urgence",
//         duree: 45,
//         couleur: "#EF4444",
//         prix: 80,
//         actif: true,
//         ordre: 2,
//         createdAt: new Date(),
//         updatedAt: new Date()
//     },
//     {
//         nom: "Suivi",
//         description: "Rendez-vous de suivi",
//         duree: 20,
//         couleur: "#10B981",
//         prix: 35,
//         actif: true,
//         ordre: 3,
//         createdAt: new Date(),
//         updatedAt: new Date()
//     }
// ]);

print('Base de données initialisée avec succès !');
print('Utilisateur admin créé: admin@planning-rdv.com / admin123');
print('Types de RDV par défaut créés.');
