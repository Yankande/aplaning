// Script de diagnostic complet pour l'erreur "Missing credentials for PLAIN"
require('dotenv').config();
const nodemailer = require('nodemailer');
const fs = require('fs').promises;
const path = require('path');

console.log('========== DIAGNOSTIC COMPLET DU SERVICE EMAIL ==========');

// Fonction pour tester différentes configurations
async function testConfigurations() {
  console.log('\nVariables d\'environnement:');
  console.log('EMAIL_HOST:', process.env.EMAIL_HOST || 'non défini');
  console.log('EMAIL_PORT:', process.env.EMAIL_PORT || 'non défini');
  console.log('EMAIL_USER:', process.env.EMAIL_USER || 'non défini');
  console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '******' : 'non défini');
  
  // Configurations à tester
  const configurations = [
    {
      name: 'Configuration actuelle (avec type LOGIN)',
      config: {
        host: process.env.EMAIL_HOST || 'smtp.hostinger.com',
        port: parseInt(process.env.EMAIL_PORT || '465'),
        secure: true,
        auth: {
          type: 'LOGIN',
          user: process.env.EMAIL_USER || 'no-reply@aplanning.eu',
          pass: process.env.EMAIL_PASS
        },
        tls: {
          rejectUnauthorized: false
        }
      }
    },
    {
      name: 'Configuration simple sans type spécifié',
      config: {
        host: process.env.EMAIL_HOST || 'smtp.hostinger.com',
        port: parseInt(process.env.EMAIL_PORT || '465'),
        secure: true,
        auth: {
          user: process.env.EMAIL_USER || 'no-reply@aplanning.eu',
          pass: process.env.EMAIL_PASS
        },
        tls: {
          rejectUnauthorized: false
        }
      }
    },
    {
      name: 'Configuration port 587 (TLS)',
      config: {
        host: process.env.EMAIL_HOST || 'smtp.hostinger.com',
        port: 587,
        secure: false, // Pour TLS
        auth: {
          user: process.env.EMAIL_USER || 'no-reply@aplanning.eu',
          pass: process.env.EMAIL_PASS
        },
        tls: {
          rejectUnauthorized: false
        }
      }
    }
  ];
  
  console.log('\nTest des différentes configurations:');
  let workingConfig = null;
  
  for (const { name, config } of configurations) {
    try {
      console.log(`\nTesting: ${name}...`);
      const transporter = nodemailer.createTransport(config);
      
      console.log('Vérification de la connexion au serveur SMTP...');
      await transporter.verify();
      console.log(`✅ Configuration fonctionnelle: ${name}`);
      
      console.log('Envoi d\'un email de test...');
      const info = await transporter.sendMail({
        from: `"PLANNING+ Test" <${process.env.EMAIL_USER || 'no-reply@aplanning.eu'}>`,
        to: 'yannickkandee@gmail.com',
        subject: 'Test de configuration email - PLANNING+',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #2563eb;">Test de configuration email</h2>
            <p>Si vous recevez cet email, la configuration suivante fonctionne:</p>
            <pre>${JSON.stringify(config, null, 2).replace(process.env.EMAIL_PASS, '******')}</pre>
            <p>Date et heure: ${new Date().toLocaleString()}</p>
          </div>
        `
      });
      
      console.log('✅ Email envoyé avec succès!');
      console.log(`ID du message: ${info.messageId}`);
      console.log(`Réponse du serveur: ${info.response}`);
      
      workingConfig = config;
      break;
    } catch (error) {
      console.error(`❌ Erreur avec ${name}:`, error.message);
      console.error('Code d\'erreur:', error.code);
      console.error('Commande:', error.command);
    }
  }
  
  return workingConfig;
}

// Fonction pour mettre à jour le service de notification avec la configuration qui fonctionne
async function updateService(config) {
  try {
    const servicePath = path.join(__dirname, 'src', 'services', 'notificationService.ts');
    
    console.log(`\nMise à jour du service dans: ${servicePath}`);
    
    // Lire le contenu actuel
    const content = await fs.readFile(servicePath, 'utf8');
    
    // Créer la nouvelle configuration
    const configText = JSON.stringify(config, null, 2)
      .replace(/"(\w+)":/g, '$1:')
      .replace(/"user": "(.+?)"/g, 'user: process.env.EMAIL_USER || "$1"')
      .replace(/"pass": "(.+?)"/g, 'pass: process.env.EMAIL_PASS');
    
    // Créer le nouveau bloc de configuration
    const newTransporterConfig = `// Configuration email pour Hostinger
const emailTransporter = nodemailer.createTransport(${configText}) as SMTPTransport.Options;`;
    
    // Rechercher et remplacer la configuration existante
    const regex = /\/\/ Configuration email pour Hostinger\s+const emailTransporter = nodemailer\.createTransport\(\{[\s\S]*?\}\) as SMTPTransport\.Options;/;
    const newContent = content.replace(regex, newTransporterConfig);
    
    if (content === newContent) {
      console.log('⚠️ Aucun changement n\'a été effectué dans le fichier de service.');
      console.log('Voici la configuration à utiliser manuellement:');
      console.log(newTransporterConfig);
    } else {
      // Créer une sauvegarde
      await fs.writeFile(`${servicePath}.bak`, content);
      console.log(`✅ Sauvegarde créée: ${servicePath}.bak`);
      
      // Écrire le nouveau contenu
      await fs.writeFile(servicePath, newContent);
      console.log(`✅ Service mis à jour avec la configuration qui fonctionne!`);
    }
    
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour du service:', error);
    return false;
  }
}

// Fonction pour créer un script de test complet
async function createTestScript(config) {
  try {
    const testScriptPath = path.join(__dirname, 'test-email-complete.js');
    
    console.log(`\nCréation d'un script de test complet: ${testScriptPath}`);
    
    const testScript = `// Script de test complet pour le service email
require('dotenv').config();
const nodemailer = require('nodemailer');

// Configuration qui fonctionne
const config = ${JSON.stringify(config, null, 2)};

async function testEmail() {
  try {
    console.log('Création du transporteur avec la configuration fonctionnelle...');
    const transporter = nodemailer.createTransport(config);
    
    console.log('Vérification de la connexion...');
    await transporter.verify();
    console.log('✅ Connexion au serveur SMTP établie avec succès!');
    
    // Email de test
    const recipient = process.argv[2] || 'yannickkandee@gmail.com';
    console.log(\`Envoi d'un email de test à \${recipient}...\`);
    
    const info = await transporter.sendMail({
      from: \`"PLANNING+ Test" <\${process.env.EMAIL_USER || 'no-reply@aplanning.eu'}>\`,
      to: recipient,
      subject: "Test complet du service email - PLANNING+",
      html: \`
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2563eb;">Test complet du service email</h2>
          <p>Si vous recevez cet email, la configuration du service email a été corrigée avec succès!</p>
          <p>Date et heure: \${new Date().toLocaleString()}</p>
        </div>
      \`
    });
    
    console.log('\\n✅ EMAIL ENVOYÉ AVEC SUCCÈS!');
    console.log(\`ID du message: \${info.messageId}\`);
    console.log(\`Réponse du serveur: \${info.response}\`);
    console.log('\\nLe service email est maintenant fonctionnel!');
  } catch (error) {
    console.error('❌ ERREUR:', error);
    console.error('Code:', error.code);
    console.error('Commande:', error.command);
  }
}

testEmail();`;
    
    await fs.writeFile(testScriptPath, testScript);
    console.log(`✅ Script de test créé: ${testScriptPath}`);
    console.log('Pour tester la configuration, exécutez: node test-email-complete.js');
    
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de la création du script de test:', error);
    return false;
  }
}

// Fonction principale
async function main() {
  try {
    // Tester les configurations
    const workingConfig = await testConfigurations();
    
    if (workingConfig) {
      console.log('\n✅ SOLUTION TROUVÉE!');
      
      // Mettre à jour le service
      await updateService(workingConfig);
      
      // Créer un script de test
      await createTestScript(workingConfig);
      
      console.log('\n========== ÉTAPES SUIVANTES ==========');
      console.log('1. Recompilez le code TypeScript: npx tsc --noEmit');
      console.log('2. Redémarrez le serveur: npm run dev');
      console.log('3. Testez l\'envoi d\'email avec: node test-email-complete.js');
    } else {
      console.log('\n❌ AUCUNE CONFIGURATION N\'A FONCTIONNÉ');
      console.log('\nRecommandations:');
      console.log('1. Vérifiez que les identifiants EMAIL_USER et EMAIL_PASS sont corrects');
      console.log('2. Vérifiez que le serveur SMTP (smtp.hostinger.com) est accessible');
      console.log('3. Vérifiez s\'il n\'y a pas de restrictions ou de blocages sur le compte email');
      console.log('4. Essayez un autre fournisseur SMTP temporairement pour valider la logique d\'envoi d\'email');
    }
  } catch (error) {
    console.error('❌ Erreur lors du diagnostic:', error);
  }
}

// Exécuter la fonction principale
main();
