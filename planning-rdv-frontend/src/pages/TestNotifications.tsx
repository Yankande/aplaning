import React from 'react';
import { useNotificationContext } from '../contexts/NotificationContext';
import { useAppointmentNotifications } from '../hooks/useNotifications';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, MessageSquare, Calendar, X, CheckCircle } from 'lucide-react';

const TestNotifications: React.FC = () => {
  const { addNotification } = useNotificationContext();
  const { 
    notifyAppointmentConfirmed, 
    notifyAppointmentCancelled, 
    notifyAppointmentReminder 
  } = useAppointmentNotifications();

  const testBasicNotification = () => {
    addNotification({
      type: 'info',
      title: 'Test de notification',
      message: 'Ceci est une notification de test basique.'
    });
  };

  const testSuccessNotification = () => {
    addNotification({
      type: 'success',
      title: 'Opération réussie',
      message: 'L\'action a été effectuée avec succès !',
      actions: [
        {
          label: 'Voir détails',
          onClick: () => alert('Détails de l\'opération'),
          type: 'primary'
        }
      ]
    });
  };

  const testWarningNotification = () => {
    addNotification({
      type: 'warning',
      title: 'Attention requise',
      message: 'Cette action nécessite votre attention.',
      actions: [
        {
          label: 'Confirmer',
          onClick: () => alert('Action confirmée'),
          type: 'primary'
        },
        {
          label: 'Annuler',
          onClick: () => alert('Action annulée'),
          type: 'secondary'
        }
      ]
    });
  };

  const testErrorNotification = () => {
    addNotification({
      type: 'error',
      title: 'Erreur système',
      message: 'Une erreur s\'est produite lors du traitement de votre demande.'
    });
  };

  const testAppointmentConfirmation = () => {
    const mockDate = new Date();
    mockDate.setHours(14, 30, 0, 0);
    
    notifyAppointmentConfirmed(
      'rdv-test-123',
      mockDate,
      'Consultation Générale'
    );
  };

  const testAppointmentCancellation = () => {
    const mockDate = new Date();
    mockDate.setDate(mockDate.getDate() + 1);
    mockDate.setHours(9, 0, 0, 0);
    
    notifyAppointmentCancelled(
      mockDate,
      'Vaccination',
      'Indisponibilité du praticien'
    );
  };

  const testAppointmentReminder = () => {
    const mockDate = new Date();
    mockDate.setDate(mockDate.getDate() + 1);
    mockDate.setHours(16, 0, 0, 0);
    
    notifyAppointmentReminder(
      'rdv-reminder-456',
      mockDate,
      'Consultation Pédiatrie'
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Test du Système de Notifications
          </h1>
          <p className="text-gray-600">
            Testez les différents types de notifications et leurs fonctionnalités.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Notifications de base */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notifications de Base
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                onClick={testBasicNotification}
                variant="outline"
                className="w-full justify-start"
              >
                <Bell className="w-4 h-4 mr-2" />
                Notification Info
              </Button>
              
              <Button 
                onClick={testSuccessNotification}
                variant="outline"
                className="w-full justify-start text-green-700 border-green-200 hover:bg-green-50"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Notification Succès
              </Button>
              
              <Button 
                onClick={testWarningNotification}
                variant="outline"
                className="w-full justify-start text-yellow-700 border-yellow-200 hover:bg-yellow-50"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Notification Avertissement
              </Button>
              
              <Button 
                onClick={testErrorNotification}
                variant="outline"
                className="w-full justify-start text-red-700 border-red-200 hover:bg-red-50"
              >
                <X className="w-4 h-4 mr-2" />
                Notification Erreur
              </Button>
            </CardContent>
          </Card>

          {/* Notifications de rendez-vous */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Notifications de Rendez-vous
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                onClick={testAppointmentConfirmation}
                variant="outline"
                className="w-full justify-start text-green-700 border-green-200 hover:bg-green-50"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Confirmation RDV
              </Button>
              
              <Button 
                onClick={testAppointmentCancellation}
                variant="outline"
                className="w-full justify-start text-red-700 border-red-200 hover:bg-red-50"
              >
                <X className="w-4 h-4 mr-2" />
                Annulation RDV
              </Button>
              
              <Button 
                onClick={testAppointmentReminder}
                variant="outline"
                className="w-full justify-start text-blue-700 border-blue-200 hover:bg-blue-50"
              >
                <Bell className="w-4 h-4 mr-2" />
                Rappel RDV
              </Button>
            </CardContent>
          </Card>

          {/* Informations sur les notifications */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Fonctionnalités du Système de Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Types de Notifications
                  </h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Info (bleu)</li>
                    <li>• Succès (vert)</li>
                    <li>• Avertissement (jaune)</li>
                    <li>• Erreur (rouge)</li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Fonctionnalités
                  </h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Actions personnalisées</li>
                    <li>• Persistance localStorage</li>
                    <li>• Formatage temps relatif</li>
                    <li>• Centre de notifications</li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Notifications RDV
                  </h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Confirmation automatique</li>
                    <li>• Rappels programmés</li>
                    <li>• Annulations avec raison</li>
                    <li>• Actions rapides</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Instructions de Test</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2 text-sm text-gray-600">
              <li><strong>1.</strong> Cliquez sur les boutons ci-dessus pour générer des notifications</li>
              <li><strong>2.</strong> Regardez l'icône de notification dans l'en-tête (badge rouge avec le nombre)</li>
              <li><strong>3.</strong> Cliquez sur l'icône de notification pour ouvrir le centre de notifications</li>
              <li><strong>4.</strong> Testez les actions (marquer comme lu, supprimer, actions personnalisées)</li>
              <li><strong>5.</strong> Les notifications sont persistées dans le localStorage</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TestNotifications;
