import axios from 'axios';

// URL de base de l'API
const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? 'https://api.aplanning.eu/api'
  : 'http://localhost:5000/api';

const apiService = {
  /**
   * Enregistre une nouvelle adresse email pour la newsletter
   * @param {string} email - L'adresse email à enregistrer
   * @returns {Promise} - La promesse de la requête
   */
  subscribeEmail: async (email) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/subscribe`, { email });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'inscription à la newsletter:', error);
      throw error;
    }
  }
};

export default apiService;
