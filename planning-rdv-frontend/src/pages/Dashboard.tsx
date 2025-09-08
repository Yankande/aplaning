import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Calendar, Clock, TrendingUp } from 'lucide-react';

const stats = [
  { title: 'Utilisateurs', value: 120, icon: Users, color: 'bg-blue-500' },
  { title: 'Rendez-vous', value: 340, icon: Calendar, color: 'bg-green-500' },
  { title: 'RDV aujourd\'hui', value: 12, icon: Clock, color: 'bg-orange-500' },
  { title: 'Rapports', value: 8, icon: TrendingUp, color: 'bg-purple-500' },
];

const Dashboard: React.FC = () => {
  return (
    <div className="p-2 sm:p-4 md:p-6 space-y-4 sm:space-y-6 overflow-x-auto">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, idx) => (
          <Card key={idx} className="overflow-hidden">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Activité récente</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 sm:space-y-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <p className="text-sm text-gray-600">Nouveau rendez-vous créé</p>
              <span className="text-xs text-gray-400 ml-auto">Il y a 5 min</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <p className="text-sm text-gray-600">Utilisateur ajouté</p>
              <span className="text-xs text-gray-400 ml-auto">Il y a 15 min</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <p className="text-sm text-gray-600">Rapport généré</p>
              <span className="text-xs text-gray-400 ml-auto">Il y a 1h</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
