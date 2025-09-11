# Dossier des clés SSH pour le déploiement

## Instructions

1. **Placez votre clé SSH privée dans ce dossier**
   - Renommez votre clé en `vps_key.pem`
   - Ou gardez le nom existant et mettez à jour le script

2. **Vérifiez les permissions (Linux/Mac)**
   ```bash
   chmod 600 .ssh/vps_key.pem
   ```

3. **Structure recommandée**
   ```
   .ssh/
   ├── vps_key.pem          # Clé privée pour le VPS
   ├── vps_key.pub          # Clé publique (optionnel)
   └── README.md            # Ce fichier
   ```

## Sécurité

⚠️ **IMPORTANT** : 
- Ne jamais commiter les clés SSH dans Git
- Le dossier `.ssh` est déjà dans `.gitignore`
- Gardez vos clés privées sécurisées
- Utilisez des permissions restrictives (600)

## Test de connexion

```bash
# Tester la connexion SSH
ssh -i .ssh/vps_key.pem root@178.16.130.185

# Tester avec une commande simple
ssh -i .ssh/vps_key.pem root@178.16.130.185 'echo "Connexion réussie!"'
```
