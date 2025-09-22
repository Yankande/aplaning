import React, { useEffect } from 'react';
import { 
    //useParams,
     useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, Calendar, Clock, User, Mail, Phone, ArrowRight, Key } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const ConfirmationRdvPage: React.FC = () => {
  //const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as any;
  
  // Si on accède directement à cette page sans passer par le flux normal,
  // rediriger vers la page d'accueil
  useEffect(() => {
    if (!state) {
      navigate('/');
      return;
    }
    
    // Vérifier si rdvDetails est disponible sous une forme ou une autre
    if (!state.rdvDetails && !state.rdvDetails?.rendezVous) {
      navigate('/');
    }
  }, [state, navigate]);
  
  if (!state) {
    return null; // Pendant la redirection
  }
  
  // Essayer de récupérer les détails du RDV de manière robuste
  const rdvDetails = state.rdvDetails?.rendezVous || state.rdvDetails || {};
  const { clientInfo, message } = state;
  
  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'Date non disponible';
    
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Date invalide';
      return date.toLocaleDateString('fr-FR', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      });
    } catch (error) {
      return "Date invalide";
    }
  };
  
  const formatTime = (dateStr: string) => {
    if (!dateStr) return 'Heure non disponible';
    
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Heure invalide';
      return date.toLocaleTimeString('fr-FR', {
        hour: '2-digit', minute: '2-digit',
      });
    } catch (error) {
      return "Heure invalide";
    }
  };
  
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-16">
      <div className="text-center mb-8 sm:mb-12">
        <div className="inline-flex h-16 w-16 sm:h-24 sm:w-24 items-center justify-center rounded-full bg-green-100 mb-4 sm:mb-6">
          <CheckCircle className="h-8 w-8 sm:h-12 sm:w-12 text-green-600" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">Rendez-vous confirmé !</h1>
        <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
          {message || "Votre rendez-vous a été confirmé avec succès. Un email de confirmation vous a été envoyé."}
        </p>
      </div>
      
      <Card className="shadow-lg border-gray-200 overflow-hidden mb-6 sm:mb-8">
        <div className="h-2 bg-green-500"></div>
        <CardHeader className="bg-gradient-to-r from-gray-50 to-white pb-3 pt-4 sm:pb-4 sm:pt-5 px-4 sm:px-6 border-b border-gray-100">
          <CardTitle className="text-lg sm:text-xl font-semibold flex items-center">
            Détails de votre rendez-vous
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-gray-500 mr-2 sm:mr-3 flex-shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm text-gray-500">Date</div>
                  <div className="font-medium text-sm sm:text-base">{formatDate(rdvDetails.dateHeure)}</div>
                </div>
              </div>
              
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-gray-500 mr-2 sm:mr-3 flex-shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm text-gray-500">Heure</div>
                  <div className="font-medium text-sm sm:text-base">{formatTime(rdvDetails.dateHeure)}</div>
                </div>
              </div>
              
              {rdvDetails.typeRdv && rdvDetails.typeRdv.nom ? (
                <div className="flex items-center">
                  <div className="h-5 w-5 flex items-center justify-center text-gray-500 mr-2 sm:mr-3 flex-shrink-0">
                    <span className="text-lg"></span>
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm text-gray-500">Type de rendez-vous</div>
                    <div className="font-medium text-sm sm:text-base">{rdvDetails.typeRdv.nom}</div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center">
                  <div className="h-5 w-5 flex items-center justify-center text-gray-500 mr-2 sm:mr-3 flex-shrink-0">
                    <span className="text-lg"></span>
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm text-gray-500">Type de rendez-vous</div>
                    <div className="font-medium text-sm sm:text-base">Consultation</div>
                  </div>
                </div>
              )}
              
              <div className="flex items-center">
                <User className="h-5 w-5 text-gray-500 mr-2 sm:mr-3 flex-shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm text-gray-500">Nom</div>
                  <div className="font-medium text-sm sm:text-base">{clientInfo.prenom} {clientInfo.nom}</div>
                </div>
              </div>
            </div>
            
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center">
                <Mail className="h-5 w-5 text-gray-500 mr-2 sm:mr-3 flex-shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm text-gray-500">Email</div>
                  <div className="font-medium text-sm sm:text-base break-all">{clientInfo.email}</div>
                </div>
              </div>
              
              {clientInfo.telephone && (
                <div className="flex items-center">
                  <Phone className="h-5 w-5 text-gray-500 mr-2 sm:mr-3 flex-shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm text-gray-500">Téléphone</div>
                    <div className="font-medium text-sm sm:text-base">{clientInfo.telephone}</div>
                  </div>
                </div>
              )}
              
              <div className="flex items-center">
                <Key className="h-5 w-5 text-gray-500 mr-2 sm:mr-3 flex-shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm text-gray-500">Mot de passe temporaire</div>
                  <div className="font-medium text-sm sm:text-base">client123</div>
                </div>
              </div>
            </div>
          </div>
          
          <Separator className="my-4 sm:my-6" />
          
          <div className="bg-green-50 p-3 sm:p-4 rounded-lg border border-green-100">
            <h3 className="font-medium text-green-800 mb-1 sm:mb-2 text-sm sm:text-base">Instructions</h3>
            <p className="text-green-700 text-xs sm:text-sm">
              Un email de confirmation contenant tous les détails de votre rendez-vous a été envoyé à votre adresse email.
              Si vous ne le voyez pas, pensez à vérifier vos dossiers de spam ou de courrier indésirable.
            </p>
            {rdvDetails.codeConfirmation && (
              <p className="text-green-700 text-xs sm:text-sm mt-2">
                <span className="font-semibold">Code de confirmation: </span> 
                {rdvDetails.codeConfirmation}
              </p>
            )}
          </div>
          
          <div className="flex justify-center mt-6 sm:mt-8">
            <Button 
              onClick={() => navigate('/client/login')}
              className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto text-sm sm:text-base"
            >
              Se connecter à mon compte
              <ArrowRight className="ml-2 h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <div className="text-center">
        <Button 
          variant="outline" 
          onClick={() => navigate('/')}
          className="mx-auto text-sm sm:text-base"
        >
          Retourner à l'accueil
        </Button>
      </div>
    </div>
  );
};

export default ConfirmationRdvPage;
