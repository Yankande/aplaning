import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/redux';
import { authService } from '@/services/auth.service';
import LanguageSwitcher from '@/components/ui/language-switcher';
import { useMediaQuery } from '@/hooks';
import { 
  Calendar, 
  Users, 
  Settings, 
  FileText, 
  BarChart3, 
  Clock, 
  FormInput,
  Menu,
  X,
  LogOut,
  Bell,
  Search,
  Tags,
  List,
  Link as LinkIcon,
  // CreditCard - Temporairement non utilisé
} from 'lucide-react';

const OperatorLayout: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobile = useMediaQuery('(max-width: 768px)');

  // Fermer automatiquement la sidebar sur mobile lors du changement de page
  React.useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  // Fonction de déconnexion
  const handleLogout = async () => {
    try {
      await authService.logout();
      window.location.href = '/login';
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  const navigation = [
    {
      name: 'Dashboard',
      href: '/operateur/dashboard',
      icon: BarChart3,
      current: location.pathname === '/operateur/dashboard'
    },
    // {
    //   name: 'Mon Profil',
    //   href: '/operateur/profil',
    //   icon: User,
    //   current: location.pathname === '/operateur/profil'
    // },
    {
      name: 'Planning',
      href: '/operateur/planning',
      icon: Calendar,
      current: location.pathname.startsWith('/operateur/planning')
    },
    {
      name: 'Plages créneaux',
      href: '/operateur/plages-creneaux',
      icon: Clock,
      current: location.pathname.startsWith('/operateur/plages-creneaux') || location.pathname.startsWith('/operateur/creneaux')
    },
    {
      name: 'Types créneaux',
      href: '/operateur/types-creneaux',
      icon: Tags,
      current: location.pathname.startsWith('/operateur/types-creneaux')
    },
    {
      name: 'Formulaires',
      href: '/operateur/formulaires',
      icon: FormInput,
      current: location.pathname.startsWith('/operateur/formulaires')
    },
    {
      name: 'Clients',
      href: '/operateur/clients',
      icon: Users,
      current: location.pathname.startsWith('/operateur/clients')
    },
    {
      name: 'Liens partagés',
      href: '/operateur/liens-partage',
      icon: LinkIcon,
      current: location.pathname.startsWith('/operateur/liens-partage')
    },
    {
      name: 'Rendez-vous clients',
      href: '/operateur/gestion-rdv-clients',
      icon: List,
      current: location.pathname.startsWith('/operateur/gestion-rdv-clients')
    },
    /* Menu d'abonnement temporairement masqué
    {
      name: 'Abonnement',
      href: '/operateur/abonnement',
      icon: CreditCard,
      current: location.pathname.startsWith('/operateur/abonnement')
    },
    */
    {
      name: 'Rapports',
      href: '/operateur/rapports',
      icon: FileText,
      current: location.pathname.startsWith('/operateur/rapports')
    },
    {
      name: 'Configuration',
      href: '/operateur/configuration',
      icon: Settings,
      current: location.pathname.startsWith('/operateur/configuration')
    }
  ];

  return (
    <div className="fixed inset-0 min-h-screen w-full h-full bg-gray-50 flex overflow-hidden">
      {/* Sidebar - optimisé pour mobile/tablette/desktop avec hauteur max fixée */}
      <div className={`fixed inset-y-0 left-0 z-50 w-[85vw] sm:w-[320px] md:w-80 lg:w-64 bg-white shadow-lg transform ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:relative lg:flex lg:flex-col h-full flex flex-col`}>
        
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 sm:px-6 bg-blue-600 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <img 
              src="/logoapln.png" 
              alt="Aplanning Logo" 
              className="h-8 w-auto"
            />
            <span className="text-lg sm:text-xl font-bold text-white">Opérateur</span>
          </div>
          <button
            type="button"
            className="text-blue-200 hover:text-white lg:hidden p-2 rounded-full hover:bg-blue-700/50"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation - optimisée avec scrolling pour les menus longs */}
        <nav className="flex-1 mt-4 sm:mt-6 md:mt-8 px-3 sm:px-4 pb-4 overflow-y-auto max-h-[calc(100vh-8rem)]">
          <ul className="space-y-1 sm:space-y-1.5">
            {navigation.map((item) => (
              <li key={item.name}>
                <Link
                  to={item.href}
                  className={`flex items-center px-3 sm:px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    item.current
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700 shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                  onClick={() => setSidebarOpen(false)}
                  aria-current={item.current ? 'page' : undefined}
                >
                  <item.icon className={`mr-2.5 h-5 w-5 flex-shrink-0 ${
                    item.current ? 'text-blue-700' : 'text-gray-400'
                  }`} />
                  <span className="truncate">{item.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Déconnexion */}
        <div className="flex-shrink-0 p-4 border-t mt-auto">
          <button 
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
          >
            <LogOut className="mr-3 h-5 w-5 text-gray-400" />
            Déconnexion
          </button>
        </div>
      </div>

      {/* Overlay pour mobile - amélioré avec animation */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-900 bg-opacity-60 z-40 lg:hidden animate-fadeIn"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header - responsive optimisé */}
        <header className="bg-white shadow-sm border-b border-gray-200 flex-shrink-0 sticky top-0 z-10">
          <div className="flex justify-between items-center px-3 sm:px-6 lg:px-8 h-14 sm:h-16">
            <div className="flex items-center">
              <button
                type="button"
                className="p-2 text-gray-500 hover:text-gray-600 hover:bg-gray-100 rounded-md lg:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="Ouvrir le menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="lg:hidden ml-2">
                <h1 className="text-base sm:text-xl font-semibold text-gray-900">Aplanning</h1>
              </div>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
              {/* Barre de recherche - responsive */}
              <div className="hidden md:block">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm w-40 lg:w-64"
                  />
                </div>
              </div>

              {/* Bouton recherche mobile */}
              <button className="md:hidden p-2 text-gray-500 hover:text-gray-600 hover:bg-gray-100 rounded-full" aria-label="Rechercher">
                <Search className="h-5 w-5" />
              </button>

              {/* Notifications - plus accessible */}
              <button className="relative p-2 text-gray-500 hover:text-gray-600 hover:bg-gray-100 rounded-full" aria-label="Notifications">
                <Bell className="h-5 w-5" />
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">3</span>
              </button>

              {/* Sélecteur de langue - plus compact sur mobile */}
              <div className="hidden xs:block">
                <LanguageSwitcher />
              </div>

              {/* Profil utilisateur - adapté mobile */}
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-gray-900 line-clamp-1">
                    {user?.prenom} {user?.nom}
                  </p>
                  <p className="text-xs text-gray-500">{user?.role}</p>
                </div>
                <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-medium text-white">
                    {user?.prenom?.[0]}{user?.nom?.[0]}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Zone de contenu principal - optimisée pour scrolling et espacement */}
        <main className="flex-1 overflow-y-auto bg-gray-50 pb-16 sm:pb-8">
          <div className="p-3 sm:p-4 md:p-6 max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default OperatorLayout;
