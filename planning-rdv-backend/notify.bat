@echo off
echo ===== GESTIONNAIRE DE NOTIFICATIONS APLANNING =====

if "%~1"=="" (
    echo Usage: notify.bat [all^|userId] "Title" "Message" [type] [category]
    echo.
    echo Types disponibles: info, warning, success, error
    echo Categories disponibles: appointment, system, user, document, profile
    echo.
    echo Exemple: notify.bat all "Maintenance prévue" "Une maintenance est prévue demain" warning system
    exit /b
)

echo Envoi de notification...
cd "%~dp0"
node src/scripts/add-real-notifications.js %*
echo.
echo Fait!
