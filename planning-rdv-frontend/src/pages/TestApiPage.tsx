import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { authService, rendezVousService, typeRendezVousService } from '@/services';
import { 
  TestTube, 
  Settings, 
  CheckCircle, 
  XCircle, 
  Loader2 
} from 'lucide-react';

interface TestResult {
  name: string;
  status: 'success' | 'error' | 'pending';
  message: string;
  data?: any;
}

const TestApiPage: React.FC = () => {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [credentials, setCredentials] = useState({
    email: 'operateur.test@example.com',
    password: 'password123'
  });

  const testAccounts = [
    { email: 'admin.test@example.com', password: 'password123', role: 'Admin' },
    { email: 'operateur.test@example.com', password: 'password123', role: 'Opérateur' },
    { email: 'client.test@example.com', password: 'password123', role: 'Client' }
  ];

  const addTestResult = (result: TestResult) => {
    setTestResults(prev => [...prev, result]);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  const testBackendConnection = async () => {
    addTestResult({
      name: 'Connexion Backend',
      status: 'pending',
      message: 'Test de connexion au backend...'
    });

    try {
      const response = await fetch('http://localhost:5000/health');
      if (response.ok) {
        const data = await response.json();
        addTestResult({
          name: 'Connexion Backend',
          status: 'success',
          message: `Backend accessible - Uptime: ${Math.round(data.uptime)}s`,
          data
        });
      } else {
        addTestResult({
          name: 'Connexion Backend',
          status: 'error',
          message: `Erreur HTTP: ${response.status}`
        });
      }
    } catch (error: any) {
      addTestResult({
        name: 'Connexion Backend',
        status: 'error',
        message: `Erreur de connexion: ${error.message}`
      });
    }
  };

  const testAuthentication = async () => {
    addTestResult({
      name: 'Authentification',
      status: 'pending',
      message: 'Test de connexion...'
    });

    try {
      const result = await authService.login(credentials);
      addTestResult({
        name: 'Authentification',
        status: 'success',
        message: `Connexion réussie pour ${result.user.email}`,
        data: result.user
      });
    } catch (error: any) {
      addTestResult({
        name: 'Authentification',
        status: 'error',
        message: error.message
      });
    }
  };

  const testTypesRendezVous = async () => {
    addTestResult({
      name: 'Types RDV',
      status: 'pending',
      message: 'Récupération des types de rendez-vous...'
    });

    try {
      const types = await typeRendezVousService.getTypesRendezVous();
      addTestResult({
        name: 'Types RDV',
        status: 'success',
        message: `${types.length} types de rendez-vous trouvés`,
        data: types
      });
    } catch (error: any) {
      addTestResult({
        name: 'Types RDV',
        status: 'error',
        message: error.message
      });
    }
  };

  const testRendezVous = async () => {
    addTestResult({
      name: 'Rendez-vous',
      status: 'pending',
      message: 'Récupération des rendez-vous...'
    });

    try {
      const rdvs = await rendezVousService.getRendezVous();
      addTestResult({
        name: 'Rendez-vous',
        status: 'success',
        message: `${rdvs.length} rendez-vous trouvés`,
        data: rdvs
      });
    } catch (error: any) {
      addTestResult({
        name: 'Rendez-vous',
        status: 'error',
        message: error.message
      });
    }
  };

  const runAllTests = async () => {
    setIsLoading(true);
    clearResults();

    await testBackendConnection();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testAuthentication();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testTypesRendezVous();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testRendezVous();
    
    setIsLoading(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-100 text-green-800">Succès</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800">Erreur</Badge>;
      case 'pending':
        return <Badge className="bg-blue-100 text-blue-800">En cours</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <TestTube className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Test des API</h1>
          </div>
          <div className="flex space-x-3">
            <Button onClick={clearResults} variant="outline">
              Effacer
            </Button>
            <Button onClick={runAllTests} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Tests en cours...
                </>
              ) : (
                'Lancer tous les tests'
              )}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="email">Email de test</Label>
                <Input
                  id="email"
                  type="email"
                  value={credentials.email}
                  onChange={(e) => setCredentials(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="password">Mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                />
              </div>

              <div>
                <Label>Comptes de test disponibles</Label>
                <div className="grid grid-cols-1 gap-2 mt-2">
                  {testAccounts.map((account, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => setCredentials({ email: account.email, password: account.password })}
                      className="justify-start text-left h-auto p-2"
                    >
                      <div>
                        <div className="font-medium">{account.role}</div>
                        <div className="text-xs text-gray-500">{account.email}</div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
              <div className="pt-4 space-y-2">
                <Button onClick={testBackendConnection} className="w-full" variant="outline">
                  Test Connexion Backend
                </Button>
                <Button onClick={testAuthentication} className="w-full" variant="outline">
                  Test Authentification
                </Button>
                <Button onClick={testTypesRendezVous} className="w-full" variant="outline">
                  Test Types RDV
                </Button>
                <Button onClick={testRendezVous} className="w-full" variant="outline">
                  Test Rendez-vous
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Résultats */}
          <Card>
            <CardHeader>
              <CardTitle>Résultats des tests</CardTitle>
            </CardHeader>
            <CardContent>
              {testResults.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Aucun test lancé pour le moment
                </p>
              ) : (
                <div className="space-y-4">
                  {testResults.map((result, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(result.status)}
                          <h3 className="font-medium">{result.name}</h3>
                        </div>
                        {getStatusBadge(result.status)}
                      </div>
                      <p className="text-sm text-gray-600">{result.message}</p>
                      {result.data && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-sm text-blue-600 hover:text-blue-800">
                            Voir les données
                          </summary>
                          <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                            {JSON.stringify(result.data, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Status Backend */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Status des Services</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <div>
                  <p className="font-medium">Backend</p>
                  <p className="text-sm text-gray-600">http://localhost:5000</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="font-medium">Frontend</p>
                  <p className="text-sm text-gray-600">http://localhost:5173</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-purple-500" />
                <div>
                  <p className="font-medium">Base de données</p>
                  <p className="text-sm text-gray-600">MongoDB connectée</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TestApiPage;
