import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import i18n from '@/i18n';

/**
 * Composant permettant de changer la langue de l'application
 */
const LanguageSwitcher: React.FC = () => {
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language || 'fr');

  // Mettre à jour l'état local quand la langue change
  useEffect(() => {
    const handleLanguageChanged = (lng: string) => {
      setCurrentLanguage(lng);
    };

    i18n.on('languageChanged', handleLanguageChanged);
    
    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, []);

  const changeLanguage = (language: string) => {
    i18n.changeLanguage(language);
  };

  return (
    <div className="flex items-center space-x-0.5 sm:space-x-1 border rounded-md p-0.5 sm:p-1 bg-gray-50">
      <Button 
        variant={currentLanguage === 'fr' ? "default" : "ghost"}
        size="sm"
        className="h-7 px-1.5 sm:px-2 text-xs font-medium transition-all"
        onClick={() => changeLanguage('fr')}
        title="Français"
      >
        <span className="sm:hidden">🇫🇷</span>
        <span className="hidden sm:inline">🇫🇷 FR</span>
      </Button>
      
      <Button 
        variant={currentLanguage === 'en' ? "default" : "ghost"}
        size="sm"
        className="h-7 px-1.5 sm:px-2 text-xs font-medium transition-all"
        onClick={() => changeLanguage('en')}
        title="English"
      >
        <span className="sm:hidden">🇬🇧</span>
        <span className="hidden sm:inline">🇬🇧 EN</span>
      </Button>
    </div>
  );
};

export default LanguageSwitcher;
