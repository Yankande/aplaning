import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Users, 
  FileText, 
  BarChart3, 
  Settings, 
  ArrowRight,
  Lock,
  Clock,
  CheckCircle
} from 'lucide-react';

const AdminHomePage: React.FC = () => {
  const adminFeatures = [
    {
      icon: FileText,
      title: 'Créateur de formulaires',
      description: 'Créez et gérez des formulaires dynamiques avec un éditeur drag & drop',
      status: 'Disponible',
      color: 'bg-green-100 text-green-800'
    },
    {
      icon: BarChart3,
      title: 'Analytics avancés',
      description: 'Tableaux de bord avec statistiques en temps réel et rapports détaillés',
      status: 'Disponible',
      color: 'bg-green-100 text-green-800'
    },
    {
      icon: Users,
      title: 'Gestion utilisateurs',
      description: 'Administration des comptes, rôles et permissions',
      status: 'En développement',
      color: 'bg-yellow-100 text-yellow-800'
    },
    {
      icon: Settings,
      title: 'Configuration système',
      description: 'Paramètres globaux, types de RDV et créneaux horaires',
      status: 'Planifié',
      color: 'bg-blue-100 text-blue-800'
    }
  ];

  const quickStats = [
    {
      label: 'Formulaires actifs',
      value: '12',
      change: '+3 ce mois',
      positive: true
    },
    {
      label: 'RDV traités',
      value: '2,847',
      change: '+12% vs mois dernier',
      positive: true
    },
    {
      label: 'Taux de satisfaction',
      value: '98%',
      change: 'Stable',
      positive: true
    },
    {
      label: 'Temps moyen traitement',
      value: '4.2 min',
      change: '-0.8 min',
      positive: true
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-white/20 rounded-full p-4">
                <Shield className="w-12 h-12 text-white" />
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Administration
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Panneau de contrôle pour la gestion des rendez-vous, formulaires et analytics
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/admin/login">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 text-lg px-8">
                  <Lock className="w-5 h-5 mr-2" />
                  Accès Administrateur
                </Button>
              </Link>
              <Link to="/">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-white text-white hover:bg-white hover:text-blue-600 text-lg px-8"
                >
                  Retour au site
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        {/* Statistiques rapides */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Aperçu du système</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickStats.map((stat, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">{stat.label}</span>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {stat.value}
                  </div>
                  <div className={`text-sm ${stat.positive ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Fonctionnalités admin */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Fonctionnalités d'administration</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {adminFeatures.map((feature, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow border-2 border-transparent hover:border-blue-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="bg-blue-100 rounded-lg p-2">
                        <feature.icon className="w-6 h-6 text-blue-600" />
                      </div>
                      <CardTitle className="text-lg">{feature.title}</CardTitle>
                    </div>
                    <Badge className={feature.color}>
                      {feature.status}
                    </Badge>
                  </div>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        {/* Accès sécurisé */}
        <section>
          <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-amber-100 rounded-full p-3">
                    <Lock className="w-8 h-8 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      Accès sécurisé requis
                    </h3>
                    <p className="text-gray-700">
                      L'accès au panneau d'administration nécessite une authentification avec des droits administrateur.
                      Toutes les actions sont tracées et auditées.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col space-y-2">
                  <Link to="/admin/login">
                    <Button className="bg-amber-600 hover:bg-amber-700 text-white">
                      <Shield className="w-4 h-4 mr-2" />
                      Connexion Admin
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Informations système */}
        <section className="mt-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>État du système</CardTitle>
                <CardDescription>Surveillance en temps réel</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Base de données</span>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-sm font-medium text-green-600">Opérationnelle</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">API Backend</span>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-sm font-medium text-green-600">Opérationnelle</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Notifications</span>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-sm font-medium text-green-600">Opérationnelle</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Dernière sauvegarde</span>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-gray-400" />
                    <span className="text-sm text-gray-600">Il y a 2h</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Support technique</CardTitle>
                <CardDescription>Assistance et documentation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <a 
                    href="mailto:support@planning.gouv.fr" 
                    className="flex items-center text-blue-600 hover:underline"
                  >
                    <span>📧 support@planning.gouv.fr</span>
                  </a>
                  <div className="flex items-center text-gray-600">
                    <span>📞 01 23 45 67 89 (Support 24h/7j)</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <span>🕒 Maintenance prévue: Dimanche 3h-6h</span>
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-xs text-gray-500">
                    Version système: 2.1.0 | Dernière mise à jour: 02/08/2025
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminHomePage;
