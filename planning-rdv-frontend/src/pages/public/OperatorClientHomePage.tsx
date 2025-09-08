import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  Clock, 
  Users, 
  Settings, 
  BarChart3, 
  MessageSquare,
  UserPlus,
  CalendarCheck,
  ArrowRight
} from 'lucide-react';

const OperatorClientHomePage: React.FC = () => {
  const navigate = useNavigate();

  const operatorFeatures = [
    {
      icon: Calendar,
      title: 'Gestion du Planning',
      description: 'Gérez vos créneaux de disponibilité et planifiez vos rendez-vous',
      action: () => navigate('/operator/planning'),
      color: 'bg-blue-500'
    },
    {
      icon: Users,
      title: 'Gestion des Clients',
      description: 'Consultez et gérez les informations de vos clients',
      action: () => navigate('/operator/clients'),
      color: 'bg-green-500'
    },
    {
      icon: Settings,
      title: 'Configuration',
      description: 'Paramétrez vos types de rendez-vous et vos disponibilités',
      action: () => navigate('/operator/parametres'),
      color: 'bg-purple-500'
    },
    {
      icon: BarChart3,
      title: 'Statistiques',
      description: 'Analysez vos performances et suivez votre activité',
      action: () => navigate('/operator/dashboard'),
      color: 'bg-orange-500'
    }
  ];

  const clientFeatures = [
    {
      icon: CalendarCheck,
      title: 'Prendre un RDV',
      description: 'Réservez facilement un rendez-vous en ligne',
      action: () => navigate('/prendre-rdv'),
      color: 'bg-blue-500'
    },
    {
      icon: Clock,
      title: 'Mes Rendez-vous',
      description: 'Consultez et gérez vos rendez-vous à venir',
      action: () => navigate('/mes-rdv'),
      color: 'bg-green-500'
    },
    {
      icon: UserPlus,
      title: 'Mon Compte',
      description: 'Gérez vos informations personnelles',
      action: () => navigate('/profil'),
      color: 'bg-purple-500'
    },
    {
      icon: MessageSquare,
      title: 'Support',
      description: 'Contactez notre équipe support',
      action: () => navigate('/contact'),
      color: 'bg-orange-500'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Plateforme de Gestion des Rendez-vous
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Solution complète pour la gestion des rendez-vous - 
              Que vous soyez un professionnel ou un client, accédez facilement à tous vos outils
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        {/* Section Opérateurs */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Espace Professionnel
            </h2>
            <p className="text-lg text-gray-600">
              Outils de gestion pour les professionnels de santé et services
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {operatorFeatures.map((feature, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="pb-3">
                  <div className={`w-12 h-12 ${feature.color} rounded-lg flex items-center justify-center mb-4`}>
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{feature.description}</p>
                  <Button 
                    onClick={feature.action}
                    className="w-full"
                    variant="outline"
                  >
                    Accéder
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button 
              onClick={() => navigate('/admin/login')}
              size="lg"
              className="mr-4"
            >
              Connexion Opérateur
            </Button>
            <Button 
              onClick={() => navigate('/operator/register')}
              variant="outline"
              size="lg"
            >
              S'inscrire comme Professionnel
            </Button>
          </div>
        </div>

        {/* Section Clients */}
        <div>
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Espace Client
            </h2>
            <p className="text-lg text-gray-600">
              Services en ligne pour prendre et gérer vos rendez-vous
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {clientFeatures.map((feature, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="pb-3">
                  <div className={`w-12 h-12 ${feature.color} rounded-lg flex items-center justify-center mb-4`}>
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{feature.description}</p>
                  <Button 
                    onClick={feature.action}
                    className="w-full"
                    variant="outline"
                  >
                    Accéder
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button 
              onClick={() => navigate('/login')}
              size="lg"
              className="mr-4"
            >
              Se connecter
            </Button>
            <Button 
              onClick={() => navigate('/register')}
              variant="outline"
              size="lg"
            >
              Créer un compte
            </Button>
          </div>
        </div>

        {/* Section Avantages */}
        <div className="mt-20 bg-white rounded-2xl shadow-sm p-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Pourquoi choisir notre plateforme ?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Disponible 24/7
              </h3>
              <p className="text-gray-600">
                Prenez vos rendez-vous à tout moment, même en dehors des heures d'ouverture
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Gestion Simplifiée
              </h3>
              <p className="text-gray-600">
                Interface intuitive pour gérer facilement tous vos rendez-vous
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Support Réactif
              </h3>
              <p className="text-gray-600">
                Notre équipe support est là pour vous accompagner
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OperatorClientHomePage;