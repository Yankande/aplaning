import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Building2, 
  Users, 
  ArrowRight,
  CheckCircle,
  Target,
  Zap,
  Globe
} from 'lucide-react';

const AboutPage: React.FC = () => {
  const businessModel = [
    {
      icon: Building2,
      title: 'Pour les Professionnels',
      description: 'Médecins, coiffeurs, thérapeutes, consultants... Tous les professionnels qui reçoivent sur rendez-vous',
      features: [
        'Configuration de votre planning en ligne',
        'Personnalisation de vos services',
        'Gestion de vos disponibilités',
        'Tableau de bord professionnel'
      ]
    },
    {
      icon: Users,
      title: 'Pour vos Clients',
      description: 'Vos clients accèdent à un système de réservation simple et moderne',
      features: [
        'Réservation 24h/24 et 7j/7',
        'Visualisation des créneaux disponibles',
        'Confirmations automatiques',
        'Rappels par email et SMS'
      ]
    },
    {
      icon: Globe,
      title: 'Modèle B2B/B2C',
      description: 'Une plateforme que vous adoptez pour servir vos clients',
      features: [
        'Vous êtes notre client (B2B)',
        'Vos patients/clients utilisent votre planning (B2C)',
        'Interface white-label personnalisable',
        'Intégration à votre site web'
      ]
    }
  ];

  const advantages = [
    {
      icon: Target,
      title: 'Augmentez votre efficacité',
      description: 'Réduisez le temps passé au téléphone et optimisez votre planning'
    },
    {
      icon: Zap,
      title: 'Améliorez l\'expérience client',
      description: 'Offrez un service moderne et disponible 24h/24 à vos clients'
    },
    {
      icon: CheckCircle,
      title: 'Réduisez les no-shows',
      description: 'Les rappels automatiques diminuent les rendez-vous manqués'
    }
  ];

  return (
    <div className="bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 to-purple-600 text-white py-20">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">
            À propos de notre plateforme
          </h1>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
            Nous connectons les professionnels de services avec leurs clients 
            grâce à une solution de prise de rendez-vous moderne et efficace.
          </p>
        </div>
      </section>

      {/* Business Model Section */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Comment ça fonctionne ?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Notre modèle est simple : nous fournissons aux professionnels les outils 
              pour que leurs clients puissent réserver en ligne facilement.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {businessModel.map((item, index) => (
              <Card key={index} className="border-none shadow-lg">
                <CardContent className="p-8">
                  <div className="flex items-center mb-6">
                    <div className="p-3 bg-blue-100 rounded-lg mr-4">
                      <item.icon className="h-8 w-8 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-gray-600 mb-6">
                    {item.description}
                  </p>
                  <ul className="space-y-3">
                    {item.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-gray-700">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Pourquoi adopter notre solution ?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Des avantages concrets pour votre activité professionnelle
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {advantages.map((advantage, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6">
                  <advantage.icon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {advantage.title}
                </h3>
                <p className="text-gray-600">
                  {advantage.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Qui peut utiliser notre plateforme ?
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Médecins', desc: 'Consultations, examens, suivis' },
              { title: 'Thérapeutes', desc: 'Séances, thérapies, soins' },
              { title: 'Coiffeurs', desc: 'Coupes, soins, colorations' },
              { title: 'Esthéticiennes', desc: 'Soins visage, épilations' },
              { title: 'Coaches', desc: 'Séances individuelles, formation' },
              { title: 'Consultants', desc: 'Rendez-vous clients, audits' },
              { title: 'Avocats', desc: 'Consultations juridiques' },
              { title: 'Et bien plus...', desc: 'Tout service sur rendez-vous' }
            ].map((useCase, index) => (
              <Card key={index} className="text-center border-none shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {useCase.title}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {useCase.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold text-white mb-4">
            Prêt à moderniser votre gestion de rendez-vous ?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Commencez dès aujourd'hui avec un essai gratuit de 30 jours
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" variant="secondary" className="text-lg px-8 py-4">
                Essai gratuit
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="outline" className="text-lg px-8 py-4 text-white border-white hover:bg-white hover:text-blue-600">
                Nous contacter
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
