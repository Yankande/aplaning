import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Calendar,
  Users,
  Settings,
  TestTube,
  BarChart3,
  Bell,
  User,
  FileText,
  MapPin
} from 'lucide-react';

interface FeatureStatus {
  name: string;
  status: 'complete' | 'partial' | 'missing';
  description: string;
  testUrl?: string;
  icon: React.ComponentType<any>;
  priority: 'high' | 'medium' | 'low';
}

const FeatureTestPage: React.FC = () => {
  const features: FeatureStatus[] = [
    {
      name: 'Authentification',
      status: 'complete',
      description: 'Connexion, inscription, gestion des rôles (Admin, Opérateur, Client)',
      testUrl: '/login',
      icon: User,
      priority: 'high'
    },
    {
      name: 'Gestion des Types de RDV',
      status: 'complete',
      description: 'CRUD des types de rendez-vous avec formulaires dynamiques',
      testUrl: '/admin/types-rdv',
      icon: FileText,
      priority: 'high'
    },
    {
      name: 'Tableaux de Bord',
      status: 'complete',
      description: 'Dashboard admin, opérateur et client avec statistiques',
      testUrl: '/admin',
      icon: BarChart3,
      priority: 'high'
    },
    {
      name: 'Tests API',
      status: 'complete',
      description: 'Page de test pour vérifier la connectivité backend/frontend',
      testUrl: '/test-api',
      icon: TestTube,
      priority: 'medium'
    },
    {
      name: 'Prise de RDV Publique',
      status: 'partial',
      description: 'Interface publique pour prendre rendez-vous sans inscription',
      testUrl: '/prendre-rdv',
      icon: Calendar,
      priority: 'high'
    },
    {
      name: 'Gestion des Créneaux',
      status: 'partial',
      description: 'Définition des disponibilités et gestion des créneaux',
      testUrl: '/operateur/creneaux',
      icon: Clock,
      priority: 'high'
    },
    {
      name: 'Calendrier Interactif',
      status: 'partial',
      description: 'Vue calendrier avec drag & drop pour la gestion des RDV',
      testUrl: '/operateur/planning',
      icon: Calendar,
      priority: 'high'
    },
    {
      name: 'Gestion des Clients',
      status: 'partial',
      description: 'CRUD et historique des clients pour les opérateurs',
      testUrl: '/operateur/clients',
      icon: Users,
      priority: 'medium'
    },
    {
      name: 'Notifications',
      status: 'partial',
      description: 'Système de notifications email/SMS et rappels automatiques',
      testUrl: '/test-notifications',
      icon: Bell,
      priority: 'medium'
    },
    {
      name: 'Gestion des Formulaires',
      status: 'partial',
      description: 'Créateur de formulaires dynamiques pour les RDV',
      testUrl: '/admin/formulaires',
      icon: FileText,
      priority: 'medium'
    },
    {
      name: 'Statistiques Avancées',
      status: 'partial',
      description: 'Rapports détaillés et analytics pour les administrateurs',
      testUrl: '/admin/statistiques',
      icon: BarChart3,
      priority: 'low'
    },
    {
      name: 'Géolocalisation',
      status: 'missing',
      description: 'Intégration carte et localisation des rendez-vous',
      testUrl: undefined,
      icon: MapPin,
      priority: 'low'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'complete':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Terminé
          </Badge>
        );
      case 'partial':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <Clock className="h-3 w-3 mr-1" />
            En cours
          </Badge>
        );
      case 'missing':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Manquant
          </Badge>
        );
      default:
        return null;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">Haute</Badge>;
      case 'medium':
        return <Badge variant="secondary">Moyenne</Badge>;
      case 'low':
        return <Badge variant="outline">Basse</Badge>;
      default:
        return null;
    }
  };

  const getStatusStats = () => {
    const complete = features.filter(f => f.status === 'complete').length;
    const partial = features.filter(f => f.status === 'partial').length;
    const missing = features.filter(f => f.status === 'missing').length;
    const total = features.length;
    
    return { complete, partial, missing, total };
  };

  const stats = getStatusStats();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Test des Fonctionnalités
          </h1>
          <p className="text-lg text-gray-600 mb-6">
            Vue d'ensemble de l'implémentation et tests des fonctionnalités principales
          </p>
          
          {/* Statistiques globales */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{stats.complete}</div>
                <div className="text-sm text-gray-600">Terminées</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">{stats.partial}</div>
                <div className="text-sm text-gray-600">En cours</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-red-600">{stats.missing}</div>
                <div className="text-sm text-gray-600">Manquantes</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                <div className="text-sm text-gray-600">Total</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Actions rapides */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Actions Rapides</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Link to="/test-api">
                  <Button className="w-full h-16 flex flex-col">
                    <TestTube className="h-6 w-6 mb-1" />
                    Test API
                  </Button>
                </Link>
                <Link to="/login">
                  <Button className="w-full h-16 flex flex-col" variant="outline">
                    <User className="h-6 w-6 mb-1" />
                    Connexion
                  </Button>
                </Link>
                <Link to="/prendre-rdv">
                  <Button className="w-full h-16 flex flex-col" variant="outline">
                    <Calendar className="h-6 w-6 mb-1" />
                    Prendre RDV
                  </Button>
                </Link>
                <Link to="/admin">
                  <Button className="w-full h-16 flex flex-col" variant="outline">
                    <Settings className="h-6 w-6 mb-1" />
                    Admin
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Liste des fonctionnalités */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <feature.icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{feature.name}</CardTitle>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {getPriorityBadge(feature.priority)}
                    {getStatusBadge(feature.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">{feature.description}</p>
                <div className="flex space-x-2">
                  {feature.testUrl ? (
                    <Link to={feature.testUrl}>
                      <Button size="sm">
                        Tester
                      </Button>
                    </Link>
                  ) : (
                    <Button size="sm" disabled>
                      Non disponible
                    </Button>
                  )}
                  <Button size="sm" variant="outline">
                    Documentation
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Instructions de Test</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Comptes de Test</h3>
                <div className="space-y-2 text-sm">
                  <div><strong>Admin:</strong> admin@planning.com / Admin123!</div>
                  <div><strong>Opérateur:</strong> operateur@planning.com / Opera123!</div>
                  <div><strong>Client 1:</strong> client1@example.com / Client123!</div>
                  <div><strong>Client 2:</strong> client2@example.com / Client123!</div>
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-3">URLs Importantes</h3>
                <div className="space-y-2 text-sm">
                  <div><strong>Backend API:</strong> http://localhost:5000</div>
                  <div><strong>Documentation:</strong> https://api.aplanning.eu/api-docs</div>
                  <div><strong>Frontend:</strong> http://localhost:5174</div>
                  <div><strong>Health Check:</strong> http://localhost:5000/health</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FeatureTestPage;
