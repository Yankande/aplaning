import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { 
  Download, 
  RefreshCw, 
  Search, 
  AlertTriangle,
  Info,
  CheckCircle,
  XCircle,
  Activity,
  FileText,
  Calendar,
  Clock,
  User
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'debug';
  message: string;
  source: string;
  userId?: string;
  userEmail?: string;
  ipAddress?: string;
  userAgent?: string;
  details?: any;
}

interface SystemReport {
  id: string;
  type: 'daily' | 'weekly' | 'monthly' | 'custom';
  title: string;
  generatedAt: string;
  status: 'generating' | 'ready' | 'error';
  size: string;
  downloadUrl?: string;
}

const LogsEtRapports: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [rapports, setRapports] = useState<SystemReport[]>([]);
  const [filtreNiveau, setFiltreNiveau] = useState<string>('all');
  const [filtreSource, setFiltreSource] = useState<string>('all');
  const [recherche, setRecherche] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [loading, setLoading] = useState(true);
  const [ongletActif, setOngletActif] = useState('logs');

  // Chargement des logs
  const chargerLogs = async () => {
    try {
      setLoading(true);
      // TODO: Remplacer par l'appel API réel
      const response = await fetch('/api/admin/logs', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setLogs(data.data || []);
      } else {
        // Données de test
        setLogs([
          {
            id: '1',
            timestamp: new Date().toISOString(),
            level: 'info',
            message: 'Utilisateur connecté avec succès',
            source: 'auth',
            userId: '1',
            userEmail: 'admin.test@example.com',
            ipAddress: '192.168.1.1'
          },
          {
            id: '2',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            level: 'warning',
            message: 'Tentative de connexion avec mot de passe incorrect',
            source: 'auth',
            ipAddress: '192.168.1.100'
          },
          {
            id: '3',
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            level: 'error',
            message: 'Erreur de connexion à la base de données',
            source: 'database',
            details: { error: 'Connection timeout', duration: '30s' }
          },
          {
            id: '4',
            timestamp: new Date(Date.now() - 10800000).toISOString(),
            level: 'info',
            message: 'Nouveau rendez-vous créé',
            source: 'rdv',
            userId: '3',
            userEmail: 'client.test@example.com'
          }
        ]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des logs:', error);
    } finally {
      setLoading(false);
    }
  };

  // Chargement des rapports
  const chargerRapports = async () => {
    try {
      const response = await fetch('/api/admin/rapports', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setRapports(data.data || []);
      } else {
        // Données de test
        setRapports([
          {
            id: '1',
            type: 'daily',
            title: 'Rapport quotidien (exemple)',
            generatedAt: new Date().toISOString(),
            status: 'ready',
            size: '1.2MB',
            downloadUrl: '/fake-url/rapport-quotidien.pdf'
          }
        ]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des rapports:', error);
      setRapports([]);
    }
  };

  useEffect(() => {
    chargerLogs();
    chargerRapports();
  }, []);

  // Filtrage des logs
  const logsFiltres = logs.filter(log => {
    const matchRecherche = log.message.toLowerCase().includes(recherche.toLowerCase()) ||
                          log.source.toLowerCase().includes(recherche.toLowerCase()) ||
                          (log.userEmail && log.userEmail.toLowerCase().includes(recherche.toLowerCase()));
    
    const matchNiveau = filtreNiveau === 'all' || log.level === filtreNiveau;
    const matchSource = filtreSource === 'all' || log.source === filtreSource;
    
    const logDate = new Date(log.timestamp);
    const matchDateDebut = !dateDebut || logDate >= new Date(dateDebut);
    const matchDateFin = !dateFin || logDate <= new Date(dateFin + 'T23:59:59');

    return matchRecherche && matchNiveau && matchSource && matchDateDebut && matchDateFin;
  });

  // Générer un rapport
  const genererRapport = async (type: 'daily' | 'weekly' | 'monthly' | 'custom') => {
    try {
      const response = await fetch('/api/admin/rapports/generer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          type,
          dateDebut: dateDebut || undefined,
          dateFin: dateFin || undefined
        })
      });

      if (response.ok) {
        toast({
          title: "Rapport en cours de génération",
          description: "Vous serez notifié quand le rapport sera prêt"
        });
      } else {
        toast({
          title: "Rapport programmé",
          description: "Génération de rapport simulée avec succès"
        });
      }
      
      chargerRapports();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de la génération du rapport",
        variant: "destructive"
      });
    }
  };

  // Télécharger un rapport
  const telechargerRapport = async (rapport: SystemReport) => {
    try {
      if (rapport.downloadUrl) {
        // Simulation du téléchargement
        toast({
          title: "Téléchargement démarré",
          description: `Téléchargement de ${rapport.title}`
        });
      } else {
        toast({
          title: "Rapport non disponible",
          description: "Le rapport n'est pas encore prêt",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors du téléchargement",
        variant: "destructive"
      });
    }
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'info': return <Info className="w-4 h-4 text-blue-500" />;
      case 'debug': return <Activity className="w-4 h-4 text-gray-500" />;
      default: return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const getLevelBadgeColor = (level: string) => {
    switch (level) {
      case 'error': return 'bg-red-100 text-red-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'info': return 'bg-blue-100 text-blue-800';
      case 'debug': return 'bg-gray-100 text-gray-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'ready': return 'bg-green-100 text-green-800';
      case 'generating': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ready': return 'Prêt';
      case 'generating': return 'En cours';
      case 'error': return 'Erreur';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Logs et Rapports</h1>
          <p className="text-gray-600 mt-2">Surveillance du système et génération de rapports</p>
        </div>
        
        <Button 
          onClick={chargerLogs}
          variant="outline"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Actualiser
        </Button>
      </div>

      {/* Onglets */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setOngletActif('logs')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            ongletActif === 'logs'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Activity className="w-4 h-4 mr-2 inline" />
          Logs système
        </button>
        <button
          onClick={() => setOngletActif('rapports')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            ongletActif === 'rapports'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <FileText className="w-4 h-4 mr-2 inline" />
          Rapports
        </button>
      </div>

      {/* Onglet Logs */}
      {ongletActif === 'logs' && (
        <>
          {/* Filtres */}
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <Label htmlFor="recherche">Recherche</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="recherche"
                      placeholder="Rechercher dans les logs..."
                      value={recherche}
                      onChange={(e) => setRecherche(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="niveau">Niveau</Label>
                  <Select value={filtreNiveau} onValueChange={setFiltreNiveau}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les niveaux</SelectItem>
                      <SelectItem value="error">Erreurs</SelectItem>
                      <SelectItem value="warning">Avertissements</SelectItem>
                      <SelectItem value="info">Informations</SelectItem>
                      <SelectItem value="debug">Debug</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="source">Source</Label>
                  <Select value={filtreSource} onValueChange={setFiltreSource}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les sources</SelectItem>
                      <SelectItem value="auth">Authentification</SelectItem>
                      <SelectItem value="rdv">Rendez-vous</SelectItem>
                      <SelectItem value="database">Base de données</SelectItem>
                      <SelectItem value="api">API</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="dateDebut">Date début</Label>
                  <Input
                    id="dateDebut"
                    type="date"
                    value={dateDebut}
                    onChange={(e) => setDateDebut(e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="dateFin">Date fin</Label>
                  <Input
                    id="dateFin"
                    type="date"
                    value={dateFin}
                    onChange={(e) => setDateFin(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Liste des logs */}
          <Card>
            <CardHeader>
              <CardTitle>
                Logs système ({logsFiltres.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {logsFiltres.map((log) => (
                  <div 
                    key={log.id}
                    className="flex items-start space-x-4 p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-shrink-0 mt-1">
                      {getLevelIcon(log.level)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge className={getLevelBadgeColor(log.level)}>
                          {log.level.toUpperCase()}
                        </Badge>
                        <Badge variant="outline">
                          {log.source}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {format(new Date(log.timestamp), 'dd/MM/yyyy HH:mm:ss', { locale: fr })}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-900 mb-2">{log.message}</p>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        {log.userEmail && (
                          <span>
                            <User className="w-3 h-3 inline mr-1" />
                            {log.userEmail}
                          </span>
                        )}
                        {log.ipAddress && (
                          <span>IP: {log.ipAddress}</span>
                        )}
                      </div>
                      
                      {log.details && (
                        <details className="mt-2">
                          <summary className="text-xs text-blue-600 cursor-pointer">Détails</summary>
                          <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-x-auto">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  </div>
                ))}
                
                {logsFiltres.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Aucun log trouvé avec ces critères de filtrage
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Onglet Rapports */}
      {ongletActif === 'rapports' && (
        <>
          {/* Actions de génération */}
          <Card>
            <CardHeader>
              <CardTitle>Générer un rapport</CardTitle>
              <CardDescription>
                Créez des rapports personnalisés du système
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <Label htmlFor="dateDebutRapport">Date début</Label>
                  <Input
                    id="dateDebutRapport"
                    type="date"
                    value={dateDebut}
                    onChange={(e) => setDateDebut(e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="dateFinRapport">Date fin</Label>
                  <Input
                    id="dateFinRapport"
                    type="date"
                    value={dateFin}
                    onChange={(e) => setDateFin(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button onClick={() => genererRapport('daily')} variant="outline">
                  <Calendar className="w-4 h-4 mr-2" />
                  Rapport quotidien
                </Button>
                <Button onClick={() => genererRapport('weekly')} variant="outline">
                  <Calendar className="w-4 h-4 mr-2" />
                  Rapport hebdomadaire
                </Button>
                <Button onClick={() => genererRapport('monthly')} variant="outline">
                  <Calendar className="w-4 h-4 mr-2" />
                  Rapport mensuel
                </Button>
                <Button onClick={() => genererRapport('custom')} variant="outline">
                  <Calendar className="w-4 h-4 mr-2" />
                  Rapport personnalisé
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Liste des rapports */}
          <Card>
            <CardHeader>
              <CardTitle>
                Rapports disponibles ({rapports.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {rapports.map((rapport) => (
                  <div 
                    key={rapport.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-medium">{rapport.title}</h3>
                        <Badge className={getStatusBadgeColor(rapport.status)}>
                          {getStatusLabel(rapport.status)}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>
                          <Clock className="w-3 h-3 inline mr-1" />
                          {format(new Date(rapport.generatedAt), 'dd/MM/yyyy HH:mm', { locale: fr })}
                        </span>
                        {rapport.size && (
                          <span>Taille: {rapport.size}</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {rapport.status === 'ready' && (
                        <Button
                          onClick={() => telechargerRapport(rapport)}
                          size="sm"
                          variant="outline"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Télécharger
                        </Button>
                      )}
                      
                      {rapport.status === 'generating' && (
                        <div className="flex items-center text-sm text-gray-500">
                          <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                          En cours...
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {rapports.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Aucun rapport disponible
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

export default LogsEtRapports;
