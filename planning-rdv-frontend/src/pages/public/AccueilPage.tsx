import React from 'react';
import { Calendar, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const AccueilPage: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 px-4 py-12">
    <div className="flex flex-col items-center text-center">
      <Calendar className="h-16 w-16 text-blue-600 mb-4" />
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Bienvenue sur APlanning</h1>
      <p className="text-lg text-gray-700 mb-6 max-w-xl">
        Simplifiez la gestion de vos rendez-vous et offrez à vos clients une expérience moderne et intuitive.
      </p>
      <Button size="lg" className="bg-blue-600 text-white px-6 py-3 flex items-center gap-2">
        Démarrer maintenant <ArrowRight className="h-5 w-5" />
      </Button>
    </div>
  </div>
);

export default AccueilPage;
