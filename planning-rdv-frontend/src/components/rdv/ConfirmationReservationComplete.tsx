import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  Phone, 
  Mail, 
  MapPin, 
  User, 
  Check, 
  Copy, 
  Printer, 
  Share2,
  Download,
  ArrowLeft
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface ConfirmationReservationCompleteProps {
  rendezVous: {
    id: string;
    codeConfirmation: string;
    dateHeure: string;
    type: {
      nom: string;
      description?: string;
      couleur: string;
      duree: number;
    };
    operateur: {
      nom: string;
      adresse?: string;
      telephone?: string;
      email?: string;
      logo?: string;
    };
    client: {
      prenom: string;
      nom: string;
      email: string;
      telephone: string;
    };
    statut: string;
    commentaires?: string;
  };
  onPrendre?: () => void; // Pour prendre un autre rendez-vous
}

const ConfirmationReservationComplete: React.FC<ConfirmationReservationCompleteProps> = ({ 
  rendezVous,
  onPrendre
}) => {
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const dateRdv = new Date(rendezVous.dateHeure);
  
  // Format de la date française
  const dateFormatee = dateRdv.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  // Format de l'heure
  const heureFormatee = dateRdv.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  });

  // Copier le code de confirmation dans le presse-papiers
  const copierCode = () => {
    navigator.clipboard.writeText(rendezVous.codeConfirmation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Générer un lien calendrier (Google Calendar)
  const genererCalendar = () => {
    const debut = new Date(rendezVous.dateHeure);
    const fin = new Date(debut.getTime() + rendezVous.type.duree * 60000);
    
    const details = [
      `Rendez-vous avec ${rendezVous.operateur.nom}`,
      `Type: ${rendezVous.type.nom}`,
      rendezVous.operateur.adresse ? `Adresse: ${rendezVous.operateur.adresse}` : '',
      rendezVous.operateur.telephone ? `Téléphone: ${rendezVous.operateur.telephone}` : '',
      `Code de confirmation: ${rendezVous.codeConfirmation}`,
      rendezVous.commentaires ? `Notes: ${rendezVous.commentaires}` : ''
    ].filter(Boolean).join('\\n');

    const formatDate = (date: Date) => {
      return date.toISOString().replace(/-|:|\.\d+/g, '');
    };

    return `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(rendezVous.type.nom)}&dates=${formatDate(debut)}/${formatDate(fin)}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(rendezVous.operateur.adresse || '')}&sf=true&output=xml`;
  };

  // Générer un iCalendar pour télécharger
  const genererICalFile = () => {
    const debut = new Date(rendezVous.dateHeure);
    const fin = new Date(debut.getTime() + rendezVous.type.duree * 60000);
    
    const formatDate = (date: Date) => {
      return date.toISOString().replace(/-|:|\.\d+/g, '');
    };

    const icalContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//aplanning//NONSGML v1.0//FR',
      'BEGIN:VEVENT',
      `UID:${rendezVous.id}@aplanning.fr`,
      `DTSTAMP:${formatDate(new Date())}`,
      `DTSTART:${formatDate(debut)}`,
      `DTEND:${formatDate(fin)}`,
      `SUMMARY:${rendezVous.type.nom}`,
      `DESCRIPTION:Rendez-vous avec ${rendezVous.operateur.nom}\\nCode: ${rendezVous.codeConfirmation}${rendezVous.commentaires ? '\\nNotes: ' + rendezVous.commentaires : ''}`,
      `LOCATION:${rendezVous.operateur.adresse || ''}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icalContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `rendez-vous-${rendezVous.type.nom.replace(/\s+/g, '-')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const navigatorCanShare = typeof navigator !== 'undefined' && 
                         typeof navigator.share === 'function';
                         
  const partagerRdv = () => {
    if (navigatorCanShare) {
      navigator.share({
        title: `Rendez-vous ${rendezVous.type.nom}`,
        text: `J'ai un rendez-vous ${rendezVous.type.nom} le ${dateFormatee} à ${heureFormatee} avec ${rendezVous.operateur.nom}. Code de confirmation: ${rendezVous.codeConfirmation}`,
      }).catch(error => console.log('Partage annulé', error));
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      {/* En-tête avec animation */}
      <div className="text-center animate-fade-in-down">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
          <Check className="h-10 w-10 text-green-600" />
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          Rendez-vous confirmé
        </h1>
        <p className="text-gray-600">
          Votre rendez-vous a été enregistré avec succès. Un email de confirmation vous a été envoyé.
        </p>
      </div>

      {/* Code de confirmation */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center">
            <div className="text-sm font-medium text-gray-500 mb-1">
              Votre code de confirmation
            </div>
            <div className="text-2xl font-bold tracking-widest text-gray-900 mb-2">
              {rendezVous.codeConfirmation}
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={copierCode}
                className="flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                {copied ? 'Copié' : 'Copier'}
              </Button>
            </div>
            {copied && (
              <p className="text-xs text-green-600 mt-1">Code copié dans le presse-papiers !</p>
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
              <Calendar className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900">
                  {dateFormatee}
                </p>
                <p className="text-sm text-gray-600">Date du rendez-vous</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900">
                  {heureFormatee} • {rendezVous.type.duree} min
                </p>
                <p className="text-sm text-gray-600">Heure et durée</p>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <div className="flex items-start gap-3 mb-4">
              <div 
                className="w-4 h-4 rounded-full mt-1 flex-shrink-0"
                style={{ backgroundColor: rendezVous.type.couleur || '#3b82f6' }}
              ></div>
              <div>
                <p className="font-medium text-gray-900">{rendezVous.type.nom}</p>
                {rendezVous.type.description && (
                  <p className="text-sm text-blue-800">{rendezVous.type.description}</p>
                )}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                {rendezVous.operateur.nom}
              </h3>
              {rendezVous.operateur.adresse && (
                <div className="flex items-start gap-2 mb-2 text-sm">
                  <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-600">{rendezVous.operateur.adresse}</span>
                </div>
              )}
              {rendezVous.operateur.telephone && (
                <div className="flex items-center gap-2 mb-2 text-sm">
                  <Phone className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  <span className="text-gray-600">{rendezVous.operateur.telephone}</span>
                </div>
              )}
              {rendezVous.operateur.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  <span className="text-gray-600">{rendezVous.operateur.email}</span>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Vos coordonnées</h3>
            <div className="flex items-center gap-2 mb-1 text-sm">
              <User className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">
                {rendezVous.client.prenom} {rendezVous.client.nom}
              </span>
            </div>
            <div className="flex items-center gap-2 mb-1 text-sm">
              <Mail className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">{rendezVous.client.email}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Phone className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">{rendezVous.client.telephone}</span>
            </div>
          </div>

          {rendezVous.commentaires && (
            <div className="border-t border-gray-100 pt-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Informations complémentaires</h3>
              <div className="p-3 bg-gray-50 rounded text-sm text-gray-600">
                {rendezVous.commentaires}
              </div>
            </div>
          )}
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
              className="flex items-center gap-2 h-auto p-4 justify-start"
              onClick={() => window.open(genererCalendar(), '_blank')}
            >
              <Calendar className="w-5 h-5 text-blue-600" />
              <div className="text-left">
                <div className="font-medium">Ajouter au calendrier</div>
                <div className="text-sm text-gray-600">Google Calendar</div>
              </div>
            </Button>
            
            <Button
              variant="outline"
              className="flex items-center gap-2 h-auto p-4 justify-start"
              onClick={genererICalFile}
            >
              <Download className="w-5 h-5 text-blue-600" />
              <div className="text-left">
                <div className="font-medium">Télécharger</div>
                <div className="text-sm text-gray-600">Format iCal (.ics)</div>
              </div>
            </Button>
            
            <Button
              variant="outline"
              className="flex items-center gap-2 h-auto p-4 justify-start"
              onClick={() => window.print()}
            >
              <Printer className="w-5 h-5 text-blue-600" />
              <div className="text-left">
                <div className="font-medium">Imprimer</div>
                <div className="text-sm text-gray-600">Version imprimable</div>
              </div>
            </Button>
            
            {navigatorCanShare && (
              <Button
                variant="outline"
                className="flex items-center gap-2 h-auto p-4 justify-start"
                onClick={partagerRdv}
              >
                <Share2 className="w-5 h-5 text-blue-600" />
                <div className="text-left">
                  <div className="font-medium">Partager</div>
                  <div className="text-sm text-gray-600">Envoyer les détails</div>
                </div>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Boutons de navigation */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-2">
        <Button
          variant="ghost"
          className="flex items-center gap-2"
          onClick={() => navigate('/client/rdv')}
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à mes rendez-vous
        </Button>
        
        <Button
          className="flex items-center gap-2"
          onClick={onPrendre || (() => navigate('/client/nouveau-rdv'))}
        >
          <Calendar className="w-4 h-4" />
          Prendre un autre rendez-vous
        </Button>
      </div>
    </div>
  );
};

export default ConfirmationReservationComplete;
