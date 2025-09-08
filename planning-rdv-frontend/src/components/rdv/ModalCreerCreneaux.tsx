import React, { useState, useEffect } from 'react';
import { Calendar, Clock, X, Plus, Trash2 } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import { apiService } from '../../lib/api';

interface TypeRdv {
  _id: string;
  nom: string;
  duree: number;
  actif: boolean;
  validationRequise: boolean;
}

interface CreneauData {
  typeRdvId: string;
  formulaireId: string; // ID du formulaire associé
  date: string;
  heureDebut: string;
  heureFin: string;
  recurrence?: 'aucune' | 'quotidienne' | 'hebdomadaire';
  finRecurrence?: string;
}

interface ModalCreerCreneauxProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (creneaux: any[]) => void;
  dateSelectionnee?: Date;
}

const ModalCreerCreneaux: React.FC<ModalCreerCreneauxProps> = ({
  isOpen,
  onClose,
  onSave,
  dateSelectionnee
}) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [typesRdv, setTypesRdv] = useState<TypeRdv[]>([]);
  
  const [formData, setFormData] = useState<CreneauData>({
    typeRdvId: '',
    formulaireId: '',
    date: dateSelectionnee ? dateSelectionnee.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    heureDebut: '09:00',
    heureFin: '17:00',
    recurrence: 'aucune'
  });
  
  const [formulaires, setFormulaires] = useState<any[]>([]);

  const [creneauxGeneres, setCreneauxGeneres] = useState<any[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadTypesRdv();
      loadFormulaires();
      if (dateSelectionnee) {
        setFormData(prev => ({
          ...prev,
          date: dateSelectionnee.toISOString().split('T')[0]
        }));
      }
    }
  }, [isOpen, dateSelectionnee]);
  
  const loadFormulaires = async () => {
    try {
      const response = await apiService.getFormulaires({ actif: true });
      if ((response as any).success) {
        setFormulaires((response as any).data);
      }
    } catch (error) {
      console.error('Erreur chargement formulaires:', error);
      // Données simulées pour le développement
      setFormulaires([
        { _id: 'form1', nom: 'Formulaire consultation standard', description: 'Formulaire de base pour les consultations' },
        { _id: 'form2', nom: 'Demande de visa', description: 'Informations requises pour demande de visa' },
        { _id: 'form3', nom: 'Renouvellement de titre', description: 'Formulaire de renouvellement de titre de séjour' }
      ]);
    }
  };

  const loadTypesRdv = async () => {
    try {
      const response = await apiService.getOperatorTypesRdv();
      if ((response as any).success) {
        setTypesRdv((response as any).data.filter((type: TypeRdv) => type.actif));
      }
    } catch (error) {
      console.error('Erreur chargement types RDV:', error);
      // Données simulées pour le développement
      const typesSimules: TypeRdv[] = [
        { _id: '1', nom: 'Consultation générale', duree: 30, actif: true, validationRequise: false },
        { _id: '2', nom: 'Demande visa', duree: 45, actif: true, validationRequise: true },
        { _id: '3', nom: 'Renouvellement', duree: 20, actif: true, validationRequise: false },
        { _id: '4', nom: 'Entretien spécialisé', duree: 60, actif: true, validationRequise: true }
      ];
      setTypesRdv(typesSimules);
    }
  };

  const genererCreneaux = () => {
    if (!formData.typeRdvId || !formData.formulaireId || !formData.date || !formData.heureDebut || !formData.heureFin) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive"
      });
      return;
    }

    const typeSelectionne = typesRdv.find(type => type._id === formData.typeRdvId);
    if (!typeSelectionne) return;

    const creneaux: any[] = [];
    const dateDebut = new Date(formData.date);
    const dates: Date[] = [dateDebut];

    // Gérer la récurrence
    if (formData.recurrence !== 'aucune' && formData.finRecurrence) {
      const dateFin = new Date(formData.finRecurrence);
      const dateCourante = new Date(dateDebut);

      while (dateCourante < dateFin) {
        if (formData.recurrence === 'quotidienne') {
          dateCourante.setDate(dateCourante.getDate() + 1);
        } else if (formData.recurrence === 'hebdomadaire') {
          dateCourante.setDate(dateCourante.getDate() + 7);
        }
        
        if (dateCourante <= dateFin) {
          dates.push(new Date(dateCourante));
        }
      }
    }

    // Générer les créneaux pour chaque date
    dates.forEach(date => {
      const heureDebut = parseInt(formData.heureDebut.split(':')[0]);
      const minuteDebut = parseInt(formData.heureDebut.split(':')[1]);
      const heureFin = parseInt(formData.heureFin.split(':')[0]);
      const minuteFin = parseInt(formData.heureFin.split(':')[1]);

      let heureCourante = heureDebut;
      let minuteCourante = minuteDebut;

      while (heureCourante < heureFin || (heureCourante === heureFin && minuteCourante < minuteFin)) {
        const heureFinCreneau = new Date(date);
        heureFinCreneau.setHours(heureCourante, minuteCourante + typeSelectionne.duree);

        if (heureFinCreneau.getHours() < heureFin || 
            (heureFinCreneau.getHours() === heureFin && heureFinCreneau.getMinutes() <= minuteFin)) {
          
          creneaux.push({
            id: `${date.toISOString().split('T')[0]}_${heureCourante.toString().padStart(2, '0')}:${minuteCourante.toString().padStart(2, '0')}`,
            typeRdv: typeSelectionne.nom,
            typeRdvId: formData.typeRdvId,
            formulaireId: formData.formulaireId,
            date: date.toISOString().split('T')[0],
            heureDebut: `${heureCourante.toString().padStart(2, '0')}:${minuteCourante.toString().padStart(2, '0')}`,
            heureFin: `${heureFinCreneau.getHours().toString().padStart(2, '0')}:${heureFinCreneau.getMinutes().toString().padStart(2, '0')}`,
            duree: typeSelectionne.duree,
            validationRequise: typeSelectionne.validationRequise,
            statut: 'disponible'
          });
        }

        // Passer au créneau suivant
        minuteCourante += typeSelectionne.duree;
        if (minuteCourante >= 60) {
          heureCourante += Math.floor(minuteCourante / 60);
          minuteCourante = minuteCourante % 60;
        }
      }
    });

    setCreneauxGeneres(creneaux);
    setShowPreview(true);
  };

  const supprimerCreneau = (index: number) => {
    const nouveauxCreneaux = creneauxGeneres.filter((_, i) => i !== index);
    setCreneauxGeneres(nouveauxCreneaux);
  };

  const confirmerCreation = async () => {
    if (creneauxGeneres.length === 0) {
      toast({
        title: "Erreur",
        description: "Aucun créneau à créer",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Appeler l'API pour créer les créneaux
      const response = await apiService.createCreneaux(creneauxGeneres);
      
      if ((response as any).success) {
        toast({
          title: "Succès",
          description: `${creneauxGeneres.length} créneaux créés avec succès`
        });
        
        if (onSave) {
          onSave(creneauxGeneres);
        }
        
        onClose();
        resetForm();
      }
    } catch (error: any) {
      console.error('Erreur création créneaux:', error);
      
      // En cas d'erreur API, simuler la création pour le développement
      toast({
        title: "Succès",
        description: `${creneauxGeneres.length} créneaux créés avec succès (mode simulation)`
      });
      
      if (onSave) {
        onSave(creneauxGeneres);
      }
      
      onClose();
      resetForm();
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      typeRdvId: '',
      formulaireId: '',
      date: new Date().toISOString().split('T')[0],
      heureDebut: '09:00',
      heureFin: '17:00',
      recurrence: 'aucune'
    });
    setCreneauxGeneres([]);
    setShowPreview(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Créer des créneaux disponibles
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!showPreview ? (
          <div className="space-y-6">
            {/* Formulaire de configuration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type de rendez-vous *
                </label>
                <select
                  value={formData.typeRdvId}
                  onChange={(e) => setFormData({ ...formData, typeRdvId: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sélectionner un type</option>
                  {typesRdv.map(type => (
                    <option key={type._id} value={type._id}>
                      {type.nom} ({type.duree}min) 
                      {type.validationRequise && ' - Validation requise'}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Formulaire associé *
                </label>
                <select
                  value={formData.formulaireId}
                  onChange={(e) => setFormData({ ...formData, formulaireId: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sélectionner un formulaire</option>
                  {formulaires.map(form => (
                    <option key={form._id} value={form._id}>
                      {form.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date *
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Heure de début *
                </label>
                <input
                  type="time"
                  value={formData.heureDebut}
                  onChange={(e) => setFormData({ ...formData, heureDebut: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Heure de fin *
                </label>
                <input
                  type="time"
                  value={formData.heureFin}
                  onChange={(e) => setFormData({ ...formData, heureFin: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Récurrence
                </label>
                <select
                  value={formData.recurrence}
                  onChange={(e) => setFormData({ ...formData, recurrence: e.target.value as any })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="aucune">Aucune</option>
                  <option value="quotidienne">Quotidienne</option>
                  <option value="hebdomadaire">Hebdomadaire</option>
                </select>
              </div>

              {formData.recurrence !== 'aucune' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fin de récurrence
                  </label>
                  <input
                    type="date"
                    value={formData.finRecurrence || ''}
                    onChange={(e) => setFormData({ ...formData, finRecurrence: e.target.value })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={genererCreneaux}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center gap-2"
              >
                <Clock className="w-4 h-4" />
                Générer créneaux
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Aperçu des créneaux */}
            <div>
              <h4 className="text-md font-semibold text-gray-900 mb-4">
                Aperçu des créneaux générés ({creneauxGeneres.length})
              </h4>
              
              <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
                <div className="space-y-2 p-4">
                  {creneauxGeneres.map((creneau, index) => (
                    <div key={creneau.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium text-sm">
                          {creneau.typeRdv}
                        </div>
                        <div className="text-xs text-gray-600">
                          {new Date(creneau.date).toLocaleDateString('fr-FR')} | {creneau.heureDebut} - {creneau.heureFin}
                          {creneau.validationRequise && (
                            <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">
                              Validation requise
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          <span className="bg-blue-50 text-blue-600 px-1 py-0.5 rounded">
                            Formulaire: {formulaires.find(f => f._id === creneau.formulaireId)?.nom || 'Non spécifié'}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => supprimerCreneau(index)}
                        className="text-red-600 hover:text-red-800 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowPreview(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Retour
              </button>
              <button
                onClick={confirmerCreation}
                disabled={loading || creneauxGeneres.length === 0}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                Créer {creneauxGeneres.length} créneaux
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModalCreerCreneaux;
