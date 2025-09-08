import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Clock, 
  Calendar, 
  Check, 
  Info, 
  AlertCircle, 
  CheckCircle,
  UserCheck,
  FileText,
  RefreshCw,
  Trash,
  Settings,
  ChevronLeft,
  ChevronRight,
  Smartphone,
  Mail,
  Save,
  ExternalLink,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import apiService from '@/services/api.service';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface Notification {
  id: string;
  _id?: string; // Ajout pour supporter MongoDB
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  dateCreated: string;
  read: boolean;
  link?: string;
  relatedTo?: string;
}

interface NotificationPreferences {
  reminderEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  pushEnabled: boolean;
}

const PAGE_SIZE = 10;

const ClientNotifications: React.FC = () => {
  // Removed unused user variable
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    reminderEnabled: true,
    emailEnabled: true,
    smsEnabled: false,
    pushEnabled: false,
  });
  const [preferencesLoading, setPreferencesLoading] = useState(true);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        console.log("🔄 Chargement des notifications...", { page: currentPage, pageSize: PAGE_SIZE, filter });
        
        const response = await apiService.getClientNotifications(
          currentPage,
          PAGE_SIZE,
          filter
        );
        
        console.log("📦 Réponse brute API:", response);
        
        // Safe typecasting with runtime checks
        if (response && typeof response === 'object' && 'data' in response) {
          const responseData = response.data as any; // Use any for initial processing
          console.log("📊 Données de réponse:", responseData);
          
          if (responseData && typeof responseData === 'object') {
            // Structure attendue de l'API: { notifications: [], total: number, ... }
            const notificationsArray = responseData.notifications || 
                                       (responseData.data && responseData.data.notifications) || 
                                       [];
            
            console.log('📝 Notifications reçues:', notificationsArray);
            
            // S'assurer que chaque notification a un id (MongoDB utilise _id)
            const formattedNotifications = notificationsArray.map((notif: any) => {
              console.log("🔍 Traitement notification:", notif);
              return {
                ...notif,
                id: notif.id || notif._id // Utiliser _id comme fallback si id n'existe pas
              };
            });
            
            console.log('✅ Notifications formatées:', formattedNotifications);
            setNotifications(formattedNotifications);
            
            // Calcul du nombre total de pages
            const totalItems = responseData.total || 
                              (responseData.data && responseData.data.total) || 
                              notificationsArray.length;
            
            console.log(`📊 Total items: ${totalItems}, Pages: ${Math.ceil(totalItems / PAGE_SIZE)}`);
            setTotalPages(Math.ceil(totalItems / PAGE_SIZE));
          } else {
            // Fallback
            console.log("⚠️ Format de réponse inattendu, utilisation des valeurs par défaut");
            setNotifications([]);
            setTotalPages(1);
          }
        } else {
          console.error("❌ Réponse API invalide:", response);
          toast({
            title: "Erreur",
            description: "Impossible de charger les notifications, format de réponse incorrect",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error('Erreur lors du chargement des notifications:', error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les notifications",
          variant: "destructive",
        });
        // Ne pas utiliser de données fictives en production
        setNotifications([]);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();

    // Configurer un intervalle pour actualiser les notifications
    if (!refreshInterval) {
      const interval = setInterval(() => {
        fetchNotifications();
      }, 5 * 60 * 1000); // Actualiser toutes les 5 minutes
      setRefreshInterval(interval);
    }

    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval);
        setRefreshInterval(null);
      }
    };
  }, [currentPage, filter, toast, refreshInterval]);

  useEffect(() => {
    const fetchPreferences = async () => {
      setPreferencesLoading(true);
      try {
        const response = await apiService.getNotificationPreferences();
        if (response && typeof response === 'object' && 'data' in response) {
          setPreferences(response.data as NotificationPreferences);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des préférences:', error);
        // Garder les valeurs par défaut en cas d'erreur
      } finally {
        setPreferencesLoading(false);
      }
    };

    fetchPreferences();
  }, []);

  const markAsRead = async (id: string) => {
    try {
      // Utiliser l'id comme il est (peut être id ou _id)
      const response = await apiService.markNotificationAsRead(id);
      
      if (response && typeof response === 'object' && 'success' in response && response.success) {
        setNotifications(prev => 
          prev.map(notif => 
            notif.id === id ? { ...notif, read: true } : notif
          )
        );
        
        toast({
          title: "Notification marquée comme lue",
          variant: "default",
        });
      } else {
        toast({
          title: "Erreur",
          description: "Impossible de marquer la notification comme lue",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Erreur lors du marquage de la notification:', error);
      toast({
        title: "Erreur",
        description: "Impossible de marquer la notification comme lue",
        variant: "destructive",
      });
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      // Utiliser l'id comme il est (peut être id ou _id)
      const response = await apiService.deleteNotification(id);
      
      if (response && typeof response === 'object' && 'success' in response && response.success) {
        setNotifications(prev => prev.filter(notif => notif.id !== id));
        setDialogOpen(false);
        setNotificationToDelete(null);
        
        toast({
          title: "Notification supprimée",
          variant: "default",
        });
      } else {
        toast({
          title: "Erreur",
          description: "Impossible de supprimer la notification",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de la notification:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la notification",
        variant: "destructive",
      });
    }
  };

  const savePreferences = async () => {
    setSavingPreferences(true);
    try {
      const response = await apiService.updateNotificationPreferences(preferences);
      
      if (response && typeof response === 'object' && 'success' in response && response.success) {
        toast({
          title: "Préférences enregistrées",
          description: "Vos préférences de notifications ont été mises à jour",
          variant: "default",
        });
      } else {
        toast({
          title: "Erreur",
          description: "Impossible d'enregistrer vos préférences",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement des préférences:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'enregistrer vos préférences",
        variant: "destructive",
      });
    } finally {
      setSavingPreferences(false);
    }
  };

  const refreshNotifications = () => {
    setCurrentPage(1);
    // Ce useEffect sera déclenché par le changement de currentPage
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'info':
        return <Info className="h-5 w-5 text-blue-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-amber-500" />;
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  };

  const getRelatedIcon = (relatedTo?: string) => {
    switch (relatedTo) {
      case 'appointment':
        return <Calendar className="h-4 w-4 text-slate-600" />;
      case 'system':
        return <Settings className="h-4 w-4 text-slate-600" />;
      case 'user':
        return <UserCheck className="h-4 w-4 text-slate-600" />;
      case 'document':
        return <FileText className="h-4 w-4 text-slate-600" />;
      default:
        return <Info className="h-4 w-4 text-slate-600" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      // Aujourd'hui, afficher l'heure
      return `Aujourd'hui à ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    } else if (diffDays === 1) {
      // Hier
      return 'Hier';
    } else if (diffDays < 7) {
      // Cette semaine
      const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
      return days[date.getDay()];
    } else {
      // Plus ancien
      return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Bell className="h-6 w-6" />
          Centre de notifications
        </h1>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            className={filter === 'all' ? 'bg-slate-100 dark:bg-slate-800' : ''}
            onClick={() => setFilter('all')}
          >
            Toutes
          </Button>
          <Button
            variant="outline"
            size="sm"
            className={filter === 'unread' ? 'bg-slate-100 dark:bg-slate-800' : ''}
            onClick={() => setFilter('unread')}
          >
            Non lues
          </Button>
          <Button
            variant="outline"
            size="sm"
            className={filter === 'read' ? 'bg-slate-100 dark:bg-slate-800' : ''}
            onClick={() => setFilter('read')}
          >
            Lues
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={refreshNotifications}
            className="flex items-center gap-1"
          >
            <RefreshCw className="h-4 w-4" />
            Actualiser
          </Button>
        </div>
      </div>
      
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Vos notifications</CardTitle>
          <CardDescription>Restez informé de vos rendez-vous et des mises à jour du système</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((_, index) => (
                <div key={index} className="flex gap-4 border-b pb-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-full" />
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-6 w-24" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center p-6 border rounded-lg bg-slate-50 dark:bg-slate-900">
              <Bell className="h-12 w-12 mx-auto text-slate-400 mb-2" />
              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300">Aucune notification</h3>
              <p className="text-slate-500 max-w-md mx-auto mt-1">
                Vous n'avez aucune notification pour le moment. Les notifications liées à vos rendez-vous et aux mises à jour du système apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div 
                  key={notification.id} 
                  className={`py-4 px-2 rounded-lg border border-transparent ${
                    !notification.read 
                      ? 'bg-slate-50 dark:bg-slate-900/40 border-slate-200' 
                      : 'hover:bg-slate-50/50 hover:border-slate-200'
                  } transition-colors duration-150 my-1`}
                >
                  <div className="flex gap-4">
                    <div className="mt-1 flex-shrink-0">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap justify-between items-start gap-2">
                        <h3 className="font-medium text-primary">{notification.title}</h3>
                        <div className="flex items-center gap-2 flex-wrap">
                          {!notification.read && (
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              Non lue
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className={
                              notification.type === 'info' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                              notification.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' :
                              notification.type === 'warning' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                              'bg-red-50 text-red-700 border-red-200'
                            }
                          >
                            {notification.type === 'info' ? 'Information' :
                             notification.type === 'success' ? 'Succès' :
                             notification.type === 'warning' ? 'Avertissement' :
                             'Erreur'}
                          </Badge>
                        </div>
                      </div>
                      {notification.link ? (
                        <div 
                          className="cursor-pointer group" 
                          onClick={() => navigate(notification.link || '')}
                        >
                          <p className="text-slate-600 dark:text-slate-400 mt-1 break-words line-clamp-3 hover:line-clamp-none group-hover:text-blue-700">
                            {notification.message}
                            <span className="inline-flex items-center ml-1 text-blue-600 text-xs">
                              <ExternalLink className="h-3 w-3 inline ml-1" />
                            </span>
                          </p>
                        </div>
                      ) : (
                        <p className="text-slate-600 dark:text-slate-400 mt-1 break-words line-clamp-3 hover:line-clamp-none">
                          {notification.message}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mt-2 pt-1 border-t border-slate-100">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(notification.dateCreated)}
                          </span>
                          
                          {notification.relatedTo && (
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                              {getRelatedIcon(notification.relatedTo)}
                              {notification.relatedTo === 'appointment' ? 'Rendez-vous' :
                              notification.relatedTo === 'system' ? 'Système' :
                              notification.relatedTo === 'user' ? 'Utilisateur' :
                              notification.relatedTo === 'document' ? 'Document' :
                              notification.relatedTo === 'profile' ? 'Profil' :
                              'Autre'}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-2 mt-2 sm:mt-0">
                          {!notification.read && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => markAsRead(notification.id)}
                              className="h-8 flex gap-1 text-blue-600 px-2"
                            >
                              <Check className="h-4 w-4" />
                              <span className="hidden sm:inline">Marquer comme lu</span>
                              <span className="sm:hidden">Lu</span>
                            </Button>
                          )}
                          
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <div 
                                  className="h-8 w-8 inline-flex items-center justify-center text-slate-500 hover:text-red-600 cursor-pointer rounded-md border border-transparent hover:border-slate-200 hover:bg-slate-100"
                                  onClick={() => {
                                    setNotificationToDelete(notification.id);
                                    setDialogOpen(true);
                                  }}
                                >
                                  <Trash className="h-4 w-4" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Supprimer</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          
                          {/* Dialog pour confirmation de suppression */}
                          {notificationToDelete === notification.id && (
                            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                              <DialogContent className="max-w-xs p-4 sm:p-6">
                                <DialogHeader className="pb-2">
                                  <DialogTitle className="text-center text-base">Supprimer ?</DialogTitle>
                                  <DialogDescription className="text-center text-sm">
                                    Supprimer définitivement cette notification ?
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="flex justify-center gap-4 pt-2">
                                  <Button 
                                    variant="outline"
                                    size="icon"
                                    onClick={() => {
                                      setDialogOpen(false);
                                      setNotificationToDelete(null);
                                    }}
                                    className="h-10 w-10 rounded-full"
                                  >
                                    <span className="sr-only">Annuler</span>
                                    <X className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    variant="destructive" 
                                    size="icon"
                                    onClick={() => deleteNotification(notification.id)}
                                    className="h-10 w-10 rounded-full"
                                  >
                                    <span className="sr-only">Confirmer la suppression</span>
                                    <Trash className="h-4 w-4" />
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        
        {/* Pagination */}
        {totalPages > 1 && (
          <CardFooter className="flex justify-center py-4 border-t">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="sr-only">Page précédente</span>
              </Button>
              
              <span className="text-sm text-gray-600 mx-2 min-w-[100px] text-center">
                Page {currentPage} sur {totalPages}
              </span>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="h-8 w-8 p-0"
              >
                <ChevronRight className="h-4 w-4" />
                <span className="sr-only">Page suivante</span>
              </Button>
            </div>
          </CardFooter>
        )}
      </Card>
      
      {/* Notification settings card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Paramètres de notifications
          </CardTitle>
          <CardDescription>Personnalisez vos préférences de notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {preferencesLoading ? (
            <>
              {[1, 2, 3].map((_, index) => (
                <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-56 mt-1" />
                  </div>
                  <Skeleton className="h-6 w-12" />
                </div>
              ))}
            </>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    Rappels de rendez-vous
                  </h4>
                  <p className="text-sm text-gray-500">Recevez un rappel 24h avant vos rendez-vous</p>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={preferences.reminderEnabled}
                    onCheckedChange={(checked) => 
                      setPreferences(prev => ({ ...prev, reminderEnabled: checked }))
                    }
                  />
                  <Label className="text-sm text-gray-700">
                    {preferences.reminderEnabled ? 'Activé' : 'Désactivé'}
                  </Label>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    Notifications par email
                  </h4>
                  <p className="text-sm text-gray-500">Recevez vos notifications par email</p>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={preferences.emailEnabled}
                    onCheckedChange={(checked) => 
                      setPreferences(prev => ({ ...prev, emailEnabled: checked }))
                    }
                  />
                  <Label className="text-sm text-gray-700">
                    {preferences.emailEnabled ? 'Activé' : 'Désactivé'}
                  </Label>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium flex items-center gap-1">
                    <Smartphone className="h-4 w-4" />
                    Notifications SMS
                  </h4>
                  <p className="text-sm text-gray-500">Recevez vos notifications par SMS</p>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={preferences.smsEnabled}
                    onCheckedChange={(checked) => 
                      setPreferences(prev => ({ ...prev, smsEnabled: checked }))
                    }
                  />
                  <Label className="text-sm text-gray-700">
                    {preferences.smsEnabled ? 'Activé' : 'Désactivé'}
                  </Label>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium flex items-center gap-1">
                    <Bell className="h-4 w-4" />
                    Notifications push
                  </h4>
                  <p className="text-sm text-gray-500">Recevez des notifications directement dans votre navigateur</p>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={preferences.pushEnabled}
                    onCheckedChange={(checked) => 
                      setPreferences(prev => ({ ...prev, pushEnabled: checked }))
                    }
                  />
                  <Label className="text-sm text-gray-700">
                    {preferences.pushEnabled ? 'Activé' : 'Désactivé'}
                  </Label>
                </div>
              </div>
              
              <div className="flex justify-end mt-4">
                <Button 
                  className="flex items-center gap-2"
                  onClick={savePreferences}
                  disabled={savingPreferences}
                >
                  {savingPreferences ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Enregistrement...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>Enregistrer les préférences</span>
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ClientNotifications;
