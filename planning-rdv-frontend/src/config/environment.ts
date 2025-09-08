// Configuration des URLs selon l'environnement
export const config = {
  // URLs de base
  API_BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  APP_BASE_URL: import.meta.env.VITE_APP_URL || 'http://localhost:5173',
  
  // URLs complètes
  get API_URL() {
    return this.API_BASE_URL;
  },
  
  get HEALTH_URL() {
    return `${this.API_BASE_URL}/health`;
  },
  
  get SWAGGER_URL() {
    return `${this.API_BASE_URL}/api-docs`;
  },
  
  // Configuration pour production avec aplanning.eu
  production: {
    API_BASE_URL: 'https://api.aplanning.eu',
    APP_BASE_URL: 'https://api.aplanning.eu',
    OPERATOR_URL: 'https://operator.aplanning.eu',
    ADMIN_URL: 'https://admin.aplanning.eu',
  },
  
  // Configuration pour staging
  staging: {
    API_BASE_URL: 'https://api-staging.aplanning.eu',
    APP_BASE_URL: 'https://staging.aplanning.eu',
  }
};

// Helper pour obtenir la configuration selon l'environnement
export const getConfig = () => {
  const env = import.meta.env.MODE;
  if (env === 'production') {
    return {
      ...config,
      ...config.production,
      API_BASE_URL: import.meta.env.VITE_API_URL || config.production.API_BASE_URL,
      APP_BASE_URL: import.meta.env.VITE_APP_URL || config.production.APP_BASE_URL,
    };
  }
  if (env === 'staging') {
    return {
      ...config,
      ...config.staging,
      API_BASE_URL: import.meta.env.VITE_API_URL || config.staging.API_BASE_URL,
      APP_BASE_URL: import.meta.env.VITE_APP_URL || config.staging.APP_BASE_URL,
    };
  }
  // dev/local
  return {
    ...config,
    API_BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    APP_BASE_URL: import.meta.env.VITE_APP_URL || 'http://localhost:3000',
  };
};

export default getConfig();
