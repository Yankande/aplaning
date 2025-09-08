@echo off
echo ===== GÉNÉRATEUR DE NOTIFICATIONS D'EXEMPLE =====
echo.

echo 1. Nettoyage des notifications existantes...
cd "%~dp0"
node src/scripts/clear-notifications.js

echo.
echo 2. Génération des notifications d'exemple...
cd "%~dp0"
node src/scripts/generate-sample-notifications.js

echo.
echo ✅ Opération terminée !
echo Les notifications ont été réinitialisées avec des exemples réels.
echo.
