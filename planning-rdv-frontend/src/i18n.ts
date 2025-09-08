import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import Backend from "i18next-http-backend";

i18n
  // Chargement des traductions via le backend HTTP
  .use(Backend)
  // Détection automatique de la langue du navigateur
  .use(LanguageDetector)
  // Intégration avec React
  .use(initReactI18next)
  .init({
    fallbackLng: "fr",
    debug: false,
    defaultNS: "common",
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"]
    },
    interpolation: {
      escapeValue: false
    },
    resources: {
      fr: {
        common: {
          welcome: "Bienvenue",
          logout: "Déconnexion",
          login: "Connexion"
        }
      },
      en: {
        common: {
          welcome: "Welcome",
          logout: "Logout",
          login: "Login"
        }
      }
    }
  });

export default i18n;
