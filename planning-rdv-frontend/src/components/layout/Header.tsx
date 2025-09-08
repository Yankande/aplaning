import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../store/hooks/redux';
import { logout } from '../../store/slices/authSlice';
import { Calendar, User, LogOut, Settings, Menu, Phone, Mail, MapPin } from 'lucide-react';
import NotificationCenter from '../notifications/NotificationCenter';
import { useNotificationContext } from '../../contexts/NotificationContext';

interface HeaderProps {
  onMenuToggle: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const notificationContext = useNotificationContext();
  
  const handleLogout = () => {
  dispatch(logout());
  window.location.href = '/login';
  };

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };

  // Types disponibles pour le header
  type HeaderType = 'landing' | 'operator-client' | 'operator-dashboard' | 'admin';
  
  // Déterminer le type de header selon la route
  const getHeaderType = (): HeaderType => {
    // Pages publiques (landing page style)
    const publicPages = ['/', '/register', '/login', '/demo', '/contact', '/about', '/services'];
    if (publicPages.includes(location.pathname) || location.pathname.startsWith('/services')) return 'landing';
    
    if (location.pathname === '/client') return 'operator-client';
    if (location.pathname.startsWith('/operator')) return 'operator-dashboard';
    if (location.pathname.startsWith('/admin')) return 'admin';
    return 'landing'; // Par défaut, on utilise le style landing pour éviter des menus inappropriés
  };

  const headerType = getHeaderType();

  // Header pour la page vitrine (Landing)
  if (headerType === 'landing') {
    return (
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center h-auto sm:h-16 gap-2 sm:gap-0">
            {/* Logo aplanning */}
            <Link to="/" className="flex items-center space-x-2">
              <img 
                src="/logoapln.png" 
                alt="aplanning logo" 
                className="h-20 w-auto"
              />
              {/* <div>
                <h1 className="text-xl font-bold text-gray-900">aplanning</h1>
                <p className="text-xs text-gray-500">Solution de Gestion Form</p>
              </div> */}
            </Link>

            {/* Navigation landing */}
            <nav className="hidden sm:flex flex-wrap space-x-4 sm:space-x-8">
              <Link to="/" className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200">
                Accueil
              </Link>
              <Link to="/services" className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200">
                Nos services
              </Link>
              <Link to="/about" className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200">
                À propos
              </Link>
              <Link to="/contact" className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200">
                Contact
              </Link>
            </nav>

            {/* CTA */}
            <div className="flex items-center space-x-4">
              {!isAuthenticated ? (
                <>
                 
                  <Link
                    to="/login"
                    className="text-sm font-medium text-gray-700 hover:text-primary-600"
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary text-sm"
                  >
                    Inscription
                  </Link>
                </>
              ) : (
                <Link
                  to="/login"
                  className="btn-primary text-sm"
                >
                  Mon espace
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>
    );
  }

  // Header pour page client opérateur
  if (headerType === 'operator-client') {
    return (
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Branding opérateur */}
            <div className="flex items-center space-x-3">
              <div className="bg-primary-600 text-white p-2 rounded-lg">
                <Calendar className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Centre Médical Espoir</h1>
                <p className="text-xs text-gray-500">Médecine générale & spécialisée</p>
              </div>
            </div>

            {/* Informations contact */}
            <div className="hidden md:flex items-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Phone className="h-4 w-4" />
                <span>01 23 45 67 89</span>
              </div>
              <div className="flex items-center space-x-1">
                <Mail className="h-4 w-4" />
                <span>contact@centre-espoir.fr</span>
              </div>
              <div className="flex items-center space-x-1">
                <MapPin className="h-4 w-4" />
                <span>Paris 15ème</span>
              </div>
            </div>

            {/* Actions client */}
            <div className="flex items-center space-x-4">
              <Link
                to="/reservation"
                className="btn-primary text-sm"
              >
                Prendre RDV
              </Link>
            </div>
          </div>
        </div>
      </header>
    );
  }

  // Header par défaut (dashboard, admin, etc.)
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo et titre */}
          <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4">
            <button
              onClick={onMenuToggle}
              className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
            >
              <Menu className="h-6 w-6" />
            </button>
            
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-primary-600 text-white p-2 rounded-lg">
                <Calendar className="h-6 w-6" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold text-gray-900">
                  {headerType === 'admin' ? 'Administration' : 
                   headerType === 'operator-dashboard' ? 'Dashboard Opérateur' : 
                   headerType === 'operator-client' ? 'Espace Client' : 
                   'aplanning'}
                </h1>
                <p className="text-xs text-gray-500">
                  {headerType === 'admin' ? 'Gestion plateforme' : 
                   headerType === 'operator-dashboard' ? 'Gestion des rendez-vous' : 
                   headerType === 'operator-client' ? 'Accès client' : 
                   'Solution de gestion RDV'}
                </p>
              </div>
            </Link>
          </div>

          {/* Navigation principale (desktop) */}
          {(['landing', 'operator-client'].includes(headerType)) ? (
            <nav className="hidden md:flex space-x-8">
              <Link
                to="/"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActivePath('/')
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                }`}
              >
                Accueil
              </Link>
              
              <Link
                to="/services"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActivePath('/services')
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                }`}
              >
                Nos services
              </Link>
              
              <Link
                to="/about"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActivePath('/about')
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                }`}
              >
                À propos
              </Link>
              
              <Link
                to="/contact"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActivePath('/contact')
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                }`}
              >
                Contact
              </Link>
            </nav>
          ) : (
            isAuthenticated && (
              <nav className="hidden md:flex space-x-8">
                {headerType === 'admin' ? (
                  <>
                    <Link
                      to="/admin"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActivePath('/admin')
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      Tableau de bord
                    </Link>
                    
                    <Link
                      to="/admin/types-rdv"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActivePath('/admin/types-rdv')
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      Types de RDV
                    </Link>
                    
                    <Link
                      to="/admin/operateurs"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActivePath('/admin/operateurs')
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      Opérateurs
                    </Link>
                  </>
                ) : headerType === 'operator-dashboard' ? (
                  <>
                    <Link
                      to="/operator/dashboard"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActivePath('/operator/dashboard')
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      Tableau de bord
                    </Link>
                    
                    <Link
                      to="/operator/rdv"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActivePath('/operator/rdv')
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      Mes RDV
                    </Link>
                    
                    <Link
                      to="/operator/clients"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActivePath('/operator/clients')
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      Clients
                    </Link>
                    
                    <Link
                      to="/operator/settings"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActivePath('/operator/settings')
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      Paramètres
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/dashboard"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActivePath('/dashboard')
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      Tableau de bord
                    </Link>
                    
                    <Link
                      to="/rdv"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActivePath('/rdv')
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      Mes Rendez-vous
                    </Link>
                    
                    <Link
                      to="/reservation"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActivePath('/reservation')
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      Nouveau RDV
                    </Link>
                  </>
                )}
              </nav>
            )
          )}

          {/* Actions utilisateur */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                {/* Notifications - composant intégré */}
                <NotificationCenter
                  notifications={notificationContext.notifications}
                  onMarkAsRead={notificationContext.markAsRead}
                  onMarkAllAsRead={notificationContext.markAllAsRead}
                  onDeleteNotification={notificationContext.deleteNotification}
                />

                {/* Menu utilisateur */}
                <div className="relative group">
                  <button className="flex items-center space-x-2 p-2 rounded-md text-gray-700 hover:bg-gray-50">
                    <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary-600" />
                    </div>
                    <span className="hidden sm:block text-sm font-medium">
                      {user?.prenom} {user?.nom}
                    </span>
                  </button>

                  {/* Dropdown menu */}
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <Link
                      to="/profile"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <User className="mr-3 h-4 w-4" />
                      Mon profil
                    </Link>
                    
                    <Link
                      to="/settings"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Settings className="mr-3 h-4 w-4" />
                      Paramètres
                    </Link>
                    
                    <hr className="my-1" />
                    
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <LogOut className="mr-3 h-4 w-4" />
                      Déconnexion
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-700 hover:text-primary-600"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="btn-primary text-sm"
                >
                  Inscription
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
