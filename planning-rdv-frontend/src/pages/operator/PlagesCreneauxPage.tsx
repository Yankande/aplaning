import React from 'react';
import PlagesCreneauxManager from '../../components/operator/PlagesCreneauxManager';
import { Card, CardContent } from '@/components/ui/card';

const PlagesCreneauxPage: React.FC = () => {
  return (
    <div className="container mx-auto py-6 h-full flex flex-col">
      <div className="flex-shrink-0">
        <h1 className="text-3xl font-bold mb-6">Gestion des Plages de Créneaux</h1>
        <p className="text-gray-600 mb-6">
          Cette page vous permet de configurer vos plages horaires pour la prise de rendez-vous
          et d'associer un formulaire à remplir par le client à chaque plage.
        </p>
      </div>
      
      <Card className="flex-grow overflow-hidden flex flex-col">
        <CardContent className="pt-6 overflow-y-auto h-full">
          <PlagesCreneauxManager />
        </CardContent>
      </Card>
    </div>
  );
};

export default PlagesCreneauxPage;
