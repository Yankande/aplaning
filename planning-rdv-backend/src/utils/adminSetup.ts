import User from '../models/User';

/**
 * Configure les administrateurs par défaut au démarrage du serveur
 */
export async function configurerAdminsParDefaut(): Promise<void> {
  try {
    console.log('🔐 Configuration des administrateurs par défaut...');

    // Liste des administrateurs par défaut
    const adminsParDefaut = [
      {
        email: 'admin.test@example.com',
        nom: 'Admin',
        prenom: 'Test',
        telephone: '0123456789',
        motDePasse: 'admin123'
      }
    ];

    for (const adminData of adminsParDefaut) {
      // Vérifier si l'admin existe déjà
      let admin = await User.findOne({ email: adminData.email });

      if (!admin) {
        // Créer l'administrateur s'il n'existe pas
        admin = new User({
          ...adminData,
          role: 'ADMIN',
          actif: true,
          emailVerifie: true
        });

        await admin.save();
        console.log(`✅ Administrateur créé : ${adminData.email}`);
      } else {
        // Mettre à jour les propriétés importantes
        let misAJour = false;

        if (admin.role !== 'ADMIN') {
          admin.role = 'ADMIN';
          misAJour = true;
        }

        if (!admin.actif) {
          admin.actif = true;
          misAJour = true;
        }

        if (!admin.emailVerifie) {
          admin.emailVerifie = true;
          misAJour = true;
        }

        if (misAJour) {
          await admin.save();
          console.log(`🔄 Administrateur mis à jour : ${adminData.email}`);
        } else {
          console.log(`✓ Administrateur déjà configuré : ${adminData.email}`);
        }
      }
    }

    console.log('🎯 Configuration des administrateurs terminée');
  } catch (error) {
    console.error('❌ Erreur lors de la configuration des administrateurs:', error);
    throw error;
  }
}

/**
 * Vérifier qu'au moins un administrateur existe
 */
export async function verifierAdministrateurs(): Promise<boolean> {
  try {
    const nombreAdmins = await User.countDocuments({ 
      role: 'ADMIN', 
      actif: true 
    });

    if (nombreAdmins === 0) {
      console.warn('⚠️ Aucun administrateur actif trouvé !');
      return false;
    }

    console.log(`✅ ${nombreAdmins} administrateur(s) actif(s) trouvé(s)`);
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de la vérification des administrateurs:', error);
    return false;
  }
}
