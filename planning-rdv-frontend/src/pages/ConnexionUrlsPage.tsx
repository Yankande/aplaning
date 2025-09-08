import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import getConfig from '@/config/environment';
import { 
  User, 
  UserCheck, 
  Shield, 
  Calendar,
  ExternalLink,
  Lock,
  Globe,
  Settings
} from 'lucide-react';

const ConnexionUrlsPage: React.FC = () => {
  const baseUrl = getConfig.APP_BASE_URL;
  const connexionUrls = [
    {
      title: 'Connexion Client',
      description: 'Pour les clients souhaitant gérer leurs rendez-vous',
      icon: User,
      url: '/login',
      fullUrl: `${baseUrl}/login`,
      targetRole: 'CLIENT',
      features: [
        'Réserver des rendez-vous',
        'Consulter l\'historique',
        'Modifier/annuler des RDV',
        'Recevoir des notifications'
      ]
    },
    {
      title: 'Connexion Opérateur',
      description: 'Pour les professionnels gérant leur planning',
      icon: UserCheck,
      url: '/operateur/login',
      fullUrl: `${baseUrl}/operateur/login`,
      targetRole: 'OPERATEUR',
      features: [
        'Gérer le planning',
        'Configurer les créneaux',
        'Suivre les réservations',
        'Gérer les clients'
      ]
    },
    {
      title: 'Connexion Administrateur',
      description: 'Pour l\'administration de la plateforme',
      icon: Shield,
      url: '/admin/login',
      fullUrl: `${baseUrl}/admin/login`,
      targetRole: 'ADMIN',
      features: [
        'Gérer les types de RDV',
        'Configuration système',
        'Statistiques globales',
        'Gestion des utilisateurs'
      ]
    }
  ];

  const dashboardUrls = [
    {
      title: 'Dashboard Opérateur',
      description: 'Tableau de bord pour les professionnels',
      icon: Calendar,
      url: '/operateur/dashboard',
      fullUrl: `${baseUrl}/operateur/dashboard`,
      requiresAuth: true,
      role: 'OPERATEUR'
    },
    {
      title: 'Dashboard Client',
      description: 'Espace personnel client',
      icon: User,
      url: '/client/dashboard',
      fullUrl: `${baseUrl}/client/dashboard`,
      requiresAuth: true,
      role: 'CLIENT'
    },
    {
      title: 'Dashboard Admin',
      description: 'Administration de la plateforme',
      icon: Shield,
      url: '/admin',
      fullUrl: `${baseUrl}/admin`,
      requiresAuth: true,
      role: 'ADMIN'
    }
  ];

  const testUrls = [
    {
      title: 'Comptes de Test',
      description: 'Comptes prêts à utiliser pour les tests',
      icon: Settings,
      url: '/comptes-test',
      fullUrl: `${baseUrl}/comptes-test`
    },
    {
      title: 'Test API',
      description: 'Tester la connectivité backend',
      icon: Globe,
      url: '/test-api',
      fullUrl: `${baseUrl}/test-api`
    },
    {
      title: 'Test Fonctionnalités',
      description: 'Vue d\'ensemble des fonctionnalités MVP',
      icon: Lock,
      url: '/test-features',
      fullUrl: `${baseUrl}/test-features`
    }
  ];

  const publicUrls = [
    {
      title: 'Page d\'Accueil',
      description: 'Landing page B2B de la plateforme',
      url: '/',
      fullUrl: `${baseUrl}/`
    },
    {
      title: 'À Propos',
      description: 'Information sur le modèle d\'affaires B2B/B2C',
      url: '/about',
      fullUrl: `${baseUrl}/about`
    },
    {
      title: 'Prendre RDV',
      description: 'Interface de réservation publique',
      url: '/prendre-rdv',
      fullUrl: `${baseUrl}/prendre-rdv`
    },
    {
      title: 'Inscription',
      description: 'Créer un nouveau compte',
      url: '/register',
      fullUrl: `${baseUrl}/register`
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-6 sm:py-8 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-2 sm:px-4">
  <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-2 sm:mb-4">
            URLs de Connexion et Navigation
          </h1>
          <p className="text-base sm:text-xl text-gray-600">
            Guide complet des différents points d'accès de l'application
          </p>
          <div className="mt-2 sm:mt-4 p-2 sm:p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>URL de base :</strong> http://localhost:5176
            </p>
          </div>
        </div>

        {/* URLs de Connexion */}
  <section className="mb-8 sm:mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            🔐 URLs de Connexion par Rôle
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {connexionUrls.map((item, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <item.icon className="h-6 w-6 text-blue-600" />
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{item.description}</p>
                  
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-1">URL relative :</p>
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">{item.url}</code>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-1">URL complète :</p>
                    <code className="text-xs bg-blue-50 px-2 py-1 rounded block break-all">{item.fullUrl}</code>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Fonctionnalités :</p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {item.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-2">
                    <Link to={item.url}>
                      <Button size="sm" className="flex items-center gap-1">
                        <ExternalLink className="h-4 w-4" />
                        Accéder
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Dashboards */}
  <section className="mb-8 sm:mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            📊 Dashboards (Zones Protégées)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {dashboardUrls.map((item, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <item.icon className="h-6 w-6 text-green-600" />
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{item.description}</p>
                  
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-1">URL :</p>
                    <code className="text-xs bg-green-50 px-2 py-1 rounded block break-all">{item.fullUrl}</code>
                  </div>

                  <div className="mb-4">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      <Lock className="h-3 w-3 mr-1" />
                      Authentification requise ({item.role})
                    </span>
                  </div>

                  <Link to={item.url}>
                    <Button size="sm" variant="outline" className="flex items-center gap-1">
                      <ExternalLink className="h-4 w-4" />
                      Accéder
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* URLs de Test */}
  <section className="mb-8 sm:mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            🧪 URLs de Test et Développement
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {testUrls.map((item, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <item.icon className="h-6 w-6 text-purple-600" />
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{item.description}</p>
                  
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-1">URL :</p>
                    <code className="text-xs bg-purple-50 px-2 py-1 rounded block break-all">{item.fullUrl}</code>
                  </div>

                  <Link to={item.url}>
                    <Button size="sm" variant="outline" className="flex items-center gap-1">
                      <ExternalLink className="h-4 w-4" />
                      Tester
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* URLs Publiques */}
  <section className="mb-8 sm:mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            🌐 URLs Publiques
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
            {publicUrls.map((item, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                  
                  <div className="mb-3">
                    <code className="text-xs bg-gray-100 px-2 py-1 rounded block break-all">{item.fullUrl}</code>
                  </div>

                  <Link to={item.url}>
                    <Button size="sm" variant="ghost" className="flex items-center gap-1 w-full">
                      <ExternalLink className="h-4 w-4" />
                      Visiter
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Informations Backend */}
  <section className="mb-8 sm:mb-12">
          <Card className="bg-gray-800 text-white">
            <CardHeader>
              <CardTitle className="text-xl">🔧 Informations Backend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">API Backend</h3>
                  <p className="text-gray-300 mb-2">URL : http://localhost:5000</p>
                  <p className="text-gray-300">Documentation Swagger : https://api.aplanning.eu/api-docs</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Base de Données</h3>
                  <p className="text-gray-300 mb-2">MongoDB (local)</p>
                  <p className="text-gray-300">DB : aplanning</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default ConnexionUrlsPage;
