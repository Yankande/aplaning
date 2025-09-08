const mongoose = require('mongoose');
const { connectDB } = require('./src/config/database');
require('dotenv').config();

async function main() {
  try {
    console.log("Connexion à la base de données...");
    await connectDB();
    console.log("Connexion établie, recherche des formulaires...");
    
    // Import après la connexion pour éviter les problèmes de modèle
    const FormulaireDynamique = require('./src/models/FormulaireDynamique').default;
    
    const forms = await FormulaireDynamique.find({});
    console.log('Formulaires trouvés:', forms.length);
    
    if (forms.length > 0) {
      forms.forEach(form => {
        console.log({
          id: form._id.toString(),
          nom: form.nom,
          actif: form.actif,
          nbChamps: form.champs ? form.champs.length : 0,
          dateCreation: form.dateCreation
        });
      });
    } else {
      console.log("Aucun formulaire trouvé dans la base de données");
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des formulaires:", error);
  } finally {
    console.log("Fermeture de la connexion...");
    await mongoose.disconnect();
    console.log("Connexion fermée");
  }
}

main().catch(console.error);
