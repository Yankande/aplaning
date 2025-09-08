import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Calendar, Clock, Mail, Phone, Home, Copy } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TypeRdv {
  _id: string;
  nom: string;
  description: string;
  duree: number;
  couleur: string;
}

interface Creneau {
  dateHeure: Date;
  duree: number;
  disponible: boolean;
}

interface ConfirmationReservationProps {
  typeRdv: TypeRdv;
  creneau: Creneau;
  confirmationCode: string;
  onRetourAccueil: () => void;
  onNouvelleReservation: () => void;
}

const ConfirmationReservation: React.FC<ConfirmationReservationProps> = ({
  typeRdv,
  creneau,
  confirmationCode,
  onRetourAccueil,
  onNouvelleReservation
}) => {
  const [copied, setCopied] = React.useState(false);

  const copierCodeConfirmation = async () => {
    try {
      await navigator.clipboard.writeText(confirmationCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Erreur lors de la copie:', error);
    }
  };

  const genererCalendar = () => {
    const debut = format(creneau.dateHeure, "yyyyMMdd'T'HHmmss");
    const fin = format(new Date(creneau.dateHeure.getTime() + creneau.duree * 60000), "yyyyMMdd'T'HHmmss");
    const titre = encodeURIComponent(`Rendez-vous - ${typeRdv.nom}`);
    const description = encodeURIComponent(`Votre rendez-vous ${typeRdv.nom}. Code de confirmation: ${confirmationCode}`);
    
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${titre}&dates=${debut}/${fin}&details=${description}`;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Confirmation principale */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-6 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-green-800 mb-2">
            Réservation confirmée !
          </h1>
          
          <p className="text-green-700 mb-4">
            Votre rendez-vous a été enregistré avec succès.
          </p>
          
          <div className="bg-white rounded-lg p-4 border border-green-200">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-sm font-medium text-gray-600">Code de confirmation :</span>
              <Button
                variant="outline"
                size="sm"
                onClick={copierCodeConfirmation}
                className="flex items-center gap-1 h-8"
              >
                <span className="font-mono font-bold text-blue-600">{confirmationCode}</span>
                <Copy className="w-3 h-3" />
              </Button>
            </div>
            {copied && (
              <p className="text-xs text-green-600">Code copié dans le presse-papiers !</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Détails du rendez-vous */}
      <Card>
        <CardHeader>
          <CardTitle>Détails de votre rendez-vous</CardTitle>
          <CardDescription>
            Conservez ces informations pour votre rendez-vous
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Calendar className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">
                  {format(creneau.dateHeure, 'EEEE d MMMM yyyy', { locale: fr })}
                </p>
                <p className="text-sm text-gray-600">Date du rendez-vous</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">
                  {format(creneau.dateHeure, 'HH:mm')} ({creneau.duree} min)
                </p>
                <p className="text-sm text-gray-600">Heure et durée</p>
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">{typeRdv.nom}</h3>
            <p className="text-sm text-blue-800">{typeRdv.description}</p>
          </div>
        </CardContent>
      </Card>

      {/* Actions rapides */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              variant="outline"
              className="flex items-center gap-2 h-auto p-4"
              onClick={() => window.open(genererCalendar(), '_blank')}
            >
              <Calendar className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">Ajouter au calendrier</div>
                <div className="text-sm text-gray-600">Google Calendar</div>
              </div>
            </Button>
            
            <Button
              variant="outline"
              className="flex items-center gap-2 h-auto p-4"
              onClick={() => window.print()}
            >
              <Mail className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">Imprimer</div>
                <div className="text-sm text-gray-600">Confirmation de RDV</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Informations importantes */}
      <Card className="border-amber-200 bg-amber-50">
        <CardHeader>
          <CardTitle className="text-amber-800">Informations importantes</CardTitle>
        </CardHeader>
        
        <CardContent className="text-amber-800 space-y-3">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Email de confirmation</p>
              <p className="text-sm">Un email de confirmation a été envoyé à votre adresse. Vérifiez votre boîte de réception et vos spams.</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Rappel téléphonique</p>
              <p className="text-sm">Vous recevrez un rappel par SMS la veille de votre rendez-vous.</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Home className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Présentation</p>
              <p className="text-sm">Présentez-vous 10 minutes avant l'heure de votre rendez-vous avec une pièce d'identité.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Boutons d'action */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          variant="outline"
          onClick={onNouvelleReservation}
          className="flex items-center gap-2"
        >
          <Calendar className="w-4 h-4" />
          Nouvelle réservation
        </Button>
        
        <Button
          onClick={onRetourAccueil}
          className="flex items-center gap-2"
        >
          <Home className="w-4 h-4" />
          Retour à l'accueil
        </Button>
      </div>

      {/* Contact */}
      <Card className="bg-gray-50">
        <CardContent className="p-4 text-center">
          <p className="text-sm text-gray-600 mb-2">
            <strong>Besoin d'aide ?</strong>
          </p>
          <p className="text-xs text-gray-500">
            Contactez-nous au <span className="font-medium">01 23 45 67 89</span> ou par email à{' '}
            <span className="font-medium">contact@planning.gouv.fr</span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ConfirmationReservation;
