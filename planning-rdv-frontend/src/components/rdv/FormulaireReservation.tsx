import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Calendar, Clock, User, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TypeRdv {
  _id: string;
  nom: string;
  description: string;
  duree: number;
  couleur: string;
  formulaire?: {
    champs: Array<{
      nom: string;
      type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'date';
      label: string;
      obligatoire: boolean;
      options?: string[];
      placeholder?: string;
    }>;
  };
}

interface Creneau {
  dateHeure: Date;
  duree: number;
  disponible: boolean;
}

interface FormulaireReservationProps {
  typeRdv: TypeRdv;
  creneau: Creneau;
  onBack: () => void;
  onSuccess: (confirmation: string) => void;
}

const FormulaireReservation: React.FC<FormulaireReservationProps> = ({
  typeRdv,
  creneau,
  onBack,
  onSuccess
}) => {
  const [formData, setFormData] = useState<{ [key: string]: string }>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  // Champs par défaut pour les informations client
  const champsParDefaut = [
    {
      nom: 'nom',
      type: 'text' as const,
      label: 'Nom',
      obligatoire: true,
      placeholder: 'Votre nom de famille'
    },
    {
      nom: 'prenom',
      type: 'text' as const,
      label: 'Prénom',
      obligatoire: true,
      placeholder: 'Votre prénom'
    },
    {
      nom: 'email',
      type: 'email' as const,
      label: 'Email',
      obligatoire: true,
      placeholder: 'votre.email@exemple.fr'
    },
    {
      nom: 'telephone',
      type: 'tel' as const,
      label: 'Téléphone',
      obligatoire: true,
      placeholder: '01 23 45 67 89'
    }
  ];

  // Combiner les champs par défaut avec les champs personnalisés du formulaire
  const tousLesChamps = [
    ...champsParDefaut,
    ...(typeRdv.formulaire?.champs || [])
  ];

  const handleInputChange = (nom: string, value: string) => {
    setFormData(prev => ({ ...prev, [nom]: value }));
    
    // Supprimer l'erreur si le champ est maintenant rempli
    if (errors[nom] && value.trim()) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[nom];
        return newErrors;
      });
    }
  };

  const validerFormulaire = (): boolean => {
    const nouvellesErreurs: { [key: string]: string } = {};

    tousLesChamps.forEach(champ => {
      const value = formData[champ.nom];
      
      if (champ.obligatoire && (!value || !value.trim())) {
        nouvellesErreurs[champ.nom] = `Le champ ${champ.label} est obligatoire`;
      } else if (value && value.trim()) {
        // Validations spécifiques par type
        switch (champ.type) {
          case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
              nouvellesErreurs[champ.nom] = 'Format d\'email invalide';
            }
            break;
          case 'tel':
            const telRegex = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/;
            if (!telRegex.test(value.replace(/\s/g, ''))) {
              nouvellesErreurs[champ.nom] = 'Format de téléphone invalide';
            }
            break;
        }
      }
    });

    setErrors(nouvellesErreurs);
    return Object.keys(nouvellesErreurs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validerFormulaire()) {
      return;
    }

    setLoading(true);

    try {
      // Simulation de l'appel API
      setTimeout(() => {
        const confirmation = `RDV${Date.now().toString().slice(-6)}`;
        onSuccess(confirmation);
        setLoading(false);
      }, 1500);
      
    } catch (error) {
      console.error('Erreur lors de la réservation:', error);
      setErrors({ general: 'Une erreur est survenue lors de la réservation' });
      setLoading(false);
    }
  };

  const renderChamp = (champ: typeof tousLesChamps[0]) => {
    const value = formData[champ.nom] || '';
    const error = errors[champ.nom];

    switch (champ.type) {
      case 'textarea':
        return (
          <div key={champ.nom} className="space-y-2">
            <Label htmlFor={champ.nom}>
              {champ.label}
              {champ.obligatoire && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Textarea
              id={champ.nom}
              placeholder={champ.placeholder}
              value={value}
              onChange={(e) => handleInputChange(champ.nom, e.target.value)}
              className={error ? 'border-red-500' : ''}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'select':
        return (
          <div key={champ.nom} className="space-y-2">
            <Label htmlFor={champ.nom}>
              {champ.label}
              {champ.obligatoire && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <select
              id={champ.nom}
              value={value}
              onChange={(e) => handleInputChange(champ.nom, e.target.value)}
              className={`w-full px-3 py-2 border rounded-md ${error ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Sélectionnez une option</option>
              {champ.options?.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      default:
        return (
          <div key={champ.nom} className="space-y-2">
            <Label htmlFor={champ.nom}>
              {champ.label}
              {champ.obligatoire && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Input
              id={champ.nom}
              type={champ.type}
              placeholder={champ.placeholder}
              value={value}
              onChange={(e) => handleInputChange(champ.nom, e.target.value)}
              className={error ? 'border-red-500' : ''}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={onBack}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux créneaux
        </Button>
        
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900">Réserver un rendez-vous</h2>
          <p className="text-sm text-gray-600">{typeRdv.nom}</p>
        </div>
        
        <div></div>
      </div>

      {/* Récapitulatif du créneau */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-blue-700">
                <Calendar className="w-5 h-5" />
                <span className="font-medium">
                  {format(creneau.dateHeure, 'EEEE d MMMM yyyy', { locale: fr })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-blue-700">
                <Clock className="w-5 h-5" />
                <span className="font-medium">
                  {format(creneau.dateHeure, 'HH:mm')} ({creneau.duree} min)
                </span>
              </div>
            </div>
            <div className="text-sm text-blue-600 font-medium">
              {typeRdv.nom}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Formulaire */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Vos informations
          </CardTitle>
          <CardDescription>
            Remplissez les informations ci-dessous pour confirmer votre rendez-vous
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Erreur générale */}
            {errors.general && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{errors.general}</p>
              </div>
            )}

            {/* Champs du formulaire */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tousLesChamps.map(renderChamp)}
            </div>

            {/* Boutons */}
            <div className="flex justify-end gap-3 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                disabled={loading}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Réservation en cours...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Confirmer la réservation
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Information légale */}
      <Card className="bg-gray-50">
        <CardContent className="p-4">
          <p className="text-xs text-gray-600 text-center">
            En confirmant votre réservation, vous acceptez nos conditions d'utilisation. 
            Un email de confirmation vous sera envoyé à l'adresse indiquée.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default FormulaireReservation;
