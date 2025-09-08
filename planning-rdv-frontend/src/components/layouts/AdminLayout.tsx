import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/redux';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { authService } from '@/services/auth.service';
import { 
  LayoutDashboard, 
  FileText, 
  BarChart3, 
  Settings, 
  LogOut,
  Menu,
  X,
  Bell,
  Users,
  Activity,
  CreditCard
} from 'lucide-react';
import { toast, useMediaQuery } from '@/hooks';

const AdminLayout: React.FC = () => {
  const { isAuthenticated, user, token } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Vérifier si l'utilisateur est admin
  useEffect(() => {
    if (isAuthenticated && user && user.role !== 'ADMIN') {
      toast({
        title: "Accès refusé",
        description: "Vous n'avez pas les droits d'administration",
        variant: "destructive"
      });
    }
  }, [isAuthenticated, user]);

  // Gérer l'état de la sidebar selon la taille d'écran
  useEffect(() => {
    const handleSidebarState = () => {
      if (isMobile) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    handleSidebarState();
    
    // Événement pour détecter les changements de taille d'écran
    window.addEventListener('resize', handleSidebarState);
    
    return () => {
      window.removeEventListener('resize', handleSidebarState);
    };
  }, [isMobile]);

  // Fermer la navigation mobile lors du changement de page
  useEffect(() => {
    setIsMobileNavOpen(false);
  }, [location.pathname]);

  // Rediriger si pas connecté
  if (!isAuthenticated || !token) {
    return <Navigate to="/login" replace />;
  }

  // Rediriger si pas admin
  if (user && user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  const navigation = [
    {
      name: 'Vue d\'ensemble',
      href: '/admin',
      icon: LayoutDashboard,
      current: location.pathname === '/admin'
    },
    // Types de RDV et Formulaires sont réservés aux opérateurs
    {
      name: 'Utilisateurs',
      href: '/admin/utilisateurs',
      icon: Users,
      current: location.pathname.includes('/utilisateurs')
    },
    {
      name: 'Abonnements',
      href: '/admin/abonnements',
      icon: CreditCard,
      current: location.pathname.includes('/abonnements')
    },
    {
      name: 'Logs & Rapports',
      href: '/admin/logs',
      icon: FileText,
      current: location.pathname.includes('/logs')
    },
    {
      name: 'Surveillance',
      href: '/admin/surveillance',
      icon: Activity,
      current: location.pathname.includes('/surveillance')
    },
    {
      name: 'Maintenance',
      href: '/admin/maintenance',
      icon: Settings,
      current: location.pathname.includes('/maintenance')
    },
    {
      name: 'Analytics',
      href: '/admin/statistiques',
      icon: BarChart3,
      current: location.pathname.includes('/statistiques')
    },
    {
      name: 'Paramètres',
      href: '/admin/parametres',
      icon: Settings,
      current: location.pathname.includes('/parametres')
    }
  ];

  const handleLogout = async () => {
    await authService.logout();
    window.location.href = '/login';
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50">
      {/* Sidebar - Desktop version */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out",
        sidebarOpen ? "translate-x-0" : "-translate-x-full",
        "hidden md:block"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b">
            <div className="flex items-center">
              <img 
                src="/logoapln.png" 
                alt="Aplanning Logo" 
                className="h-8 w-auto" 
              />
              <span className="ml-2 text-xl font-bold text-gray-900">Admin</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="text-gray-500 hidden">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                    item.current
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  )}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User menu */}
          <div className="p-4 border-t">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-gray-700">
                  {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
                </span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{user?.prenom} {user?.nom}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Overlay */}
      {isMobileNavOpen && (
        <div 
          className="fixed inset-0 bg-gray-800 bg-opacity-75 z-40 md:hidden"
          onClick={() => setIsMobileNavOpen(false)}
        />
      )}

      {/* Mobile Navigation Menu */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out md:hidden",
        isMobileNavOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Mobile Logo & Close */}
          <div className="flex items-center justify-between h-16 px-4 border-b">
            <div className="flex items-center">
              <img 
                src="/logoapln.png" 
                alt="Aplanning Logo" 
                className="h-8 w-auto" 
              />
              <span className="ml-2 text-xl font-bold text-gray-900">Admin</span>
            </div>
            <button 
              onClick={() => setIsMobileNavOpen(false)} 
              className="p-2 rounded-md text-gray-500 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors",
                    item.current
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  )}
                  onClick={() => setIsMobileNavOpen(false)}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Mobile User Menu */}
          <div className="p-4 border-t">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-gray-700">
                  {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
                </span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{user?.prenom} {user?.nom}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className={cn(
        "flex flex-col w-full transition-all duration-300 ease-in-out",
        sidebarOpen ? "md:ml-64" : "ml-0"
      )}>
        {/* Top bar */}
        <header className="sticky top-0 z-10 bg-white shadow-sm border-b h-16 flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileNavOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            
            <div className="md:hidden text-lg font-semibold text-gray-900">
              Admin Panel
            </div>
          </div>

          <div className="flex items-center space-x-2 md:space-x-4">
            <Button variant="ghost" size="icon">
              <Bell className="w-5 h-5" />
            </Button>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-gray-700">
                    {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-700 hidden md:inline">
                  {user?.prenom} {user?.nom}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 h-[calc(100vh-64px)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
