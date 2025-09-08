import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://api.aplanning.eu/api'
  : 'http://localhost:5000/api';

const ADMIN_TOKEN = 'aplanning-secret-2025'; // Même token que dans le backend

function NewsletterSubscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSubscribers = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/newsletter/subscribers/${ADMIN_TOKEN}`);
        setSubscribers(response.data.subscribers);
        setLoading(false);
      } catch (err) {
        setError('Erreur lors du chargement des abonnés');
        setLoading(false);
      }
    };

    fetchSubscribers();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Chargement...</h1>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-red-600 mb-4">{error}</h1>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Liste des abonnés à la newsletter</h1>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-4">
            <span className="text-gray-600 font-medium">
              Total des abonnés: {subscribers.length}
            </span>
          </div>
          <div>
            {subscribers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Aucun abonné à la newsletter pour le moment.
              </div>
            ) : (
              <div className="space-y-4">
                {subscribers.map((subscriber, index) => (
                  <div 
                    key={subscriber.email}
                    className={`p-4 ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-gray-800">{subscriber.email}</span>
                      <span className="text-sm text-gray-500">
                        {new Date(subscriber.createdAt).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default NewsletterSubscribers;
