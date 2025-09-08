import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/redux';
import { useToast } from '@/hooks/use-toast';
// import { apiService } from '@/services/api.service'; // Commenté car non utilisé actuellement
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

import { 
  Calendar, 
  Users, 
  AlertTriangle, 
  Check, 
  X
} from 'lucide-react';

interface AbonnementPlan {
  id: string;
  nom: string;
  description: string;
  prix: number;
  facturation: 'mensuel' | 'annuel' | 'unique';
  fonctionnalites: {
    id: string;
    nom: string;
    description: string;
    inclus: boolean;
  }[];
  limiteUtilisateurs?: number;
  limiteClients?: number;
  limiteRdv?: number;
  recommande?: boolean;
}

interface Abonnement {
  id: string;
  plan: AbonnementPlan;
  dateDebut: string;
  dateExpiration: string;
  statut: 'actif' | 'suspendu' | 'expire' | 'essai';
  limites: {
    utilisateurs: {
      max: number;
      utilises: number;
    };
    clients: {
      max: number;
      utilises: number;
    };
    rdv: {
      max: number;
      utilises: number;
    };
  };
}

interface Transaction {
  id: string;
  date: string;
  montant: number;
  methode: string;
  statut: 'succes' | 'echec' | 'rembourse' | 'en_attente';
  reference?: string;
  description: string;
}

const AbonnementOperateur: React.FC = () => {
  const { } = useAuth(); // user supprimé car non utilisé
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [abonnement, setAbonnement] = useState<Abonnement | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [plansDisponibles, setPlansDisponibles] = useState<AbonnementPlan[]>([]);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      try {
        // Simuler un appel API pour récupérer l'abonnement de l'opérateur
        // const response = await apiService.getOperateurAbonnement();
        // setAbonnement(response.data);
        
        // Données de test
        setAbonnement({
          id: 'abo-123',
          plan: {
            id: 'plan-2',
            nom: 'Starter',
            description: 'Plan de démarrage pour les indépendants',
            prix: 19.99,
            facturation: 'mensuel',
            fonctionnalites: [
              { id: 'f1', nom: 'Gestion des rendez-vous', description: 'Gérez vos rendez-vous en ligne', inclus: true },
              { id: 'f2', nom: 'Rappels automatiques', description: 'Envois de rappels par email et SMS', inclus: false },
              { id: 'f3', nom: 'Analyse avancée', description: 'Statistiques et rapports détaillés', inclus: false },
              { id: 'f4', nom: 'Intégration calendrier', description: 'Synchronisation avec Google Calendar, Outlook, etc.', inclus: false },
            ],
            limiteUtilisateurs: 1,
            limiteClients: 50,
            limiteRdv: 100
          },
          dateDebut: '2025-07-15',
          dateExpiration: '2026-01-15',
          statut: 'actif',
          limites: {
            utilisateurs: {
              max: 1,
              utilises: 1
            },
            clients: {
              max: 50,
              utilises: 28
            },
            rdv: {
              max: 100,
              utilises: 65
            }
          }
        });
        
        // Transactions de test
        setTransactions([
          {
            id: 'tr-1',
            date: '2025-07-15',
            montant: 19.99,
            methode: 'Carte bancaire',
            statut: 'succes',
            reference: 'PAY-123456',
            description: 'Abonnement Starter - Juillet 2025'
          },
          {
            id: 'tr-2',
            date: '2025-08-15',
            montant: 19.99,
            methode: 'Carte bancaire',
            statut: 'succes',
            reference: 'PAY-234567',
            description: 'Abonnement Starter - Août 2025'
          }
        ]);
        
        // Plans disponibles
        setPlansDisponibles([
          {
            id: 'plan-1',
            nom: 'Gratuit',
            description: 'Essai limité pour démarrer',
            prix: 0,
            facturation: 'mensuel',
            fonctionnalites: [
              { id: 'f1', nom: 'Gestion des rendez-vous', description: 'Gérez vos rendez-vous en ligne', inclus: true },
              { id: 'f2', nom: 'Rappels automatiques', description: 'Envois de rappels par email et SMS', inclus: false },
              { id: 'f3', nom: 'Analyse avancée', description: 'Statistiques et rapports détaillés', inclus: false },
              { id: 'f4', nom: 'Intégration calendrier', description: 'Synchronisation avec Google Calendar, Outlook, etc.', inclus: false },
            ],
            limiteUtilisateurs: 1,
            limiteClients: 10,
            limiteRdv: 20
          },
          {
            id: 'plan-2',
            nom: 'Starter',
            description: 'Plan de démarrage pour les indépendants',
            prix: 19.99,
            facturation: 'mensuel',
            fonctionnalites: [
              { id: 'f1', nom: 'Gestion des rendez-vous', description: 'Gérez vos rendez-vous en ligne', inclus: true },
              { id: 'f2', nom: 'Rappels automatiques', description: 'Envois de rappels par email et SMS', inclus: false },
              { id: 'f3', nom: 'Analyse avancée', description: 'Statistiques et rapports détaillés', inclus: false },
              { id: 'f4', nom: 'Intégration calendrier', description: 'Synchronisation avec Google Calendar, Outlook, etc.', inclus: false },
            ],
            limiteUtilisateurs: 1,
            limiteClients: 50,
            limiteRdv: 100
          },
          {
            id: 'plan-3',
            nom: 'Pro',
            description: 'Plan professionnel pour les petites entreprises',
            prix: 49.99,
            facturation: 'mensuel',
            fonctionnalites: [
              { id: 'f1', nom: 'Gestion des rendez-vous', description: 'Gérez vos rendez-vous en ligne', inclus: true },
              { id: 'f2', nom: 'Rappels automatiques', description: 'Envois de rappels par email et SMS', inclus: true },
              { id: 'f3', nom: 'Analyse avancée', description: 'Statistiques et rapports détaillés', inclus: false },
              { id: 'f4', nom: 'Intégration calendrier', description: 'Synchronisation avec Google Calendar, Outlook, etc.', inclus: true },
            ],
            limiteUtilisateurs: 2,
            limiteClients: 200,
            limiteRdv: 500,
            recommande: true
          },
          {
            id: 'plan-4',
            nom: 'Business',
            description: 'Plan business pour les entreprises moyennes',
            prix: 99.99,
            facturation: 'mensuel',
            fonctionnalites: [
              { id: 'f1', nom: 'Gestion des rendez-vous', description: 'Gérez vos rendez-vous en ligne', inclus: true },
              { id: 'f2', nom: 'Rappels automatiques', description: 'Envois de rappels par email et SMS', inclus: true },
              { id: 'f3', nom: 'Analyse avancée', description: 'Statistiques et rapports détaillés', inclus: true },
              { id: 'f4', nom: 'Intégration calendrier', description: 'Synchronisation avec Google Calendar, Outlook, etc.', inclus: true },
            ],
            limiteUtilisateurs: 5,
            limiteClients: 500,
            limiteRdv: 1000
          }
        ]);
      } catch (error) {
        console.error('Erreur lors du chargement des données d\'abonnement:', error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les informations d'abonnement",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Formatage des dates
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  // Statut traduit en français
  const traduireStatut = (statut: string) => {
    switch (statut) {
      case 'actif': return 'Actif';
      case 'suspendu': return 'Suspendu';
      case 'expire': return 'Expiré';
      case 'essai': return 'Essai';
      case 'succes': return 'Réussi';
      case 'echec': return 'Échoué';
      case 'rembourse': return 'Remboursé';
      case 'en_attente': return 'En attente';
      default: return statut;
    }
  };

  // Fonction pour obtenir une couleur selon le statut
  const getColorByStatus = (statut: string) => {
    switch (statut) {
      case 'actif': return 'bg-green-100 text-green-800';
      case 'suspendu': return 'bg-yellow-100 text-yellow-800';
      case 'expire': return 'bg-red-100 text-red-800';
      case 'essai': return 'bg-blue-100 text-blue-800';
      case 'succes': return 'bg-green-100 text-green-800';
      case 'echec': return 'bg-red-100 text-red-800';
      case 'rembourse': return 'bg-yellow-100 text-yellow-800';
      case 'en_attente': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleUpgrade = () => {
    setShowUpgradeDialog(true);
  };

  const handleChangePlan = (planId: string) => {
    // Log l'ID du plan pour référence future lors de l'implémentation de l'API
    console.log("Changement vers le plan:", planId);
    toast({
      title: "Demande envoyée",
      description: "Votre demande de changement de plan a été envoyée avec succès",
    });
    setShowUpgradeDialog(false);
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-24 bg-gray-200 rounded mb-6"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Mon abonnement</h1>
        <p className="text-gray-600">Gérez votre abonnement et consultez vos transactions</p>
      </div>

      {abonnement ? (
        <Tabs defaultValue="resume">
          <TabsList>
            <TabsTrigger value="resume">Résumé</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
            <TabsTrigger value="plans">Comparer les plans</TabsTrigger>
          </TabsList>

          <TabsContent value="resume" className="space-y-6 mt-4">
            {/* Carte d'abonnement actuel */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <CardTitle className="text-xl flex items-center gap-2">
                      Plan {abonnement.plan.nom}
                      <Badge className={getColorByStatus(abonnement.statut)}>
                        {traduireStatut(abonnement.statut)}
                      </Badge>
                    </CardTitle>
                    <CardDescription className="mt-1">{abonnement.plan.description}</CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold">{abonnement.plan.prix}€</div>
                    <div className="text-sm text-gray-500">
                      {abonnement.plan.facturation === 'mensuel' ? 'par mois' : 
                       abonnement.plan.facturation === 'annuel' ? 'par an' : 'paiement unique'}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 pb-1">
                <div className="flex flex-col sm:flex-row justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-sm text-gray-500">Date de début</div>
                    <div className="font-medium">{formatDate(abonnement.dateDebut)}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-gray-500">Date d'expiration</div>
                    <div className="font-medium">{formatDate(abonnement.dateExpiration)}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-gray-500">Prochaine facturation</div>
                    <div className="font-medium">{formatDate(abonnement.dateExpiration)}</div>
                  </div>
                </div>

                {/* Limites et utilisation */}
                <div>
                  <h3 className="font-medium mb-4">Utilisation actuelle</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Utilisateurs ({abonnement.limites.utilisateurs.utilises}/{abonnement.limites.utilisateurs.max})</span>
                        <span className="text-gray-500">{Math.round((abonnement.limites.utilisateurs.utilises / abonnement.limites.utilisateurs.max) * 100)}%</span>
                      </div>
                      <Progress value={(abonnement.limites.utilisateurs.utilises / abonnement.limites.utilisateurs.max) * 100} />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Clients ({abonnement.limites.clients.utilises}/{abonnement.limites.clients.max})</span>
                        <span className="text-gray-500">{Math.round((abonnement.limites.clients.utilises / abonnement.limites.clients.max) * 100)}%</span>
                      </div>
                      <Progress value={(abonnement.limites.clients.utilises / abonnement.limites.clients.max) * 100} />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Rendez-vous ({abonnement.limites.rdv.utilises}/{abonnement.limites.rdv.max})</span>
                        <span className="text-gray-500">{Math.round((abonnement.limites.rdv.utilises / abonnement.limites.rdv.max) * 100)}%</span>
                      </div>
                      <Progress value={(abonnement.limites.rdv.utilises / abonnement.limites.rdv.max) * 100} />
                    </div>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex justify-between pt-4 border-t">
                <div>
                  {abonnement.limites.clients.utilises >= abonnement.limites.clients.max * 0.8 && (
                    <div className="flex items-center text-yellow-600 text-sm">
                      <AlertTriangle className="w-4 h-4 mr-1" />
                      Vous approchez de votre limite de clients
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline">Gérer le paiement</Button>
                  <Button onClick={handleUpgrade}>Mettre à niveau</Button>
                </div>
              </CardFooter>
            </Card>

            {/* Fonctionnalités du plan */}
            <Card>
              <CardHeader>
                <CardTitle>Fonctionnalités incluses</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {abonnement.plan.fonctionnalites.map(feature => (
                    <li key={feature.id} className="flex items-start gap-3">
                      {feature.inclus ? (
                        <Check className="w-5 h-5 text-green-500 mt-0.5" />
                      ) : (
                        <X className="w-5 h-5 text-gray-400 mt-0.5" />
                      )}
                      <div>
                        <div className={`font-medium ${feature.inclus ? 'text-gray-900' : 'text-gray-500'}`}>
                          {feature.nom}
                        </div>
                        {feature.description && (
                          <div className={`text-sm ${feature.inclus ? 'text-gray-600' : 'text-gray-400'}`}>
                            {feature.description}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="transactions" className="space-y-6 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Historique des transactions</CardTitle>
              </CardHeader>
              <CardContent>
                {transactions.length > 0 ? (
                  <div className="space-y-4">
                    {transactions.map(transaction => (
                      <div 
                        key={transaction.id} 
                        className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border rounded-lg"
                      >
                        <div>
                          <div className="font-medium">{transaction.description}</div>
                          <div className="text-sm text-gray-500">
                            {formatDate(transaction.date)} • {transaction.methode}
                          </div>
                          {transaction.reference && (
                            <div className="text-xs text-gray-500">
                              Référence: {transaction.reference}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center mt-2 sm:mt-0">
                          <Badge className={getColorByStatus(transaction.statut)}>
                            {traduireStatut(transaction.statut)}
                          </Badge>
                          <span className="ml-3 font-semibold">{transaction.montant}€</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <p className="text-gray-500">Aucune transaction n'a été enregistrée</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="plans" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Comparer les plans</CardTitle>
                <CardDescription>
                  Trouvez le plan qui correspond le mieux à vos besoins
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="text-left">
                      <tr>
                        <th className="py-4 pr-4 font-medium text-gray-500">Fonctionnalités</th>
                        {plansDisponibles.map(plan => (
                          <th key={plan.id} className="px-4 py-4">
                            <div className="text-lg font-semibold">{plan.nom}</div>
                            <div className="text-gray-500">{plan.prix}€/{plan.facturation}</div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      <tr>
                        <td className="py-4 pr-4 font-medium">Utilisateurs</td>
                        {plansDisponibles.map(plan => (
                          <td key={`${plan.id}-users`} className="px-4 py-4">
                            {plan.limiteUtilisateurs}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-4 pr-4 font-medium">Clients</td>
                        {plansDisponibles.map(plan => (
                          <td key={`${plan.id}-clients`} className="px-4 py-4">
                            {plan.limiteClients}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-4 pr-4 font-medium">RDV/mois</td>
                        {plansDisponibles.map(plan => (
                          <td key={`${plan.id}-rdv`} className="px-4 py-4">
                            {plan.limiteRdv}
                          </td>
                        ))}
                      </tr>
                      
                      {/* Les fonctionnalités communes à tous les plans */}
                      <tr>
                        <td colSpan={plansDisponibles.length + 1} className="pt-6 pb-2">
                          <div className="font-semibold text-gray-900">Fonctionnalités</div>
                        </td>
                      </tr>
                      
                      {/* Pour chaque fonctionnalité possible */}
                      {[
                        { id: 'f1', nom: 'Gestion des rendez-vous' },
                        { id: 'f2', nom: 'Rappels automatiques' },
                        { id: 'f3', nom: 'Analyse avancée' },
                        { id: 'f4', nom: 'Intégration calendrier' },
                      ].map(feature => (
                        <tr key={feature.id}>
                          <td className="py-4 pr-4 font-medium">{feature.nom}</td>
                          {plansDisponibles.map(plan => {
                            const planFeature = plan.fonctionnalites.find(f => f.id === feature.id);
                            return (
                              <td key={`${plan.id}-${feature.id}`} className="px-4 py-4">
                                {planFeature?.inclus ? (
                                  <Check className="w-5 h-5 text-green-500" />
                                ) : (
                                  <X className="w-5 h-5 text-gray-300" />
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}

                      {/* Actions */}
                      <tr>
                        <td className="py-6"></td>
                        {plansDisponibles.map(plan => (
                          <td key={`${plan.id}-action`} className="px-4 py-6">
                            {plan.id === abonnement.plan.id ? (
                              <Button variant="outline" disabled>Plan actuel</Button>
                            ) : (
                              <Button 
                                onClick={() => handleChangePlan(plan.id)} 
                                variant={plan.recommande ? "default" : "outline"}
                              >
                                {plan.prix > abonnement.plan.prix ? "Mettre à niveau" : "Changer de plan"}
                              </Button>
                            )}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      ) : (
        <Card>
          <CardContent className="py-10 text-center">
            <div className="mx-auto w-12 h-12 bg-blue-100 flex items-center justify-center rounded-full mb-4">
              <AlertTriangle className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Aucun abonnement actif</h3>
            <p className="text-gray-500 mb-6">
              Vous n'avez pas d'abonnement actif. Veuillez choisir un plan pour continuer.
            </p>
            <Button onClick={handleUpgrade}>Choisir un plan</Button>
          </CardContent>
        </Card>
      )}

      {/* Dialogue de mise à niveau */}
      <Dialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Choisir un plan</DialogTitle>
            <DialogDescription>
              Sélectionnez le plan qui correspond le mieux à vos besoins
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4 max-h-[70vh] overflow-y-auto pb-4">
            {plansDisponibles
              .filter(plan => plan.id !== 'plan-1') // Filtrer le plan gratuit
              .map(plan => (
                <Card key={plan.id} className={plan.recommande ? "border-blue-500" : ""}>
                  {plan.recommande && (
                    <div className="bg-blue-500 text-white py-1 px-4 text-xs font-medium text-center">
                      Recommandé
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle>{plan.nom}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                    <div className="mt-2">
                      <div className="text-2xl font-bold">{plan.prix}€/{plan.facturation}</div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-2">
                      <li className="flex items-center">
                        <Users className="w-4 h-4 text-gray-400 mr-2" />
                        <span>{plan.limiteUtilisateurs} utilisateurs</span>
                      </li>
                      <li className="flex items-center">
                        <Users className="w-4 h-4 text-gray-400 mr-2" />
                        <span>Jusqu'à {plan.limiteClients} clients</span>
                      </li>
                      <li className="flex items-center">
                        <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                        <span>{plan.limiteRdv} rendez-vous/mois</span>
                      </li>
                    </ul>

                    <div>
                      <div className="font-medium mb-2">Fonctionnalités clés:</div>
                      <ul className="space-y-1">
                        {plan.fonctionnalites
                          .filter(f => f.inclus)
                          .map(feature => (
                            <li key={feature.id} className="flex items-center">
                              <Check className="w-4 h-4 text-green-500 mr-2" />
                              <span className="text-sm">{feature.nom}</span>
                            </li>
                          ))}
                      </ul>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      onClick={() => handleChangePlan(plan.id)}
                      className="w-full"
                      variant={plan.id === abonnement?.plan.id ? "outline" : "default"}
                      disabled={plan.id === abonnement?.plan.id}
                    >
                      {plan.id === abonnement?.plan.id ? "Plan actuel" : "Choisir ce plan"}
                    </Button>
                  </CardFooter>
                </Card>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUpgradeDialog(false)}>
              Annuler
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AbonnementOperateur;
