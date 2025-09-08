import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  User, 
  Users, 
  Copy, 
  CheckCircle,
  AlertTriangle,
  Info,
  Eye,
  EyeOff
} from 'lucide-react';

interface TestAccount {
  email: string;
  password: string;
  role: string;
  nom: string;
  prenom: string;
  description: string;
  color: string;
  icon: React.ComponentType<any>;
}

const ComptesTestPage: React.FC = () => {
  const [copiedText, setCopiedText] = useState<string>('');
  const [showPasswords, setShowPasswords] = useState<boolean>(false);

  const testAccounts: TestAccount[] = [
    {
      email: 'admin@planning.gouv.fr',
      password: 'admin123',
      role: 'ADMIN',
      nom: 'Administrateur',
      prenom: 'Super',
      description: 'Accès complet au dashboard admin, gestion des formulaires, statistiques, paramètres',
      color: 'bg-red-100 text-red-800 border-red-200',
      icon: Shield
    },
    {
      email: 'operateur@planning.gouv.fr',
      password: 'operateur123',
      role: 'OPERATEUR',
      nom: 'Opérateur',
      prenom: 'Test',
      description: 'Accès au dashboard admin, gestion des rendez-vous et utilisateurs',
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      icon: Users
    },
    {
      email: 'client@test.fr',
      password: 'client123',
      role: 'CLIENT',
      nom: 'Client',
      prenom: 'Test',
      description: 'Prise de rendez-vous, gestion de son espace personnel',
      color: 'bg-green-100 text-green-800 border-green-200',
      icon: User
    }
  ];

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(`${type}-${text}`);
      setTimeout(() => setCopiedText(''), 2000);
    } catch (err) {
      console.error('Erreur lors de la copie:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* En-tête */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">
          Comptes de Test - Application Planning
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Utilisez ces comptes pour tester les différentes fonctionnalités de l'application
        </p>
        
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setShowPasswords(!showPasswords)}
            className="flex items-center gap-2"
          >
            {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showPasswords ? 'Masquer' : 'Afficher'} les mots de passe
          </Button>
        </div>
      </div>

      {/* Alerte de sécurité */}
      <Alert className="border-amber-200 bg-amber-50">
        <AlertTriangle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800">
          <strong>⚠️ Développement uniquement :</strong> Ces comptes sont pour les tests. 
          En production, utilisez un système d'authentification sécurisé avec hashage des mots de passe.
        </AlertDescription>
      </Alert>

      {/* Comptes de test */}
      <div className="grid gap-6">
        {testAccounts.map((account, index) => {
          const IconComponent = account.icon;
          
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-gray-100 rounded-lg p-2">
                      <IconComponent className="w-6 h-6 text-gray-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">
                        {account.prenom} {account.nom}
                      </CardTitle>
                      <CardDescription>{account.description}</CardDescription>
                    </div>
                  </div>
                  <Badge className={account.color}>{account.role}</Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Email */}
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <span className="text-sm font-medium text-gray-600">Email :</span>
                    <p className="font-mono text-sm">{account.email}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(account.email, 'email')}
                    className="flex items-center gap-1"
                  >
                    {copiedText === `email-${account.email}` ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>

                {/* Mot de passe */}
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <span className="text-sm font-medium text-gray-600">Mot de passe :</span>
                    <p className="font-mono text-sm">
                      {showPasswords ? account.password : '••••••••'}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(account.password, 'password')}
                    className="flex items-center gap-1"
                  >
                    {copiedText === `password-${account.password}` ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>

                {/* Boutons d'action selon le rôle */}
                <div className="flex gap-2 pt-2">
                  {(account.role === 'ADMIN' || account.role === 'OPERATEUR') && (
                    <Button 
                      asChild 
                      size="sm"
                      className="flex-1"
                    >
                      <a href="/admin/login" target="_blank" rel="noopener noreferrer">
                        <Shield className="w-4 h-4 mr-2" />
                        Connexion Admin
                      </a>
                    </Button>
                  )}
                  
                  <Button 
                    asChild 
                    variant="outline" 
                    size="sm"
                    className="flex-1"
                  >
                    <a href="/login" target="_blank" rel="noopener noreferrer">
                      <User className="w-4 h-4 mr-2" />
                      Connexion Standard
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Instructions d'utilisation */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <Info className="w-5 h-5" />
            Instructions d'utilisation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-blue-800">
          <div>
            <h4 className="font-semibold mb-2">🔐 Pour tester l'administration :</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Utilisez le compte <strong>admin@planning.gouv.fr</strong></li>
              <li>Allez sur <a href="/admin-portal" className="underline">/admin-portal</a></li>
              <li>Cliquez sur "Accès Administrateur"</li>
              <li>Connectez-vous avec les identifiants admin</li>
              <li>Accédez au dashboard admin complet</li>
            </ol>
          </div>
          
          <div>
            <h4 className="font-semibold mb-2">👤 Pour tester l'espace client :</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Utilisez le compte <strong>client@test.fr</strong></li>
              <li>Allez sur <a href="/login" className="underline">/login</a></li>
              <li>Connectez-vous avec les identifiants client</li>
              <li>Accédez à votre espace personnel</li>
            </ol>
          </div>
        </CardContent>
      </Card>

      {/* Fonctionnalités testables */}
      <Card>
        <CardHeader>
          <CardTitle>🧪 Fonctionnalités testables</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Dashboard Admin</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Vue d'ensemble avec métriques
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Gestionnaire de formulaires
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Créateur drag & drop
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Statistiques et analytics
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Espace Client</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Tableau de bord personnel
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Gestion des rendez-vous
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Prise de nouveau RDV
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Annulation de RDV
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComptesTestPage;
