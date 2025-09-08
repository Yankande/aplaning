import React, { useState, useEffect } from 'react';
import { notificationService } from '@/services/notificationService';
import type { NotificationSettings } from '@/services/notificationService';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '../../components/ui/slider';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2, CheckCircle, Mail, MessageSquare, Bell, Clock } from 'lucide-react';
import { authService } from '@/services/auth.service';

const OperateurNotifications: React.FC = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<NotificationSettings>({
    email: true,
    sms: false,
    push: false,
    rappelAvant: 24 // Par défaut 24 heures avant
  });
  
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [testingSMS, setTestingSMS] = useState(false);

  useEffect(() => {
    // Récupérer l'ID de l'utilisateur depuis le token
    const getUserIdFromToken = () => {
      const userId = authService.getUserId();
      setUserId(userId);
      return userId;
    };

    // Charger les paramètres de notification
    const loadSettings = async (id: string) => {
      if (!id) return;
      
      try {
        setLoading(true);
        const userSettings = await notificationService.getUserNotificationSettings(id);
        if (userSettings) {
          setSettings(userSettings);
        }
      } catch (error) {
        console.error('Erreur chargement paramètres:', error);
        toast({
          title: 'Erreur',
          description: 'Impossible de charger vos paramètres de notifications',
          variant: 'destructive'
        });
      } finally {
        setLoading(false);
      }
    };

    const id = getUserIdFromToken();
    if (id) {
      loadSettings(id);
    }
  }, [toast]);

  const handleSaveSettings = async () => {
    if (!userId) return;
    
    try {
      setSaving(true);
      const success = await notificationService.updateNotificationSettings(userId, settings);
      
      if (success) {
        toast({
          title: 'Succès',
          description: 'Vos préférences de notifications ont été enregistrées',
          variant: 'default'
        });
      } else {
        throw new Error('Échec de la mise à jour');
      }
    } catch (error) {
      console.error('Erreur sauvegarde paramètres:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de sauvegarder vos préférences de notifications',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  const testEmailService = async () => {
    try {
      setTestingEmail(true);
      const success = await notificationService.testEmailService();
      
      toast({
        title: success ? 'Succès' : 'Échec',
        description: success 
          ? 'Le service d\'email fonctionne correctement' 
          : 'Le service d\'email n\'est pas disponible',
        variant: success ? 'default' : 'destructive'
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de tester le service d\'email',
        variant: 'destructive'
      });
    } finally {
      setTestingEmail(false);
    }
  };

  const testSMSService = async () => {
    try {
      setTestingSMS(true);
      const success = await notificationService.testSMSService();
      
      toast({
        title: success ? 'Succès' : 'Échec',
        description: success 
          ? 'Le service SMS fonctionne correctement' 
          : 'Le service SMS n\'est pas disponible',
        variant: success ? 'default' : 'destructive'
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de tester le service SMS',
        variant: 'destructive'
      });
    } finally {
      setTestingSMS(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          <p className="text-gray-600">Chargement de vos préférences...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-10">
      <div className="flex flex-col items-start gap-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Préférences de notifications</h1>
          <p className="text-gray-600 mt-1">
            Configurez comment et quand vous souhaitez recevoir les notifications
          </p>
        </div>

        <div className="grid gap-6 w-full">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-blue-600" />
                <CardTitle>Notifications par email</CardTitle>
              </div>
              <CardDescription>
                Restez informé des événements importants par email
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email-toggle" className="text-base font-medium">
                    Recevoir les notifications importantes par email
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    Recevez des confirmations de RDV et des rappels par email
                  </p>
                </div>
                <Switch 
                  checked={settings.email}
                  onCheckedChange={(checked) => 
                    setSettings({...settings, email: checked})
                  }
                />
              </div>
              <div className="pt-3">
                <Button 
                  onClick={testEmailService} 
                  disabled={testingEmail}
                  variant="outline" 
                  size="sm"
                >
                  {testingEmail ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Test en cours...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Tester la connexion email
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-green-600" />
                <CardTitle>Notifications SMS</CardTitle>
              </div>
              <CardDescription>
                Recevez des alertes par SMS pour les événements urgents
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="sms-toggle" className="text-base font-medium">
                    Recevoir les notifications urgentes par SMS
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    Annulations, changements d'horaire et alertes urgentes
                  </p>
                </div>
                <Switch 
                  checked={settings.sms}
                  onCheckedChange={(checked) => 
                    setSettings({...settings, sms: checked})
                  }
                />
              </div>
              <div className="pt-3">
                <Button 
                  onClick={testSMSService} 
                  disabled={testingSMS}
                  variant="outline" 
                  size="sm"
                >
                  {testingSMS ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Test en cours...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Tester la connexion SMS
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-purple-600" />
                <CardTitle>Rappels automatiques</CardTitle>
              </div>
              <CardDescription>
                Configurez les rappels automatiques pour vos clients
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="reminder-toggle" className="text-base font-medium">
                    Envoyer des rappels automatiques aux clients
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    Les clients recevront des rappels avant leur rendez-vous
                  </p>
                </div>
                <Switch 
                  checked={settings.push}
                  onCheckedChange={(checked) => 
                    setSettings({...settings, push: checked})
                  }
                />
              </div>

              {settings.push && (
                <div className="pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-600" />
                      <Label className="text-sm font-medium">
                        Délai de rappel (heures avant le RDV)
                      </Label>
                    </div>
                    <span className="font-medium">{settings.rappelAvant} h</span>
                  </div>
                  
                  <Slider
                    defaultValue={[settings.rappelAvant]}
                    min={1}
                    max={72}
                    step={1}
                    value={[settings.rappelAvant]}
                    onValueChange={(vals: number[]) => 
                      setSettings({...settings, rappelAvant: vals[0]})
                    }
                  />

                  <div className="flex justify-between text-xs text-gray-600 pt-1">
                    <span>1h</span>
                    <span>24h</span>
                    <span>48h</span>
                    <span>72h</span>
                  </div>
                  
                  <div className="mt-3 text-sm text-gray-600 p-3 bg-blue-50 border border-blue-100 rounded-md">
                    <p>Les rappels seront envoyés automatiquement <strong>{settings.rappelAvant} heure(s)</strong> avant chaque rendez-vous.</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          
          <div className="flex justify-end">
            <Button 
              onClick={handleSaveSettings} 
              disabled={saving}
              className="px-6"
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enregistrer les préférences
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OperateurNotifications;
