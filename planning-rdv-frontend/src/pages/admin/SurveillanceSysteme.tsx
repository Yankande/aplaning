import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from '@/hooks/use-toast';
import { 
  Server, 
  Activity, 
  Cpu, 
  HardDrive, 
  Wifi, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Users,
  Calendar,
  Mail,
  RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface SystemMetrics {
  cpu: {
    usage: number;
    temperature: number;
  };
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  disk: {
    used: number;
    total: number;
    percentage: number;
  };
  network: {
    upload: number;
    download: number;
    latency: number;
  };
}

interface ServiceStatus {
  name: string;
  status: 'active' | 'inactive' | 'warning' | 'error';
  uptime: string;
  lastCheck: string;
  responseTime: number;
  url?: string;
}

interface SystemAlert {
  id: string;
  level: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  timestamp: string;
  resolved: boolean;
}

interface UsageStats {
  activeUsers: number;
  totalSessions: number;
  apiCalls: number;
  emailsSent: number;
  rdvToday: number;
  rdvWeek: number;
}

const SurveillanceSysteme: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Chargement des métriques système
  const chargerMetriques = async () => {
    try {
      const response = await fetch('/api/admin/system/metrics', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setMetrics(data.data);
      } else {
        // Données de test
        setMetrics({
          cpu: {
            usage: Math.random() * 100,
            temperature: 45 + Math.random() * 20
          },
          memory: {
            used: 6.2,
            total: 16,
            percentage: 38.7
          },
          disk: {
            used: 245,
            total: 500,
            percentage: 49
          },
          network: {
            upload: Math.random() * 100,
            download: Math.random() * 100,
            latency: 15 + Math.random() * 10
          }
        });
      }
    } catch (error) {
      console.error('Erreur lors du chargement des métriques:', error);
    }
  };

  // Chargement du statut des services
  const chargerServices = async () => {
    try {
      const response = await fetch('/api/admin/system/services', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setServices(data.data || []);
      } else {
        // Données de test
        setServices([
          {
            name: 'API Backend',
            status: 'active',
            uptime: '15j 4h 32m',
            lastCheck: new Date().toISOString(),
            responseTime: 45,
            url: 'http://localhost:5000'
          },
          {
            name: 'Base de données MongoDB',
            status: 'active',
            uptime: '15j 4h 30m',
            lastCheck: new Date().toISOString(),
            responseTime: 12
          },
          {
            name: 'Service Email',
            status: 'warning',
            uptime: '2j 8h 15m',
            lastCheck: new Date().toISOString(),
            responseTime: 156
          },
          {
            name: 'Service de notifications',
            status: 'active',
            uptime: '15j 4h 32m',
            lastCheck: new Date().toISOString(),
            responseTime: 23
          },
          {
            name: 'Cache Redis',
            status: 'inactive',
            uptime: '0m',
            lastCheck: new Date().toISOString(),
            responseTime: 0
          }
        ]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des services:', error);
    }
  };

  // Chargement des alertes
  const chargerAlertes = async () => {
    try {
      const response = await fetch('/api/admin/system/alerts', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAlerts(data.data || []);
      } else {
        // Données de test
        setAlerts([
          {
            id: '1',
            level: 'warning',
            message: 'Usage CPU élevé détecté (>80%)',
            timestamp: new Date(Date.now() - 300000).toISOString(),
            resolved: false
          },
          {
            id: '2',
            level: 'error',
            message: 'Service Redis non disponible',
            timestamp: new Date(Date.now() - 600000).toISOString(),
            resolved: false
          },
          {
            id: '3',
            level: 'info',
            message: 'Sauvegarde automatique effectuée avec succès',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            resolved: true
          }
        ]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des alertes:', error);
    }
  };

  // Chargement des statistiques d'usage
  const chargerStatistiques = async () => {
    try {
      const response = await fetch('/api/admin/system/usage', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsageStats(data.data);
      } else {
        // Données de test
        setUsageStats({
          activeUsers: 12,
          totalSessions: 45,
          apiCalls: 1250,
          emailsSent: 23,
          rdvToday: 8,
          rdvWeek: 42
        });
      }
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    }
  };

  // Chargement de toutes les données
  const chargerToutesLesDonnees = async () => {
    setLoading(true);
    await Promise.all([
      chargerMetriques(),
      chargerServices(),
      chargerAlertes(),
      chargerStatistiques()
    ]);
    setLastUpdate(new Date());
    setLoading(false);
  };

  useEffect(() => {
    chargerToutesLesDonnees();
    
    // Actualisation automatique toutes les 30 secondes
    const interval = setInterval(chargerToutesLesDonnees, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Redémarrer un service
  const redemarrerService = async (serviceName: string) => {
    try {
      const response = await fetch(`/api/admin/system/services/${serviceName}/restart`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        toast({
          title: "Service redémarré",
          description: `Le service ${serviceName} a été redémarré avec succès`
        });
      } else {
        toast({
          title: "Redémarrage simulé",
          description: `Redémarrage de ${serviceName} simulé avec succès`
        });
      }
      
      chargerServices();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors du redémarrage du service",
        variant: "destructive"
      });
    }
  };

  // Résoudre une alerte
  const resoudreAlerte = async (alerteId: string) => {
    try {
      setAlerts(alerts.map(alert => 
        alert.id === alerteId ? { ...alert, resolved: true } : alert
      ));
      
      toast({
        title: "Alerte résolue",
        description: "L'alerte a été marquée comme résolue"
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de la résolution de l'alerte",
        variant: "destructive"
      });
    }
  };

  const getServiceStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getServiceStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'inactive': return <Server className="w-4 h-4 text-gray-500" />;
      default: return <Server className="w-4 h-4 text-gray-500" />;
    }
  };

  const getAlertColor = (level: string) => {
    switch (level) {
      case 'critical': return 'border-red-500 bg-red-50';
      case 'error': return 'border-red-400 bg-red-50';
      case 'warning': return 'border-yellow-400 bg-yellow-50';
      case 'info': return 'border-blue-400 bg-blue-50';
      default: return 'border-gray-400 bg-gray-50';
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Surveillance Système</h1>
          <p className="text-gray-600 mt-2">
            Dernière mise à jour: {format(lastUpdate, 'dd/MM/yyyy HH:mm:ss', { locale: fr })}
          </p>
        </div>
        
        <Button 
          onClick={chargerToutesLesDonnees}
          variant="outline"
          disabled={loading}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Actualiser
        </Button>
      </div>

      {/* Alertes actives */}
      {alerts.filter(alert => !alert.resolved).length > 0 && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-red-600">Alertes actives</h2>
          {alerts.filter(alert => !alert.resolved).map((alert) => (
            <Alert key={alert.id} className={getAlertColor(alert.level)}>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="flex items-center justify-between">
                <div>
                  <span className="font-medium">{alert.message}</span>
                  <span className="text-sm text-gray-600 ml-2">
                    {format(new Date(alert.timestamp), 'HH:mm:ss', { locale: fr })}
                  </span>
                </div>
                <Button
                  onClick={() => resoudreAlerte(alert.id)}
                  size="sm"
                  variant="outline"
                >
                  Résoudre
                </Button>
              </AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Métriques système */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics && (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">CPU</CardTitle>
                <Cpu className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.cpu.usage.toFixed(1)}%</div>
                <Progress value={metrics.cpu.usage} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  Température: {metrics.cpu.temperature.toFixed(1)}°C
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Mémoire</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.memory.percentage.toFixed(1)}%</div>
                <Progress value={metrics.memory.percentage} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  {metrics.memory.used}GB / {metrics.memory.total}GB
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Disque</CardTitle>
                <HardDrive className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.disk.percentage}%</div>
                <Progress value={metrics.disk.percentage} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  {metrics.disk.used}GB / {metrics.disk.total}GB
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Réseau</CardTitle>
                <Wifi className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.network.latency.toFixed(0)}ms</div>
                <p className="text-xs text-muted-foreground mt-2">
                  ↑ {metrics.network.upload.toFixed(1)} MB/s
                  ↓ {metrics.network.download.toFixed(1)} MB/s
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Statistiques d'usage */}
      {usageStats && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Utilisateurs actifs</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{usageStats.activeUsers}</div>
              <p className="text-xs text-muted-foreground">
                {usageStats.totalSessions} sessions totales
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Appels API</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{usageStats.apiCalls}</div>
              <p className="text-xs text-muted-foreground">Aujourd'hui</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Emails envoyés</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{usageStats.emailsSent}</div>
              <p className="text-xs text-muted-foreground">Aujourd'hui</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">RDV aujourd'hui</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{usageStats.rdvToday}</div>
              <p className="text-xs text-muted-foreground">
                <TrendingUp className="inline w-3 h-3 mr-1" />
                +{Math.round((usageStats.rdvToday / usageStats.rdvWeek) * 100)}% cette semaine
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">RDV cette semaine</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{usageStats.rdvWeek}</div>
              <p className="text-xs text-muted-foreground">7 derniers jours</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Uptime</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">99.9%</div>
              <p className="text-xs text-muted-foreground">15 jours</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Statut des services */}
      <Card>
        <CardHeader>
          <CardTitle>Statut des services</CardTitle>
          <CardDescription>
            État des services critiques du système
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {services.map((service, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  {getServiceStatusIcon(service.status)}
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-medium">{service.name}</h3>
                      <Badge className={getServiceStatusColor(service.status)}>
                        {service.status === 'active' ? 'Actif' : 
                         service.status === 'warning' ? 'Avertissement' :
                         service.status === 'error' ? 'Erreur' : 'Inactif'}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                      <span>Uptime: {service.uptime}</span>
                      <span>Réponse: {service.responseTime}ms</span>
                      <span>
                        Vérifié: {format(new Date(service.lastCheck), 'HH:mm:ss', { locale: fr })}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {service.status !== 'active' && (
                    <Button
                      onClick={() => redemarrerService(service.name)}
                      size="sm"
                      variant="outline"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Redémarrer
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SurveillanceSysteme;
