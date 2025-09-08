import React, { useState, useEffect } from 'react';
import apiService from '@/services/api.service';
import { Calendar, Clock, MapPin, Phone, Mail, Edit, Trash2, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface RendezVous {
  _id: string;
  service: string;
  dateHeure: string;
  operateur: string;
  statut: 'CONFIRME' | 'EN_ATTENTE' | 'ANNULE' | 'TERMINE';
  lieu: string;
  notes?: string;
  duree?: number;
  prixTotal?: number;
}

const MesRendezVous: React.FC = () => {
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtreStatut, setFiltreStatut] = useState<string>('tous');
  const [rdvSelectionne, setRdvSelectionne] = useState<RendezVous | null>(null);
  const [showModalAnnulation, setShowModalAnnulation] = useState(false);
  const [motifAnnulation, setMotifAnnulation] = useState('');

  // Chargement des rendez-vous réels via l'API
  useEffect(() => {
    const loadRendezVous = async () => {
      setLoading(true);
      try {
        const response: any = await apiService.getRendezVous();
        if (response.success && Array.isArray(response.data)) {
          setRendezVous(response.data);
        } else {
          setRendezVous([]);
        }
      } catch {
        setRendezVous([]);
      }
      setLoading(false);
    };
    loadRendezVous();
  }, []);

  // Filtrer les rendez-vous
  const rendezVousFiltres = rendezVous.filter(rdv => {
    if (filtreStatut === 'tous') return true;
    return rdv.statut === filtreStatut.toUpperCase();
  });

  // Grouper par statut pour les statistiques
  const statistiques = {
    total: rendezVous.length,
    confirmes: rendezVous.filter(rdv => rdv.statut === 'CONFIRME').length,
    enAttente: rendezVous.filter(rdv => rdv.statut === 'EN_ATTENTE').length,
    termines: rendezVous.filter(rdv => rdv.statut === 'TERMINE').length,
    annules: rendezVous.filter(rdv => rdv.statut === 'ANNULE').length
  };
  
  // Déterminer si un rendez-vous peut être modifié ou annulé
  const peutModifier = (rdv: RendezVous) => {
    return rdv.statut !== 'ANNULE' && rdv.statut !== 'TERMINE';
  };
  
  const peutAnnuler = (rdv: RendezVous) => {
    return rdv.statut !== 'ANNULE' && rdv.statut !== 'TERMINE';
  };

  // Gestion de l'annulation
  const annulerRendezVous = async (id: string) => {
    try {
      await apiService.annulerRendezVous(id, motifAnnulation);
      setRendezVous(prev => prev.map(rdv =>
        rdv._id === id
          ? { ...rdv, statut: 'ANNULE' as const }
          : rdv
      ));
      setShowModalAnnulation(false);
      setRdvSelectionne(null);
      setMotifAnnulation('');
      alert('Votre rendez-vous a été annulé avec succès.');
    } catch (error) {
      alert('Une erreur est survenue lors de l\'annulation.');
    }
  };

  // Style selon le statut
  const getStyleStatut = (statut: string) => {
    switch (statut) {
      case 'CONFIRME':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          text: 'text-green-800',
          icon: CheckCircle,
          iconColor: 'text-green-600'
        };
      case 'EN_ATTENTE':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-800',
          icon: Clock,
          iconColor: 'text-yellow-600'
        };
      case 'TERMINE':
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800',
          icon: CheckCircle,
          iconColor: 'text-gray-600'
        };
      case 'ANNULE':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-800',
          icon: AlertCircle,
          iconColor: 'text-red-600'
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800',
          icon: Clock,
          iconColor: 'text-gray-600'
        };
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-40 bg-gray-200 rounded"></div>
          <div className="h-40 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Mes rendez-vous</h1>
        <p className="text-gray-600">Consultez et gérez vos rendez-vous</p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{statistiques.total}</div>
          <div className="text-sm text-gray-600">Total</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{statistiques.confirmes}</div>
          <div className="text-sm text-gray-600">Confirmés</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">{statistiques.enAttente}</div>
          <div className="text-sm text-gray-600">En attente</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-gray-600">{statistiques.termines}</div>
          <div className="text-sm text-gray-600">Terminés</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{statistiques.annules}</div>
          <div className="text-sm text-gray-600">Annulés</div>
        </div>
      </div>

      {/* Filtres */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'tous', label: 'Tous', count: statistiques.total },
            { id: 'confirme', label: 'Confirmés', count: statistiques.confirmes },
            { id: 'en_attente', label: 'En attente', count: statistiques.enAttente },
            { id: 'termine', label: 'Terminés', count: statistiques.termines },
            { id: 'annule', label: 'Annulés', count: statistiques.annules }
          ].map((filtre) => (
            <button
              key={filtre.id}
              onClick={() => setFiltreStatut(filtre.id)}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                filtreStatut === filtre.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {filtre.label} ({filtre.count})
            </button>
          ))}
        </div>
      </div>

      {/* Liste des rendez-vous */}
      <div className="space-y-4">
        {rendezVousFiltres.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun rendez-vous</h3>
            <p className="text-gray-600 mb-4">
              {filtreStatut === 'tous' 
                ? 'Vous n\'avez aucun rendez-vous programmé.'
                : `Vous n'avez aucun rendez-vous ${filtreStatut.replace('_', ' ')}.`
              }
            </p>
            <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
              Prendre un rendez-vous
            </button>
          </div>
        ) : (
          rendezVousFiltres.map((rdv) => {
            const style = getStyleStatut(rdv.statut);
            const IconeStatut = style.icon;
            const estPasse = new Date(rdv.dateHeure) < new Date();
            
            return (
              <div key={rdv._id} className={`bg-white rounded-lg border ${style.border} p-6`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* En-tête du RDV */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`p-2 rounded-lg ${style.bg}`}>
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{rdv.service}</h3>
                        <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
                          <IconeStatut className={`w-3 h-3 ${style.iconColor}`} />
                          {rdv.statut === 'CONFIRME' ? 'Confirmé' :
                           rdv.statut === 'EN_ATTENTE' ? 'En attente' :
                           rdv.statut === 'TERMINE' ? 'Terminé' : 'Annulé'}
                        </div>
                      </div>
                    </div>

                    {/* Informations du RDV */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {format(new Date(rdv.dateHeure), 'EEEE d MMMM yyyy', { locale: fr })}
                          {estPasse && <span className="text-sm text-gray-500 ml-1">(passé)</span>}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>
                          {format(new Date(rdv.dateHeure), 'HH:mm')} ({rdv.duree || 30} min)
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">{rdv.lieu}</span>
                      </div>
                      
                      {rdv.prixTotal && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <span className="font-medium">Prix:</span>
                          <span>{rdv.prixTotal}€</span>
                        </div>
                      )}
                    </div>

                    {/* Notes */}
                    {rdv.notes && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="font-medium text-blue-900 text-sm">Note importante</div>
                            <div className="text-blue-800 text-sm">{rdv.notes}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 ml-4">
                    {peutModifier(rdv) && (
                      <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-blue-600 border border-blue-200 rounded-md hover:bg-blue-50">
                        <Edit className="w-4 h-4" />
                        Modifier
                      </button>
                    )}
                    
                    {peutAnnuler(rdv) && (
                      <button 
                        onClick={() => {
                          setRdvSelectionne(rdv);
                          setShowModalAnnulation(true);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 border border-red-200 rounded-md hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                        Annuler
                      </button>
                    )}

                    {/* Contact */}
                    <div className="pt-2 border-t border-gray-200">
                      <div className="text-xs text-gray-500 mb-2">Contact</div>
                      <div className="flex flex-col gap-1">
                        <a href="tel:+33123456789" className="flex items-center gap-1 text-xs text-gray-600 hover:text-blue-600">
                          <Phone className="w-3 h-3" />
                          01 23 45 67 89
                        </a>
                        <a href="mailto:contact@exemple.com" className="flex items-center gap-1 text-xs text-gray-600 hover:text-blue-600">
                          <Mail className="w-3 h-3" />
                          Contact
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal d'annulation */}
      {showModalAnnulation && rdvSelectionne && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Annuler le rendez-vous
            </h3>
            
            <div className="mb-4">
              <p className="text-gray-600 mb-2">
                Êtes-vous sûr de vouloir annuler votre rendez-vous du{' '}
                {format(new Date(rdvSelectionne.dateHeure), 'EEEE d MMMM yyyy à HH:mm', { locale: fr })} ?
              </p>
              
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motif d'annulation (optionnel)
                </label>
                <textarea
                  value={motifAnnulation}
                  onChange={(e) => setMotifAnnulation(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Raison de l'annulation..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowModalAnnulation(false);
                  setRdvSelectionne(null);
                  setMotifAnnulation('');
                }}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Garder le RDV
              </button>
              <button
                onClick={() => annulerRendezVous(rdvSelectionne._id)}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Confirmer l'annulation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bouton flottant pour nouveau RDV */}
      <div className="fixed bottom-6 right-6">
        <button 
          onClick={() => window.location.href = '/client/nouveau-rdv'}
          className="bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        >
          <Calendar className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default MesRendezVous;
