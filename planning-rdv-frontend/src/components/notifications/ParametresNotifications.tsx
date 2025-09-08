import React, { useState, useEffect } from 'react';
import { Bell, Mail, MessageSquare, Smartphone, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { notificationService } from '../../services/notificationService';

interface NotificationSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
  rappelAvant: number;
}

interface ParametresNotificationsProps {
  userId: string;
  className?: string;
}

const ParametresNotifications: React.FC<ParametresNotificationsProps> = ({ 
  userId, 
  className = '' 
}) => {
  const [settings, setSettings] = useState<NotificationSettings>({
    email: true,
    sms: false,
    push: true,
    rappelAvant: 60
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [testResults, setTestResults] = useState<{
    email?: boolean;
    sms?: boolean;
  }>({});

  // Charger les paramètres
  useEffect(() => {
    loadSettings();
  }, [userId]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const userSettings = await notificationService.getUserNotificationSettings(userId);
      if (userSettings) {
        setSettings(userSettings);
      }
    } catch (error) {
      console.error('Erreur chargement paramètres:', error);
      showMessage('error', 'Erreur lors du chargement des paramètres');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      const success = await notificationService.updateNotificationSettings(userId, settings);
      
      if (success) {
        showMessage('success', 'Paramètres sauvegardés avec succès');
      } else {
        showMessage('error', 'Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      showMessage('error', 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const testEmailService = async () => {
    try {
      const success = await notificationService.testEmailService();
      setTestResults(prev => ({ ...prev, email: success }));
      showMessage(
        success ? 'success' : 'error',
        success ? 'Email de test envoyé avec succès' : 'Échec de l\'envoi de l\'email de test'
      );
    } catch (error) {
      console.error('Erreur test email:', error);
      setTestResults(prev => ({ ...prev, email: false }));
      showMessage('error', 'Erreur lors du test email');
    }
  };

  const testSMSService = async () => {
    try {
      const success = await notificationService.testSMSService();
      setTestResults(prev => ({ ...prev, sms: success }));
      showMessage(
        success ? 'success' : 'error',
        success ? 'SMS de test envoyé avec succès' : 'Échec de l\'envoi du SMS de test'
      );
    } catch (error) {
      console.error('Erreur test SMS:', error);
      setTestResults(prev => ({ ...prev, sms: false }));
      showMessage('error', 'Erreur lors du test SMS');
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const updateSetting = (key: keyof NotificationSettings, value: boolean | number) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const rappelOptions = [
    { value: 15, label: '15 minutes' },
    { value: 30, label: '30 minutes' },
    { value: 60, label: '1 heure' },
    { value: 120, label: '2 heures' },
    { value: 1440, label: '24 heures' }
  ];

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow ${className}`}>
      {/* En-tête */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Bell className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Paramètres de notification
            </h3>
            <p className="text-sm text-gray-600">
              Gérez vos préférences de notification pour les rendez-vous
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Message de statut */}
        {message && (
          <div className={`p-4 rounded-lg flex items-center gap-3 ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            <span className="text-sm">{message.text}</span>
          </div>
        )}

        {/* Types de notifications */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Types de notifications</h4>
          
          {/* Email */}
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-gray-600" />
              <div>
                <div className="font-medium text-gray-900">Email</div>
                <div className="text-sm text-gray-600">Notifications par email</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {testResults.email !== undefined && (
                <div className={`w-3 h-3 rounded-full ${
                  testResults.email ? 'bg-green-500' : 'bg-red-500'
                }`} title={testResults.email ? 'Test réussi' : 'Test échoué'} />
              )}
              <button
                onClick={testEmailService}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Tester
              </button>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.email}
                  onChange={(e) => updateSetting('email', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* SMS */}
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-3">
              <MessageSquare className="w-5 h-5 text-gray-600" />
              <div>
                <div className="font-medium text-gray-900">SMS</div>
                <div className="text-sm text-gray-600">Notifications par SMS</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {testResults.sms !== undefined && (
                <div className={`w-3 h-3 rounded-full ${
                  testResults.sms ? 'bg-green-500' : 'bg-red-500'
                }`} title={testResults.sms ? 'Test réussi' : 'Test échoué'} />
              )}
              <button
                onClick={testSMSService}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Tester
              </button>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.sms}
                  onChange={(e) => updateSetting('sms', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* Push */}
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-gray-600" />
              <div>
                <div className="font-medium text-gray-900">Notifications push</div>
                <div className="text-sm text-gray-600">Notifications dans le navigateur</div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.push}
                onChange={(e) => updateSetting('push', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>

        {/* Délai de rappel */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-gray-600" />
            <h4 className="font-medium text-gray-900">Rappel avant rendez-vous</h4>
          </div>
          
          <select
            value={settings.rappelAvant}
            onChange={(e) => updateSetting('rappelAvant', parseInt(e.target.value))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {rappelOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          
          <p className="text-sm text-gray-600">
            Vous recevrez un rappel {rappelOptions.find(o => o.value === settings.rappelAvant)?.label.toLowerCase()} avant chaque rendez-vous.
          </p>
        </div>

        {/* Boutons d'action */}
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <button
            onClick={saveSettings}
            disabled={saving}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
          
          <button
            onClick={loadSettings}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParametresNotifications;
