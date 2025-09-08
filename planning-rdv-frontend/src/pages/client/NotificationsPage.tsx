import React from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

/**
 * Page de notifications temporairement désactivée
 */
const NotificationsPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-64">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">
            <Bell className="h-10 w-10 text-blue-600 mb-2 mx-auto" />
            Fonctionnalité temporairement indisponible
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-gray-600 mb-4">
            Le système de notifications est en cours de maintenance.
            Cette fonctionnalité sera disponible prochainement.
          </p>
          <Button asChild>
            <Link to="/client/dashboard">Retourner au tableau de bord</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );

};

export default NotificationsPage;

