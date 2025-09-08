import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  CheckCircle, 
  Zap, 
  Smartphone, 
  Shield, 
  Users, 
  BarChart, 
  Globe, 
  Settings, 
  ArrowRight 
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const services = [
  {
    icon: Calendar,
    title: "Prise de rendez-vous en ligne",
    description: "Vos clients réservent directement sur votre planning 24h/24, 7j/7.",
    color: "bg-blue-100"
  },
  {
    icon: CheckCircle,
    title: "Gestion automatisée",
    description: "Définissez vos disponibilités, le système gère tout automatiquement.",
    color: "bg-green-100"
  },
  {
    icon: Zap,
    title: "Rappels automatiques",
    description: "Réduisez les absences avec des notifications automatiques.",
    color: "bg-amber-100"
  },
  {
    icon: Smartphone,
    title: "Interface mobile",
    description: "Vos clients accèdent facilement depuis n'importe quel appareil.",
    color: "bg-purple-100"
  },
  {
    icon: Shield,
    title: "Protection des données",
    description: "Conformité RGPD et sécurité maximale pour toutes vos données.",
    color: "bg-red-100"
  },
  {
    icon: Users,
    title: "Gestion de la clientèle",
    description: "Base de données clients unifiée pour suivre l'historique des rendez-vous.",
    color: "bg-indigo-100"
  },
  {
    icon: BarChart,
    title: "Analyses et statistiques",
    description: "Tableaux de bord pour visualiser et optimiser votre activité.",
    color: "bg-cyan-100"
  },
  {
    icon: Globe,
    title: "Multilingue",
    description: "Interface disponible en plusieurs langues pour tous vos clients.",
    color: "bg-emerald-100"
  }
];

const features = [
  {
    title: "Formulaires personnalisables",
    description: "Créez vos propres formulaires d'inscription adaptés à votre activité grâce à notre outil glisser-déposer. Collectez exactement les informations dont vous avez besoin pour chaque service."
  },
  {
    title: "Synchronisation avec vos outils",
    description: "Intégrez aplanning avec vos calendriers existants (Google Calendar, Outlook, iCal) et vos autres outils professionnels pour une gestion unifiée."
  },
  {
    title: "Facturation intégrée",
    description: "Générez automatiquement des factures et gérez vos paiements en ligne pour améliorer votre trésorerie et simplifier votre comptabilité."
  }
];

const ServicesPage: React.FC = () => (
  <div className="bg-white">
    {/* Hero section */}
    <section className="py-16 bg-gradient-to-b from-blue-50 to-white px-4">
      <motion.div 
        className="max-w-5xl mx-auto text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Nos services</h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Découvrez comment aplanning révolutionne la gestion des rendez-vous pour les professionnels
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Button 
            size="lg" 
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            Commencer gratuitement
          </Button>
          <Button variant="outline" size="lg">
            Demander une démo
          </Button>
        </div>
      </motion.div>
    </section>

    {/* Services grid */}
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Une solution complète pour votre activité
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, idx) => (
            <motion.div 
              key={idx} 
              className={`${service.color} rounded-xl p-6 shadow hover:shadow-lg transition-all flex flex-col items-center`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -5 }}
            >
              <service.icon className="h-12 w-12 text-gray-800 mb-4" />
              <h2 className="text-lg font-semibold text-gray-900 mb-2">{service.title}</h2>
              <p className="text-gray-700 text-center">{service.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Caractéristiques avancées */}
    <section className="py-16 bg-gray-50 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Fonctionnalités avancées
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <motion.div 
              key={idx} 
              className="bg-white p-8 rounded-xl shadow-lg"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <Settings className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600 px-4">
      <div className="max-w-4xl mx-auto text-center text-white">
        <h2 className="text-3xl font-bold mb-4">Prêt à transformer votre gestion de rendez-vous ?</h2>
        <p className="text-lg mb-8 text-blue-100">
          Rejoignez des milliers de professionnels qui ont déjà optimisé leur planification
        </p>
        <Link to="/register">
          <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
            Commencer maintenant <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
      </div>
    </section>
  </div>
);

export default ServicesPage;
