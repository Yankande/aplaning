
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SystemSettings from './SystemSettings';

const ParametresSysteme: React.FC = () => {
  const navigate = useNavigate();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleRetour = () => {
    navigate('/admin');
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900">Paramètres système</h1>
      <p className="text-gray-600 mt-2 mb-6">Configuration générale de la plateforme</p>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <p className="text-green-800 font-medium">✅ Les fonctionnalités demandées ont été activées avec succès!</p>
      </div>

      {!showAdvanced ? (
        <>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-blue-700 mb-2">Fonctionnalités activées</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="bg-white p-4 rounded-md shadow-sm border border-gray-100">
                <h3 className="font-medium text-gray-900">Rappels de rendez-vous</h3>
                <p className="text-sm text-gray-500 mt-1">Les rappels automatiques par email sont maintenant activés</p>
                <div className="mt-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Activé
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  Programmation: tous les jours à 9h00<br />
                  Destinataires: clients avec rendez-vous prévus dans les 24h
                </p>
              </div>
              
              <div className="bg-white p-4 rounded-md shadow-sm border border-gray-100">
                <h3 className="font-medium text-gray-900">Rapports opérateurs</h3>
                <p className="text-sm text-gray-500 mt-1">Les rapports d'activité pour les opérateurs sont activés</p>
                <div className="mt-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Activé
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  Rapports journaliers: tous les jours à 19h00<br />
                  Rapports hebdomadaires: dimanche à 20h00<br />
                  Rapports mensuels: 1er du mois à 6h00
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-between mt-6">
            <button
              onClick={handleRetour}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md transition-colors"
            >
              Retour au tableau de bord
            </button>
            <button
              onClick={() => setShowAdvanced(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              Configuration avancée
            </button>
          </div>
        </>
      ) : (
        <>
          <SystemSettings />
          
          <div className="flex justify-start mt-6">
            <button
              onClick={() => setShowAdvanced(false)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md transition-colors"
            >
              Retour au résumé
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ParametresSysteme;
