import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import UserDebugInfo from '../../components/debug/UserDebugInfo';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { Shield, AlertTriangle, CheckCircle, X } from 'lucide-react';

const AdminTestPage: React.FC = () => {
  const auth = useSelector((state: RootState) => state.auth);
  const [testResults, setTestResults] = useState<any[]>([]);

  const testEndpoints = [
    { name: 'Utilisateurs', url: '/api/admin/users', method: 'GET' },
    { name: 'Statistiques', url: '/api/admin/stats', method: 'GET' },
    { name: 'Logs', url: '/api/admin/logs', method: 'GET' },
    { name: 'Configuration', url: '/api/admin/config', method: 'GET' },
  ];

  const testApiCall = async (endpoint: any) => {
    try {
      const response = await fetch(`http://localhost:5000${endpoint.url}`, {
        method: endpoint.method,
        headers: {
          'Authorization': `Bearer ${auth.token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      
      const result = {
        endpoint: endpoint.name,
        url: endpoint.url,
        status: response.status,
        success: response.ok,
        message: data.message || 'OK',
        timestamp: new Date().toLocaleTimeString()
      };

      setTestResults(prev => [result, ...prev.slice(0, 9)]); // Garder seulement 10 résultats
      return result;
    } catch (error) {
      const result = {
        endpoint: endpoint.name,
        url: endpoint.url,
        status: 0,
        success: false,
        message: error instanceof Error ? error.message : 'Erreur réseau',
        timestamp: new Date().toLocaleTimeString()
      };
      setTestResults(prev => [result, ...prev.slice(0, 9)]);
      return result;
    }
  };

  const testAllEndpoints = async () => {
    setTestResults([]);
    for (const endpoint of testEndpoints) {
      await testApiCall(endpoint);
      await new Promise(resolve => setTimeout(resolve, 500)); // Délai entre les appels
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Test Admin - Autorisations</h1>
          <p className="text-gray-600 mt-1">
            Vérification des accès administrateur
          </p>
        </div>
        <Badge className={auth.user?.role === 'ADMIN' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
          <Shield className="w-4 h-4 mr-1" />
          {auth.user?.role || 'Non connecté'}
        </Badge>
      </div>

      {/* Informations de débogage */}
      <UserDebugInfo />

      {/* Tests d'endpoints */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Test des endpoints admin
            <Button onClick={testAllEndpoints} disabled={!auth.token}>
              Tester tous les endpoints
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {testEndpoints.map((endpoint, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded">
                <div>
                  <p className="font-medium">{endpoint.name}</p>
                  <p className="text-sm text-gray-600">{endpoint.method} {endpoint.url}</p>
                </div>
                <Button 
                  size="sm" 
                  onClick={() => testApiCall(endpoint)}
                  disabled={!auth.token}
                >
                  Tester
                </Button>
              </div>
            ))}
          </div>

          {testResults.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-medium text-gray-900">Résultats des tests</h3>
              {testResults.map((result, index) => (
                <div 
                  key={index} 
                  className={`flex items-center justify-between p-3 rounded border-l-4 ${
                    result.success 
                      ? 'border-green-400 bg-green-50' 
                      : 'border-red-400 bg-red-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {result.success ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <X className="w-5 h-5 text-red-600" />
                    )}
                    <div>
                      <p className="font-medium">{result.endpoint}</p>
                      <p className="text-sm text-gray-600">{result.url}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={result.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {result.status}
                    </Badge>
                    <p className="text-xs text-gray-500 mt-1">{result.timestamp}</p>
                    <p className="text-xs text-gray-600 mt-1">{result.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Informations importantes */}
      <Card className="border-orange-200 bg-orange-50">
        <CardHeader>
          <CardTitle className="flex items-center text-orange-800">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Points à vérifier
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-orange-800">
            <li>• Vérifiez que vous êtes connecté avec admin.test@example.com</li>
            <li>• Vérifiez que le token JWT est présent</li>
            <li>• Vérifiez que le rôle est bien "ADMIN"</li>
            <li>• Vérifiez que le backend est démarré sur le port 5000</li>
            <li>• Vérifiez les en-têtes Authorization dans les requêtes</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminTestPage;
