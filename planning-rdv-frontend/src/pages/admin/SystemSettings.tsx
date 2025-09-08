import { useState, useEffect } from 'react';
import { getAdminConfig, updateAdminConfig, triggerReminders, triggerReports } from '../../services/adminService';
import type { SystemConfiguration } from '../../services/adminService';

export default function SystemSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingReminders, setSendingReminders] = useState(false);
  const [sendingReports, setSendingReports] = useState(false);
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [config, setConfig] = useState<SystemConfiguration>({
    rappelsActifs: true,
    rapportsActifs: true,
    emailSender: '',
    smtpConfig: {
      host: '',
      port: 587,
      secure: false,
      auth: {
        user: '',
        pass: ''
      }
    }
  });
  
  useEffect(() => {
    loadConfiguration();
  }, []);
  
  const loadConfiguration = async () => {
    try {
      setLoading(true);
      const data = await getAdminConfig();
      if (data) {
        setConfig(data);
      }
      setMessage({ type: 'success', text: 'Configuration chargée avec succès' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Impossible de charger la configuration' });
    } finally {
      setLoading(false);
    }
  };
  
  const handleSave = async () => {
    try {
      setSaving(true);
      await updateAdminConfig(config);
      setMessage({ type: 'success', text: 'Configuration sauvegardée avec succès' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Impossible de sauvegarder la configuration' });
    } finally {
      setSaving(false);
    }
  };
  
  const handleSendReminders = async () => {
    try {
      setSendingReminders(true);
      const result = await triggerReminders();
      setMessage({ type: 'success', text: `${result.count} rappels ont été envoyés avec succès` });
    } catch (error) {
      setMessage({ type: 'error', text: 'Impossible d\'envoyer les rappels' });
    } finally {
      setSendingReminders(false);
    }
  };
  
  const handleSendReports = async () => {
    try {
      setSendingReports(true);
      const type = reportType as 'daily' | 'weekly' | 'monthly';
      const result = await triggerReports(type);
      setMessage({ type: 'success', text: `${result.count} rapports ont été envoyés avec succès` });
    } catch (error) {
      setMessage({ type: 'error', text: 'Impossible d\'envoyer les rapports' });
    } finally {
      setSendingReports(false);
    }
  };
  
  const handleConfigChange = (key: string, value: any) => {
    if (key.includes('.')) {
      const [parent, child] = key.split('.');
      setConfig({
        ...config,
        [parent]: {
          ...(config as any)[parent],
          [child]: value
        }
      });
    } else {
      setConfig({
        ...config,
        [key]: value
      });
    }
  };
  
  const handleSmtpAuthChange = (key: string, value: any) => {
    setConfig({
      ...config,
      smtpConfig: {
        ...config.smtpConfig,
        auth: {
          ...config.smtpConfig.auth,
          [key]: value
        }
      }
    });
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 rounded-full border-t-transparent"></div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold mb-6">Paramètres du système</h1>
      
      {message.text && (
        <div className={`p-4 mb-4 rounded-md ${message.type === 'error' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
          {message.text}
        </div>
      )}
      
      <div className="grid gap-6 md:grid-cols-2">
        <div className="border rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 bg-gray-50 border-b">
            <h2 className="text-xl font-semibold">Notifications automatiques</h2>
            <p className="text-gray-500 text-sm">
              Configurer les rappels de rendez-vous et les rapports automatiques
            </p>
          </div>
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="rappelsSwitch" className="font-medium">Rappels de rendez-vous</label>
                <p className="text-sm text-gray-500">
                  Envoyer automatiquement des rappels par email aux clients
                </p>
              </div>
              <input
                id="rappelsSwitch"
                type="checkbox"
                checked={config.rappelsActifs}
                onChange={(e) => handleConfigChange('rappelsActifs', e.target.checked)}
                className="h-5 w-5 text-blue-600"
              />
            </div>
            
            <hr className="my-4" />
            
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="rapportsSwitch" className="font-medium">Rapports automatiques</label>
                <p className="text-sm text-gray-500">
                  Envoyer des rapports périodiques aux opérateurs
                </p>
              </div>
              <input
                id="rapportsSwitch"
                type="checkbox"
                checked={config.rapportsActifs}
                onChange={(e) => handleConfigChange('rapportsActifs', e.target.checked)}
                className="h-5 w-5 text-blue-600"
              />
            </div>
          </div>
          <div className="p-4 bg-gray-50 border-t flex justify-between">
            <button
              onClick={loadConfiguration}
              disabled={loading || saving}
              className="px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              onClick={handleSave}
              disabled={loading || saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </div>
        
        <div className="border rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 bg-gray-50 border-b">
            <h2 className="text-xl font-semibold">Configuration SMTP</h2>
            <p className="text-gray-500 text-sm">
              Paramètres du serveur d'email pour l'envoi des notifications
            </p>
          </div>
          <div className="p-4 space-y-4">
            <div className="space-y-2">
              <label htmlFor="emailSender" className="block font-medium">Email expéditeur</label>
              <input
                id="emailSender"
                type="email"
                value={config.emailSender}
                onChange={(e) => handleConfigChange('emailSender', e.target.value)}
                placeholder="contact@example.com"
                className="w-full p-2 border rounded-md"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="smtpHost" className="block font-medium">Serveur SMTP</label>
              <input
                id="smtpHost"
                type="text"
                value={config.smtpConfig.host}
                onChange={(e) => handleConfigChange('smtpConfig.host', e.target.value)}
                placeholder="smtp.example.com"
                className="w-full p-2 border rounded-md"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="smtpPort" className="block font-medium">Port</label>
                <input
                  id="smtpPort"
                  type="number"
                  value={config.smtpConfig.port}
                  onChange={(e) => handleConfigChange('smtpConfig.port', parseInt(e.target.value))}
                  placeholder="587"
                  className="w-full p-2 border rounded-md"
                />
              </div>
              
              <div className="flex items-center space-x-2 pt-8">
                <input
                  id="smtpSecure"
                  type="checkbox"
                  checked={config.smtpConfig.secure}
                  onChange={(e) => handleConfigChange('smtpConfig.secure', e.target.checked)}
                  className="h-5 w-5 text-blue-600"
                />
                <label htmlFor="smtpSecure" className="font-medium">Sécurisé (SSL/TLS)</label>
              </div>
            </div>
            
            <div className="space-y-2">
              <label htmlFor="smtpUser" className="block font-medium">Utilisateur SMTP</label>
              <input
                id="smtpUser"
                type="text"
                value={config.smtpConfig.auth.user}
                onChange={(e) => handleSmtpAuthChange('user', e.target.value)}
                placeholder="user@example.com"
                className="w-full p-2 border rounded-md"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="smtpPass" className="block font-medium">Mot de passe SMTP</label>
              <input
                id="smtpPass"
                type="password"
                value={config.smtpConfig.auth.pass}
                onChange={(e) => handleSmtpAuthChange('pass', e.target.value)}
                placeholder="••••••••"
                className="w-full p-2 border rounded-md"
              />
            </div>
          </div>
          <div className="p-4 bg-yellow-50 border-t">
            <div className="flex space-x-2 text-yellow-800">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="font-bold">Important</h3>
                <p className="text-sm">
                  Les modifications de la configuration SMTP nécessitent un redémarrage du serveur pour prendre effet.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div className="border rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 bg-gray-50 border-b">
            <h2 className="text-xl font-semibold">Tester les rappels</h2>
            <p className="text-gray-500 text-sm">
              Envoyer manuellement des rappels de rendez-vous aux clients
            </p>
          </div>
          <div className="p-4">
            <p className="text-sm mb-4 text-gray-600">
              Cette action enverra des rappels pour les rendez-vous confirmés qui auront lieu dans les 24 prochaines heures.
            </p>
            <button
              onClick={handleSendReminders}
              disabled={sendingReminders}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {sendingReminders ? 'Envoi en cours...' : 'Envoyer les rappels maintenant'}
            </button>
          </div>
        </div>
        
        <div className="border rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 bg-gray-50 border-b">
            <h2 className="text-xl font-semibold">Tester les rapports</h2>
            <p className="text-gray-500 text-sm">
              Envoyer manuellement des rapports aux opérateurs
            </p>
          </div>
          <div className="p-4 space-y-4">
            <div className="space-y-2">
              <label htmlFor="reportType" className="block font-medium">Type de rapport</label>
              <select
                id="reportType"
                value={reportType}
                onChange={(e) => setReportType(e.target.value as 'daily' | 'weekly' | 'monthly')}
                className="w-full p-2 border rounded-md"
              >
                <option value="daily">Journalier</option>
                <option value="weekly">Hebdomadaire</option>
                <option value="monthly">Mensuel</option>
              </select>
            </div>
            
            <button
              onClick={handleSendReports}
              disabled={sendingReports}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {sendingReports ? 'Envoi en cours...' : 'Envoyer les rapports maintenant'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

