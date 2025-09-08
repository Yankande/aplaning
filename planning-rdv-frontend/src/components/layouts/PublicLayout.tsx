import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { UserCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '../layout/Header';
import Footer from '../layout/Footer';

const PublicLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showProBanner, setShowProBanner] = useState(true);
  const location = useLocation();

  // Ne pas afficher le bandeau sur les pages de connexion
  const hideProBanner = location.pathname.includes('/login') || location.pathname.includes('/register');

  return (
    <div className="fixed inset-0 min-h-screen w-full h-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 overflow-x-hidden flex flex-col">
      {/* Bandeau professionnel */}
      {showProBanner && !hideProBanner && (
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 px-4 relative">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <UserCheck className="h-5 w-5" />
              <span className="text-sm font-medium">
                Professionnel ? Accédez à votre espace de gestion
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/operateur/login">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20 text-xs">
                  Se connecter
                </Button>
              </Link>
              <button 
                onClick={() => setShowProBanner(false)}
                className="text-white hover:bg-white/20 p-1 rounded"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header adaptatif (masqué sur /login et /register) */}
      {!(location.pathname.includes('/login') || location.pathname.includes('/register')) && (
        <Header onMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
      )}

      {/* Contenu principal */}
      <main className="flex-1 w-full flex flex-col">
        <Outlet />
      </main>

      {/* Footer adaptatif (masqué sur /login et /register) */}
      {!(location.pathname.includes('/login') || location.pathname.includes('/register')) && <Footer />}
    </div>
  );
};

export default PublicLayout;
