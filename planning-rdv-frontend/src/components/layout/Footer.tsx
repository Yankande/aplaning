import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Facebook, Twitter, Linkedin, ArrowRight, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      // Ici, on simulerait l'envoi à une API
      setSubscribed(true);
      setTimeout(() => {
        setSubscribed(false);
        setEmail('');
      }, 3000);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <footer className="bg-gradient-to-b from-gray-900 to-gray-950 text-white w-full mt-auto">
      {/* Vague de séparation */}
      <div className="wave-divider h-16 w-full overflow-hidden relative">
        <svg 
          viewBox="0 0 500 150" 
          preserveAspectRatio="none" 
          className="absolute bottom-0 w-full h-full"
          style={{ transform: 'rotate(180deg)' }}
        >
          <path 
            d="M0.00,49.98 C150.00,150.00 349.20,-50.00 500.00,49.98 L500.00,150.00 L0.00,150.00 Z" 
            className="fill-gray-900"
          ></path>
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Logo et description */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex items-center mb-4">
              <img 
                src="/logoapln.png" 
                alt="aplanning logo" 
                className="h-12 w-auto mr-3"
              />
              <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">
                aplanning
              </h3>
            </div>
            
            <p className="text-gray-300 mb-6 text-sm sm:text-base leading-relaxed">
              Simplifiez la gestion de vos rendez-vous avec notre plateforme intuitive. 
              Réservez, modifiez et suivez vos rendez-vous en temps réel.
            </p>
            
            {/* Newsletter */}
            <div className="mb-6 bg-gray-800/50 rounded-lg p-4">
              <h4 className="text-sm font-semibold mb-3 text-gray-200">Restez informé</h4>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <Input
                  type="email"
                  placeholder="Votre email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-gray-800 border-gray-700 text-gray-200 text-sm flex-1"
                  required
                />
                <Button 
                  type="submit" 
                  className="bg-blue-600 hover:bg-blue-700 text-sm font-medium px-4"
                >
                  S'abonner
                </Button>
              </form>
              {subscribed && (
                <p className="text-green-400 text-xs mt-2">Merci pour votre inscription!</p>
              )}
            </div>

            {/* Social Icons */}
            <div className="flex space-x-4">
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="bg-gray-800 hover:bg-blue-600 p-2 rounded-full transition-all duration-200"
              >
                <Facebook className="h-5 w-5" />
                <span className="sr-only">Facebook</span>
              </a>
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="bg-gray-800 hover:bg-blue-400 p-2 rounded-full transition-all duration-200"
              >
                <Twitter className="h-5 w-5" />
                <span className="sr-only">Twitter</span>
              </a>
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="bg-gray-800 hover:bg-blue-700 p-2 rounded-full transition-all duration-200"
              >
                <Linkedin className="h-5 w-5" />
                <span className="sr-only">LinkedIn</span>
              </a>
            </div>
          </div>

          {/* Liens rapides */}
          <div className="lg:col-span-2">
            <h3 className="text-md font-semibold mb-4 pb-1 border-b border-gray-800">
              Liens rapides
            </h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  to="/" 
                  className="text-gray-400 hover:text-white transition-colors text-sm flex items-center group"
                >
                  <ArrowRight className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
                  Accueil
                </Link>
              </li>
              <li>
                <Link 
                  to="/services" 
                  className="text-gray-400 hover:text-white transition-colors text-sm flex items-center group"
                >
                  <ArrowRight className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
                  Nos services
                </Link>
              </li>
              <li>
                <Link 
                  to="/about" 
                  className="text-gray-400 hover:text-white transition-colors text-sm flex items-center group"
                >
                  <ArrowRight className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
                  À propos
                </Link>
              </li>
              <li>
                <Link 
                  to="/contact" 
                  className="text-gray-400 hover:text-white transition-colors text-sm flex items-center group"
                >
                  <ArrowRight className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
                  Contact
                </Link>
              </li>
              <li>
                <Link 
                  to="/login" 
                  className="text-gray-400 hover:text-white transition-colors text-sm flex items-center group"
                >
                  <ArrowRight className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
                  Connexion
                </Link>
              </li>
              <li>
                <Link 
                  to="/register" 
                  className="text-gray-400 hover:text-white transition-colors text-sm flex items-center group"
                >
                  <ArrowRight className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
                  Inscription
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-md font-semibold mb-4 pb-1 border-b border-gray-800">
              Contact
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center group">
                <div className="bg-gray-800 p-1.5 rounded-md group-hover:bg-blue-600 transition-colors mr-3">
                  <Phone className="h-4 w-4 text-gray-300" />
                </div>
                <a href="tel:+3221234567" className="text-gray-400 hover:text-white transition-colors text-sm">
                  +32 2 123 45 67
                </a>
              </li>
              <li className="flex items-center group">
                <div className="bg-gray-800 p-1.5 rounded-md group-hover:bg-blue-600 transition-colors mr-3">
                  <Mail className="h-4 w-4 text-gray-300" />
                </div>
                <a href="mailto:contact@aplanning.eu" className="text-gray-400 hover:text-white transition-colors text-sm">
                  contact@aplanning.eu
                </a>
              </li>
              <li className="flex items-start group">
                <div className="bg-gray-800 p-1.5 rounded-md group-hover:bg-blue-600 transition-colors mr-3 mt-0.5">
                  <MapPin className="h-4 w-4 text-gray-300" />
                </div>
                <span className="text-gray-400 text-sm">
                  Planification 10, <br />1000 Bruxelles, Belgique
                </span>
              </li>
              <li className="flex items-center group">
                <div className="bg-gray-800 p-1.5 rounded-md group-hover:bg-blue-600 transition-colors mr-3">
                  <Clock className="h-4 w-4 text-gray-300" />
                </div>
                <span className="text-gray-400 text-sm">Lun-Ven: 9h00-17h00</span>
              </li>
            </ul>
          </div>

          {/* Carte */}
          <div className="lg:col-span-2">
            <h3 className="text-md font-semibold mb-4 pb-1 border-b border-gray-800">
              Nous trouver
            </h3>
            <div className="rounded-md overflow-hidden h-[120px]">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2519.2271251115773!2d4.3515873!3d50.8465573!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47c3c47f4f0c2197%3A0x5b525c0cfe76c8f4!2sGrand-Place%20de%20Bruxelles!5e0!3m2!1sfr!2sbe!4v1629989045500!5m2!1sfr!2sbe" 
                width="100%" 
                height="120" 
                style={{ border: 0 }} 
                allowFullScreen 
                loading="lazy"
                title="Carte Google Maps"
              ></iframe>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-4">
            <div className="flex items-center">
              <p className="text-gray-400 text-xs text-center lg:text-left">
                © 2025 aplanning. Tous droits réservés.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              <Link to="/privacy" className="text-gray-400 hover:text-white text-xs transition-colors">
                Politique de confidentialité
              </Link>
              <Link to="/terms" className="text-gray-400 hover:text-white text-xs transition-colors">
                Conditions d'utilisation
              </Link>
              <Link to="/cookies" className="text-gray-400 hover:text-white text-xs transition-colors">
                Cookies
              </Link>
            </div>
            <button 
              onClick={scrollToTop}
              className="hidden lg:flex items-center justify-center w-8 h-8 rounded-full bg-gray-800 hover:bg-blue-600 transition-colors"
              aria-label="Retour en haut"
            >
              <ChevronUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;