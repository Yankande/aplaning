// Test d'import pour vérifier que tous les composants sont bien configurés
import React from 'react';
import ModalCreerCreneaux from './components/rdv/ModalCreerCreneaux';
import ModalNouveauRdv from './components/rdv/ModalNouveauRdv';
import PlanningOperateur from './pages/operator/PlanningOperateur';

// Ce fichier sert juste à tester que tous les imports fonctionnent
const TestComponents: React.FC = () => {
  return (
    <div>
      {/* Ces composants ne seront pas rendus, c'est juste pour tester les imports */}
      {false && (
        <>
          <ModalCreerCreneaux 
            isOpen={false} 
            onClose={() => {}} 
            onSave={() => {}} 
          />
          <ModalNouveauRdv 
            isOpen={false} 
            onClose={() => {}} 
            onSave={() => {}} 
          />
          <PlanningOperateur />
        </>
      )}
      <p>Tests d'imports réussis !</p>
    </div>
  );
};

export default TestComponents;
