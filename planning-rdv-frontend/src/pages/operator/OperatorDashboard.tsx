import { useState, useEffect } from 'react';
import apiService from '@/services/api.service';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, Users, List } from 'lucide-react';
import { useNavigate } from 'react-router-dom';



const OperatorDashboard: React.FC = () => {
  const [activeMenu, setActiveMenu] = useState<'dashboard' | 'rdv' | 'gestionRdvClients'>('dashboard');
  const [stats, setStats] = useState({ clients: 0, rdv: 0, rdvAujourdhui: 0 });
  const [rdvsToday, setRdvsToday] = useState<any[]>([]);
  const [rdvsNext, setRdvsNext] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Récupère les clients
        const clientsRes = await apiService.getOperatorClients();
        const clients = (clientsRes as any)?.data || [];
        // Récupère les RDV
        const rdvRes = await apiService.getRendezVous();
        const rdvsData = (rdvRes as any)?.data || [];
        // RDV du jour
        const today = new Date().toISOString().split('T')[0];
        const rdvsTodayList = rdvsData.filter((rdv: any) => rdv.dateHeure?.startsWith(today));
        setRdvsToday(rdvsTodayList);
        // Prochains RDV (après aujourd'hui)
        const rdvsNextList = rdvsData.filter((rdv: any) => rdv.dateHeure && rdv.dateHeure > today);
        setRdvsNext(rdvsNextList.slice(0, 3));
        setStats({
          clients: clients.length,
          rdv: rdvsData.length,
          rdvAujourdhui: rdvsTodayList.length
        });
      } catch (err) {
        setStats({ clients: 0, rdv: 0, rdvAujourdhui: 0 });
        setRdvsToday([]);
        setRdvsNext([]);
      }
    };
    fetchStats();
  }, []);

  return (
  <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
  <aside className="w-56 bg-white border-r flex flex-col py-6 px-2 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-6">Menu</h2>
        <nav className="flex flex-col gap-2">
          <button
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-blue-100 ${activeMenu === 'dashboard' ? 'bg-blue-100 font-bold' : ''}`}
            onClick={() => setActiveMenu('dashboard')}
          >
            <List className="w-5 h-5" /> Tableau de bord
          </button>
          {/* Le menu RDV clients est supprimé */}
          <button
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-green-100 ${activeMenu === 'gestionRdvClients' ? 'bg-green-100 font-bold' : ''}`}
            onClick={() => setActiveMenu('gestionRdvClients')}
          >
            <List className="w-5 h-5" /> Gestion RDV clients
          </button>
          <button
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-purple-100`}
            onClick={() => navigate('/operateur/clients')}
          >
            <Users className="w-5 h-5" /> Gérer les clients
          </button>
        </nav>
      </aside>

      {/* Main content */}
  <main className="min-h-screen bg-gray-50 overflow-x-auto">
    {activeMenu === 'dashboard' && (
      <div className="min-h-screen bg-gray-50 overflow-x-auto" style={{ padding: 20, margin: 10 }}>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
            <p className="text-gray-600">Vue d'ensemble de votre activité</p>
          </div>
          <div className="flex space-x-3">
            <button 
              onClick={() => navigate('/operateur/planning')}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2">
              <Calendar className="h-4 w-4 mr-2" /> Nouveau RDV
            </button>
            <button className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2">
              <List className="h-4 w-4 mr-2" /> Rapports
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="rounded-xl border bg-card text-card-foreground shadow">
            <CardContent className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="tracking-tight text-sm font-medium">RDV Aujourd'hui</div>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardContent>
            <CardContent className="p-6 pt-0">
              <div className="text-2xl font-bold">{stats.rdvAujourdhui}</div>
              <p className="text-xs text-muted-foreground">+2 par rapport à hier</p>
            </CardContent>
          </Card>
          {/* Card RDV Cette Semaine supprimée (mock) */}
          <Card className="rounded-xl border bg-card text-card-foreground shadow">
            <CardContent className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="tracking-tight text-sm font-medium">Clients Total</div>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardContent>
            <CardContent className="p-6 pt-0">
              <div className="text-2xl font-bold">{stats.clients}</div>
              <p className="text-xs text-muted-foreground">+5 nouveaux cette semaine</p>
            </CardContent>
          </Card>
          {/* Card Taux d'Occupation supprimée (mock) */}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="rounded-xl border bg-card text-card-foreground shadow">
            <CardContent className="flex flex-col space-y-1.5 p-6">
              <div className="font-semibold leading-none tracking-tight flex items-center">
                <List className="h-5 w-5 mr-2" /> Rendez-vous d'aujourd'hui
              </div>
            </CardContent>
            <CardContent className="p-6 pt-0">
              <div className="space-y-4">
                {/* Ici, afficher la liste des RDV du jour si besoin */}
                {rdvsToday.length === 0 ? (
                  <div className="text-gray-400 text-sm">Aucun RDV aujourd'hui</div>
                ) : rdvsToday.map((rdv, idx) => (
                  <div key={rdv._id || idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      <div>
                        <p className="font-medium">{rdv.informationsClient?.nom} {rdv.informationsClient?.prenom}</p>
                        <p className="text-sm text-gray-600">{rdv.typeRendezVous?.nom || rdv.typeRendezVous}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">{rdv.dateHeure?.slice(11,16)}</span>
                      <span className="h-4 w-4 text-green-500">✔️</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-xl border bg-card text-card-foreground shadow">
            <CardContent className="flex flex-col space-y-1.5 p-6">
              <div className="font-semibold leading-none tracking-tight flex items-center">
                <Calendar className="h-5 w-5 mr-2" /> Prochains rendez-vous
              </div>
            </CardContent>
            <CardContent className="p-6 pt-0">
              <div className="space-y-4">
                {/* Ici, afficher la liste des prochains RDV si besoin */}
                {rdvsNext.length === 0 ? (
                  <div className="text-gray-400 text-sm">Aucun prochain RDV</div>
                ) : rdvsNext.map((rdv, idx) => (
                  <div key={rdv._id || idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      <div>
                        <p className="font-medium">{rdv.informationsClient?.nom} {rdv.informationsClient?.prenom}</p>
                        <p className="text-sm text-gray-600">{rdv.typeRendezVous?.nom || rdv.typeRendezVous}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="text-right">
                        <p className="text-sm font-medium">{rdv.dateHeure?.slice(8,10)}/{rdv.dateHeure?.slice(5,7)}</p>
                        <p className="text-xs text-gray-600">{rdv.dateHeure?.slice(11,16)}</p>
                      </div>
                      <span className="h-4 w-4 text-green-500">✔️</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-xl border bg-card text-card-foreground shadow">
            <CardContent className="flex flex-col space-y-1.5 p-6">
              <div className="font-semibold leading-none tracking-tight">Actions rapides</div>
            </CardContent>
            <CardContent className="p-6 pt-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button 
                  onClick={() => navigate('/operateur/planning')} 
                  className="items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground px-4 py-2 h-20 flex flex-col">
                  <Calendar className="h-6 w-6 mb-2" /> Gérer le planning
                </button>
                <button 
                  onClick={() => navigate('/operateur/clients')}
                  className="items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground px-4 py-2 h-20 flex flex-col">
                  <Users className="h-6 w-6 mb-2" /> Voir les clients
                </button>
                <button className="items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground px-4 py-2 h-20 flex flex-col">
                  <List className="h-6 w-6 mb-2" /> Statistiques détaillées
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )}
  {/* La vue RDV clients est supprimée */}
        {activeMenu === 'gestionRdvClients' && (
          <div>
            <h2 className="text-xl font-bold mb-4">Gestion de la liste des RDV clients</h2>
            {/* Tableau filtré des RDV clients */}
            <div className="mb-4 flex gap-2">
              <input type="text" placeholder="Filtrer par client..." className="border px-2 py-1 rounded" />
              <select className="border px-2 py-1 rounded">
                <option value="">Tous les statuts</option>
                <option value="CONFIRME">Confirmé</option>
                <option value="ANNULE">Annulé</option>
                <option value="EN_ATTENTE">En attente</option>
              </select>
              <button className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600">Exporter Excel</button>
            </div>
            {/* Tableau des RDV - à remplacer par un vrai composant/tableau */}
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border">
                <thead>
                  <tr>
                    <th className="border px-2 py-1">Client</th>
                    <th className="border px-2 py-1">Date</th>
                    <th className="border px-2 py-1">Statut</th>
                    <th className="border px-2 py-1">Opérations</th>
                  </tr>
                </thead>
                <tbody>
                  {rdvsToday.concat(rdvsNext).length === 0 ? (
                    <tr>
                      <td className="border px-2 py-1 text-gray-400" colSpan={4}>Aucun RDV associé</td>
                    </tr>
                  ) : (
                    rdvsToday.concat(rdvsNext).map((rdv: any, idx: number) => (
                      <tr key={rdv._id || idx}>
                        <td className="border px-2 py-1">{rdv.informationsClient?.nom} {rdv.informationsClient?.prenom}</td>
                        <td className="border px-2 py-1">{rdv.dateHeure?.replace('T', ' ').slice(0, 16)}</td>
                        <td className="border px-2 py-1">{rdv.statut || 'Confirmé'}</td>
                        <td className="border px-2 py-1">
                          <button className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">Annuler</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default OperatorDashboard;
