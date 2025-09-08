import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Calendar, 
  Users, 
  Settings, 
  FileText, 
  BarChart3, 
  X,
  Home
} from 'lucide-react';
import { useAppSelector } from '../../store/hooks/redux';
import { cn } from '../../lib/utils';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { user } = useAppSelector((state) => state.auth);

  const navigationItems = [
    {
      name: 'Accueil',
      href: '/',
      icon: Home,
      roles: ['CLIENT', 'ADMIN', 'OPERATEUR']
    },
    {
      name: 'Mes Rendez-vous',
      href: '/rendez-vous',
      icon: Calendar,
      roles: ['CLIENT', 'ADMIN', 'OPERATEUR']
    },
    {
      name: 'Prendre RDV',
      href: '/prendre-rdv',
      icon: Calendar,
      roles: ['CLIENT', 'ADMIN', 'OPERATEUR']
    },
    {
      name: 'Rendez-vous - Clients',
      href: '/admin/rendez-vous',
      icon: Calendar,
      roles: ['ADMIN', 'OPERATEUR']
    },
    {
      name: 'Utilisateurs',
      href: '/admin/utilisateurs',
      icon: Users,
      roles: ['ADMIN']
    },
    {
      name: 'Types RDV',
      href: '/admin/types-rdv',
      icon: FileText,
      roles: ['ADMIN']
    },
    {
      name: 'Formulaires',
      href: '/admin/formulaires',
      icon: FileText,
      roles: ['ADMIN']
    },
    {
      name: 'Statistiques',
      href: '/admin/statistiques',
      icon: BarChart3,
      roles: ['ADMIN']
    },
    {
      name: 'Paramètres',
      href: '/admin/parametres',
      icon: Settings,
      roles: ['ADMIN']
    }
  ];

  const filteredNavigation = navigationItems.filter(item => 
    user?.role && item.roles.includes(user.role)
  );

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };

  return (
    <>
      {/* Overlay mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full pt-12 sm:pt-16 lg:pt-0">
          {/* Header mobile close button */}
          <div className="flex items-center justify-between p-2 sm:p-4 lg:hidden">
            <span className="text-base sm:text-lg font-semibold">Navigation</span>
            <button
              onClick={onClose}
              className="p-2 rounded-md text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-2 sm:px-4 pb-2 sm:pb-4 space-y-1">
            {filteredNavigation.map((item) => {
              const Icon = item.icon;
              const isActive = isActivePath(item.href);
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={onClose}
                  className={cn(
                    "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    isActive
                      ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  <Icon 
                    className={cn(
                      "mr-3 h-5 w-5 flex-shrink-0",
                      isActive ? "text-blue-700" : "text-gray-400 group-hover:text-gray-600"
                    )} 
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User info */}
          {user && (
            <div className="p-2 sm:p-4 border-t border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
                    <span className="text-sm font-medium text-white">
                      {user.prenom?.charAt(0) || user.email.charAt(0)}
                    </span>
                  </div>
                </div>
                <div className="ml-2 sm:ml-3">
                  <p className="text-sm font-medium text-gray-700">
                    {user.prenom} {user.nom}
                  </p>
                  <p className="text-xs text-gray-500">{user.role}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
