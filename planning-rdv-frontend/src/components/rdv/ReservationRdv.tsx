import React, { useState } from 'react';
import TypesRdvList from './TypesRdvList';
import CreneauxDisponibles from './CreneauxDisponibles';
import FormulaireReservation from './FormulaireReservation';
import ConfirmationReservation from './ConfirmationReservation';

interface TypeRdv {
  _id: string;
  nom: string;
  description: string;
  duree: number;
  couleur: string;
  creneauxDisponibles: Array<{
    jourSemaine: number;
    heureDebut: string;
    heureFin: string;
    intervalleMinutes: number;
    actif: boolean;
  }>;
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

type EtapeReservation = 'types' | 'creneaux' | 'formulaire' | 'confirmation';

const ReservationRdv: React.FC = () => {
  const [etapeActuelle, setEtapeActuelle] = useState<EtapeReservation>('types');
  const [typeSelectionne, setTypeSelectionne] = useState<TypeRdv | null>(null);
  const [creneauSelectionne, setCreneauSelectionne] = useState<Creneau | null>(null);
  const [codeConfirmation, setCodeConfirmation] = useState<string>('');

  const handleSelectionType = (type: TypeRdv) => {
    setTypeSelectionne(type);
    setEtapeActuelle('creneaux');
  };

  const handleSelectionCreneau = (creneau: Creneau) => {
    setCreneauSelectionne(creneau);
    setEtapeActuelle('formulaire');
  };

  const handleSuccessReservation = (confirmation: string) => {
    setCodeConfirmation(confirmation);
    setEtapeActuelle('confirmation');
  };

  const handleRetourTypes = () => {
    setTypeSelectionne(null);
    setCreneauSelectionne(null);
    setCodeConfirmation('');
    setEtapeActuelle('types');
  };

  const handleRetourCreneaux = () => {
    setCreneauSelectionne(null);
    setEtapeActuelle('creneaux');
  };

  const handleNouvelleReservation = () => {
    setTypeSelectionne(null);
    setCreneauSelectionne(null);
    setCodeConfirmation('');
    setEtapeActuelle('types');
  };

  const handleRetourAccueil = () => {
    // Ici, vous pourriez rediriger vers la page d'accueil de l'application
    window.location.href = '/';
  };

  const renderEtapeActuelle = () => {
    switch (etapeActuelle) {
      case 'types':
        return (
          <TypesRdvList onSelectType={handleSelectionType} />
        );

      case 'creneaux':
        if (!typeSelectionne) {
          setEtapeActuelle('types');
          return null;
        }
        return (
          <CreneauxDisponibles
            typeRdv={typeSelectionne}
            onBack={handleRetourTypes}
            onSelectCreneau={handleSelectionCreneau}
          />
        );

      case 'formulaire':
        if (!typeSelectionne || !creneauSelectionne) {
          setEtapeActuelle('types');
          return null;
        }
        return (
          <FormulaireReservation
            typeRdv={typeSelectionne}
            creneau={creneauSelectionne}
            onBack={handleRetourCreneaux}
            onSuccess={handleSuccessReservation}
          />
        );

      case 'confirmation':
        if (!typeSelectionne || !creneauSelectionne || !codeConfirmation) {
          setEtapeActuelle('types');
          return null;
        }
        return (
          <ConfirmationReservation
            typeRdv={typeSelectionne}
            creneau={creneauSelectionne}
            confirmationCode={codeConfirmation}
            onRetourAccueil={handleRetourAccueil}
            onNouvelleReservation={handleNouvelleReservation}
          />
        );

      default:
        return <TypesRdvList onSelectType={handleSelectionType} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="container mx-auto px-4">
        {/* Indicateur d'étapes */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            {[
              { key: 'types', label: 'Type de RDV' },
              { key: 'creneaux', label: 'Créneaux' },
              { key: 'formulaire', label: 'Informations' },
              { key: 'confirmation', label: 'Confirmation' }
            ].map((etape, index) => {
              const estActuel = etape.key === etapeActuelle;
              const estComplete = 
                (etape.key === 'types') ||
                (etape.key === 'creneaux' && ['creneaux', 'formulaire', 'confirmation'].includes(etapeActuelle)) ||
                (etape.key === 'formulaire' && ['formulaire', 'confirmation'].includes(etapeActuelle)) ||
                (etape.key === 'confirmation' && etapeActuelle === 'confirmation');
              
              return (
                <React.Fragment key={etape.key}>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        estComplete
                          ? 'bg-blue-600 text-white'
                          : estActuel
                          ? 'bg-blue-100 text-blue-600 border-2 border-blue-600'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {index + 1}
                    </div>
                    <span
                      className={`mt-2 text-xs font-medium ${
                        estComplete || estActuel ? 'text-blue-600' : 'text-gray-500'
                      }`}
                    >
                      {etape.label}
                    </span>
                  </div>
                  {index < 3 && (
                    <div
                      className={`flex-1 h-0.5 ${
                        (etape.key === 'types' && ['creneaux', 'formulaire', 'confirmation'].includes(etapeActuelle)) ||
                        (etape.key === 'creneaux' && ['formulaire', 'confirmation'].includes(etapeActuelle)) ||
                        (etape.key === 'formulaire' && etapeActuelle === 'confirmation')
                          ? 'bg-blue-600'
                          : 'bg-gray-200'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Contenu de l'étape actuelle */}
        {renderEtapeActuelle()}
      </div>
    </div>
  );
};

export default ReservationRdv;
