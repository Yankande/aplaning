import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { Calendar as IconCalendar } from 'lucide-react';
import {
  addMonths,
  format,
  getDay,
  getDaysInMonth,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { fr } from 'date-fns/locale';
import toast, { Toaster } from 'react-hot-toast';

import type { CreneauDisponibleResponse } from '@/types/creneaux';

export interface Creneau {
  id: string;
  date: Date;     // jour (local)
  heure: string;  // "HH:mm" (local)
  disponible: boolean;
  duree: number;
  operateur: string;  // ID de l'opérateur
}

interface SelecteurCreneauProps {
  typeRdv: string;                     // ID du type
  dateSelectionnee?: Date;             // optionnel (préselection)
  onCreneauSelect: (creneau: Creneau) => void;
  creneauSelectionne?: Creneau;
  disabled?: boolean;
}

// ---- helpers (local)
function dayKeyLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;          // clé locale YYYY-MM-DD
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

function toHourMinute(iso: string) {
  const d = new Date(iso); // parse ISO → heure locale
  if (isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

const SelecteurCreneau: React.FC<SelecteurCreneauProps> = ({
  typeRdv,
  dateSelectionnee,
  onCreneauSelect,
  creneauSelectionne,
  disabled = false,
}) => {
  const [currentMonth, setCurrentMonth] = useState<Date>(
    dateSelectionnee ? startOfMonth(dateSelectionnee) : startOfMonth(new Date())
  );
  const [selectedDay, setSelectedDay] = useState<Date | null>(
    dateSelectionnee ? new Date(dateSelectionnee) : null
  );
  const [loading, setLoading] = useState(false);
  const [searchingMonth, setSearchingMonth] = useState(false);
  const [creneauxMonth, setCreneauxMonth] = useState<CreneauDisponibleResponse[]>([]);
  const [daysWithPlagesAvailable, setDaysWithPlagesAvailable] = useState<Set<string>>(new Set());
  
  // Track search attempts to prevent infinite loops
  const searchAttemptsRef = useRef(0);
  // Keep track of checked months to avoid duplicate searches
  const checkedMonthsRef = useRef(new Set<string>());
  // Flag to disable automatic search when user has manually stopped it
  const [autoSearchDisabled, setAutoSearchDisabled] = useState(false);

  // Charger les plages disponibles pour le mois actuel
  useEffect(() => {
    let active = true;
    const fetchPlagesForMonth = async () => {
      if (!typeRdv) return;
      
      // Get the month key to check if we've already searched this month
      const monthKey = format(currentMonth, 'yyyy-MM');
      
      // Add this month to checked months
      checkedMonthsRef.current.add(monthKey);
      
      setLoading(true);
      try {
        const api = (await import('@/services/api.service')).default;
        // Construire une plage pour le mois complet
        const dateFrom = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
        const dateTo = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0, 23, 59, 59);
        
        // Utilisation de dateFrom et dateTo au format ISO pour un filtrage précis
        const resp: import('@/types').ApiResponse<any> =
          await api.getPlagesDisponiblesClient(typeRdv, { 
            dateFrom: dateFrom.toISOString(), 
            dateTo: dateTo.toISOString() 
          });
        
        console.log('Requête plages du mois:', {
          typeRdv,
          dateFrom: dateFrom.toISOString(),
          dateTo: dateTo.toISOString(),
          success: resp?.success
        });
        
        if (active && resp?.success && resp.data) {
          console.log('Jours disponibles récupérés:', resp.data.daysAvailable?.length || 0);
          
          // Stocker les jours disponibles dans un Set
          const availableDays = new Set<string>();
          if (resp.data.daysAvailable && Array.isArray(resp.data.daysAvailable)) {
            resp.data.daysAvailable.forEach((day: string) => {
              availableDays.add(day);
            });
          }
          
          setDaysWithPlagesAvailable(availableDays);
        } else if (active) {
          console.log('Aucun jour disponible retourné');
          setDaysWithPlagesAvailable(new Set());
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des plages disponibles:', error);
        if (active) setDaysWithPlagesAvailable(new Set());
      } finally {
        if (active) setLoading(false);
      }
    };
    
    fetchPlagesForMonth();
    return () => { active = false; };
  }, [typeRdv, currentMonth]);
  
  // Charger les créneaux spécifiques quand un jour est sélectionné
  useEffect(() => {
    let active = true;
    
    const fetchDaySlots = async () => {
      if (!typeRdv || !selectedDay) return;
      
      setLoading(true);
      try {
        const api = (await import('@/services/api.service')).default;
        // Construire une plage pour le jour sélectionné uniquement
        const dateFrom = new Date(selectedDay);
        dateFrom.setHours(0, 0, 0, 0);
        const dateTo = new Date(selectedDay);
        dateTo.setHours(23, 59, 59, 999);
        
        // Utilisation de dateFrom et dateTo au format ISO pour un filtrage précis
        const resp: import('@/types').ApiResponse<any[]> =
          await api.getCreneauxDisponiblesClient(typeRdv, { 
            dateFrom: dateFrom.toISOString(), 
            dateTo: dateTo.toISOString() 
          });
        
        console.log('Requête créneaux du jour:', {
          typeRdv,
          date: format(selectedDay, 'yyyy-MM-dd'),
          success: resp?.success,
          count: resp?.data?.length || 0
        });
        
        if (active && resp?.success && Array.isArray(resp.data)) {
          // Vérifier la validité des dates retournées
          const validCreneaux = resp.data.filter(c => {
            const date = new Date(c.dateHeure);
            return !isNaN(date.getTime());
          });
          
          if (validCreneaux.length !== resp.data.length) {
            console.warn(`${resp.data.length - validCreneaux.length} créneaux ont des dates invalides`);
          }
          
          setCreneauxMonth(validCreneaux);
        } else if (active) {
          console.log('Aucun créneau disponible retourné pour ce jour');
          setCreneauxMonth([]);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des créneaux du jour:', error);
        if (active) setCreneauxMonth([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    
    fetchDaySlots();
    return () => { active = false; };
  }, [typeRdv, selectedDay]);
  
  // Recherche le mois le plus proche avec des jours disponibles
  const findClosestMonthWithDays = useCallback(async () => {
    if (disabled || !typeRdv) return false;
    
    // Flag pour éviter les changements d'état après démontage du composant
    let isActive = true;
    let daysFound = false;
    
    // Limiter le nombre de mois à vérifier
    const maxMonthsToCheck = 3;
    let monthsChecked = 0;
    
    toast.dismiss(); // Supprimer tous les toasts existants avant de commencer la recherche
    setSearchingMonth(true);
    
    // Essayer les prochains mois (limité)
    for (let i = 1; i <= maxMonthsToCheck; i++) {
      if (!isActive || daysFound || monthsChecked >= maxMonthsToCheck) {
        break;
      }
      
      const nextMonth = addMonths(currentMonth, i);
      const monthKey = format(nextMonth, 'yyyy-MM');
      
      // Vérifier si on a déjà cherché ce mois
      if (checkedMonthsRef.current.has(monthKey)) continue;
      
      monthsChecked++;
      checkedMonthsRef.current.add(monthKey);
      setLoading(true);
      
      console.log(`Recherche de jours disponibles pour ${format(nextMonth, 'MMMM yyyy', { locale: fr })}`);
      
      try {
        const api = (await import('@/services/api.service')).default;
        const dateFrom = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 1);
        const dateTo = new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0, 23, 59, 59);
        
        const resp = await api.getPlagesDisponiblesClient(typeRdv, { 
          dateFrom: dateFrom.toISOString(), 
          dateTo: dateTo.toISOString() 
        });
        
        if (!isActive) {
          break;
        }
        
        if (resp?.success && resp.data && resp.data.daysAvailable && resp.data.daysAvailable.length > 0) {
          // Jours disponibles trouvés pour ce mois
          console.log(`${resp.data.daysAvailable.length} jours disponibles trouvés pour ${format(nextMonth, 'MMMM yyyy', { locale: fr })}`);
          toast.dismiss(); // Supprimer les notifications précédentes
          toast(`Jours disponibles trouvés en ${format(nextMonth, 'MMMM yyyy', { locale: fr })}`, { 
            id: 'success-days',
            icon: '✅',
            duration: 3000 
          });
          setCurrentMonth(nextMonth);
          daysFound = true;
          break;
        }
      } catch (error) {
        console.error(`Erreur lors de la recherche pour ${format(nextMonth, 'MMMM yyyy')}:`, error);
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }
    
    // Si aucun jour n'a été trouvé dans les mois suivants et qu'on n'a pas atteint la limite, 
    // essayer les mois précédents
    if (!daysFound && monthsChecked < maxMonthsToCheck) {
      // Essayer les mois précédents (limité par le reste de mois à vérifier)
      const remainingMonths = maxMonthsToCheck - monthsChecked;
      
      for (let i = 1; i <= remainingMonths; i++) {
        if (!isActive || daysFound) {
          break;
        }
        
        const prevMonth = subMonths(currentMonth, i);
        const monthKey = format(prevMonth, 'yyyy-MM');
        
        // Vérifier si on a déjà cherché ce mois
        if (checkedMonthsRef.current.has(monthKey)) continue;
        
        monthsChecked++;
        checkedMonthsRef.current.add(monthKey);
        setLoading(true);
        
        console.log(`Recherche de jours disponibles pour ${format(prevMonth, 'MMMM yyyy', { locale: fr })}`);
        
        try {
          const api = (await import('@/services/api.service')).default;
          const dateFrom = new Date(prevMonth.getFullYear(), prevMonth.getMonth(), 1);
          const dateTo = new Date(prevMonth.getFullYear(), prevMonth.getMonth() + 1, 0, 23, 59, 59);
          
          const resp = await api.getPlagesDisponiblesClient(typeRdv, { 
            dateFrom: dateFrom.toISOString(), 
            dateTo: dateTo.toISOString() 
          });
          
          if (!isActive) {
            break;
          }
          
          if (resp?.success && resp.data && resp.data.daysAvailable && resp.data.daysAvailable.length > 0) {
            // Jours disponibles trouvés pour ce mois
            console.log(`${resp.data.daysAvailable.length} jours disponibles trouvés pour ${format(prevMonth, 'MMMM yyyy', { locale: fr })}`);
            toast.dismiss(); // Supprimer les notifications précédentes
            toast(`Jours disponibles trouvés en ${format(prevMonth, 'MMMM yyyy', { locale: fr })}`, { 
              id: 'success-days',
              icon: '✅',
              duration: 3000 
            });
            setCurrentMonth(prevMonth);
            daysFound = true;
            break;
          }
        } catch (error) {
          console.error(`Erreur lors de la recherche pour ${format(prevMonth, 'MMMM yyyy')}:`, error);
        } finally {
          if (isActive) {
            setLoading(false);
          }
        }
      }
    }
    
    // Aucun jour disponible trouvé sur les mois consultés
    if (isActive && !daysFound) {
      toast.dismiss(); // Supprimer les notifications précédentes
      toast(`Aucun jour disponible trouvé sur les ${monthsChecked} mois vérifiés.`, { 
        id: 'no-days-found',
        icon: '❌',
        duration: 4000
      });
      
      // Désactiver la recherche automatique après plusieurs tentatives infructueuses
      searchAttemptsRef.current += 1;
      if (searchAttemptsRef.current >= 2) {
        setAutoSearchDisabled(true);
        toast(`La recherche automatique a été désactivée après plusieurs tentatives. Utilisez le bouton manuel si nécessaire.`, { 
          id: 'auto-search-disabled',
          icon: '⚠️',
          duration: 5000 
        });
      }
    }
    
    setSearchingMonth(false);
    return daysFound;
  }, [typeRdv, disabled, currentMonth]);

  // Vérifier si le mois actuel n'a pas de jours disponibles et rechercher le mois le plus proche
  useEffect(() => {
    // Variable pour contrôler l'annulation de l'effect si le composant est démonté
    let isMounted = true;
    
    const checkAndFindDays = async () => {
      // Définir la limite maximale de recherches automatiques
      const MAX_AUTO_SEARCH_ATTEMPTS = 2;
      
      // S'assurer que le composant est toujours monté et qu'on n'a pas dépassé la limite
      if (!isMounted || searchAttemptsRef.current >= MAX_AUTO_SEARCH_ATTEMPTS || autoSearchDisabled) {
        return;
      }
      
      // Vérifier si on est déjà en train de chercher
      if (searchingMonth || loading) {
        return;
      }
      
      // Attendre que les données soient chargées et qu'il n'y ait pas de jours disponibles
      if (daysWithPlagesAvailable.size === 0 && typeRdv) {
        // Incrémenter le compteur de tentatives
        searchAttemptsRef.current++;
        
        // Afficher un message d'information avec le nombre de tentatives
        const monthName = format(currentMonth, 'MMMM yyyy', { locale: fr });
        console.log(`Aucun jour disponible pour ${monthName}, recherche d'autres mois... (tentative ${searchAttemptsRef.current}/${MAX_AUTO_SEARCH_ATTEMPTS})`);
        
        // Utiliser un ID pour le toast pour éviter les doublons
        toast.dismiss(); // Supprimer les toasts existants
        toast(`Aucun jour disponible pour ${monthName}, recherche en cours...`, { 
          id: 'searching-days',
          duration: 3000 
        });
        
        // Rechercher d'autres mois avec des jours disponibles
        const found = await findClosestMonthWithDays();
        
        // Si aucun jour n'a été trouvé et qu'on a atteint la limite, afficher un message final
        if (!found && searchAttemptsRef.current >= MAX_AUTO_SEARCH_ATTEMPTS) {
          toast.dismiss();
          toast(`Aucun jour disponible trouvé après ${MAX_AUTO_SEARCH_ATTEMPTS} tentatives. Utilisez les boutons de navigation ou contactez-nous.`, { 
            id: 'final-no-days',
            icon: '⚠️',
            duration: 5000 
          });
          
          // Désactiver la recherche automatique
          setAutoSearchDisabled(true);
        }
      }
    };
    
    // Exécuter la vérification uniquement si le composant est monté et prêt
    // et qu'on n'est pas en mode "disabled"
    if (typeRdv && !disabled) {
      // Ajouter un délai pour éviter les requêtes trop rapides
      const timerId = setTimeout(checkAndFindDays, 300);
      return () => {
        clearTimeout(timerId);
        isMounted = false;
      };
    }
    
    return () => {
      isMounted = false;
    };
  }, [loading, daysWithPlagesAvailable, typeRdv, disabled, currentMonth, findClosestMonthWithDays, searchingMonth, autoSearchDisabled]);

  // Créneaux du jour sélectionné
  const daySlots = useMemo<Creneau[]>(() => {
    if (!selectedDay) return [];
    return creneauxMonth
      .filter(c => String(c.statut).toUpperCase() === 'DISPONIBLE')
      .sort((a, b) => new Date(a.dateHeure).getTime() - new Date(b.dateHeure).getTime())
      .map(c => ({
        id: c._id,
        date: new Date(selectedDay),
        heure: toHourMinute(c.dateHeure),
        disponible: true,
        duree: Number(c.duree ?? 30),
        operateur: c.operateur,
      }));
  }, [selectedDay, creneauxMonth]);

  // Grille mensuelle (toujours tout le mois)
  const first = startOfMonth(currentMonth);
  const daysInMonth = getDaysInMonth(currentMonth);
  // 0=dimanche..6=samedi → démarrer le lundi
  const startOffset = (getDay(first) + 6) % 7;

  // Date du jour (pour éviter de sélectionner des dates passées)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cells: Array<{ date: Date | null; isCurrentMonth: boolean }> = [];
  for (let i = 0; i < startOffset; i++) cells.push({ date: null, isCurrentMonth: false });
  for (let d = 1; d <= daysInMonth; d++) {
    const day = new Date(first.getFullYear(), first.getMonth(), d);
    cells.push({ date: day, isCurrentMonth: true });
  }
  while (cells.length % 7 !== 0) cells.push({ date: null, isCurrentMonth: false });

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Composant Toaster pour les notifications */}
      <Toaster 
        position="top-right" 
        toastOptions={{ 
          // Limiter à un seul toast à la fois
          duration: 3000
        }} 
      />
      
      {/* En-tête */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <IconCalendar className="w-5 h-5 text-blue-600" />
            Sélectionner un créneau
          </h3>
          <p className="text-sm text-gray-600 mt-1">Choisissez d'abord un jour disponible</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            disabled={disabled || loading || searchingMonth}
            onClick={() => { 
              toast.dismiss(); // Supprimer les notifications existantes
              setCurrentMonth(addMonths(currentMonth, -1)); 
              setSelectedDay(null); 
            }}
            className="px-2 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50"
          >
            ←
          </button>
          <div className="text-sm font-medium">{format(currentMonth, 'MMMM yyyy', { locale: fr })}</div>
          <button
            disabled={disabled || loading || searchingMonth}
            onClick={() => { 
              toast.dismiss(); // Supprimer les notifications existantes
              setCurrentMonth(addMonths(currentMonth, 1)); 
              setSelectedDay(null); 
            }}
            className="px-2 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50"
          >
            →
          </button>
          
          {!loading && !searchingMonth && daysWithPlagesAvailable.size === 0 && (
            <button
              disabled={disabled || searchingMonth || loading}
              onClick={() => {
                // Réinitialiser le compteur de tentatives pour la recherche manuelle
                searchAttemptsRef.current = 0;
                setAutoSearchDisabled(false);
                setSearchingMonth(true);
                findClosestMonthWithDays().finally(() => setSearchingMonth(false));
              }}
              className="px-2 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50 bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100"
              title="Chercher des jours disponibles"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          )}
          
          {searchingMonth && (
            <div className="flex items-center gap-2">
              <div className="px-2 py-1 text-blue-600">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <button
                onClick={() => {
                  setSearchingMonth(false);
                  setAutoSearchDisabled(true);
                  toast.dismiss();
                  toast("Recherche arrêtée", { 
                    id: 'search-stopped',
                    duration: 2000 
                  });
                }}
                className="px-2 py-1 text-sm border rounded bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                title="Arrêter la recherche"
              >
                Arrêter
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Grille du mois */}
      <div className="p-4 border-b border-gray-200">
        <div className="grid grid-cols-7 text-xs font-medium text-gray-500 mb-2">
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
            <div key={i} className="text-center">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell, idx) => {
            if (!cell.date) return <div key={idx} className="h-10 rounded" />;
            const key = dayKeyLocal(cell.date);
            const isAvailable = daysWithPlagesAvailable.has(key);
            const isSelected = selectedDay && sameDay(cell.date, selectedDay);
            const isToday = sameDay(cell.date, new Date());
            const isPast = cell.date < today;
            const base = 'h-10 flex items-center justify-center rounded border text-sm';

            let cls = 'bg-white text-gray-700 border-gray-200';
            if (!cell.isCurrentMonth) cls = 'bg-gray-50 text-gray-400 border-gray-200';
            // Si la date est passée ou qu'il n'y a pas de jours disponibles, désactiver la cellule
            if (!isAvailable || isPast) cls = 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed';
            if (isToday && isAvailable) cls = 'bg-blue-50 text-blue-700 border-blue-200';
            if (isSelected) cls = 'bg-blue-600 text-white border-blue-600';

            return (
              <button
                key={idx}
                disabled={disabled || !isAvailable || isPast}
                onClick={() => isAvailable && !isPast && setSelectedDay(cell.date!)}
                className={`${base} ${cls}`}
                title={format(cell.date, 'EEEE d MMMM', { locale: fr })}
              >
                {cell.date.getDate()}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between items-center">
          <div className="text-xs text-gray-500">
            <span className="inline-block w-3 h-3 rounded bg-blue-600 align-middle mr-1" /> jour disponible
            <span className="ml-4 inline-block w-3 h-3 rounded bg-gray-100 align-middle mr-1" /> indisponible
          </div>
          
          {/* Afficher un message si aucun jour disponible */}
          {!loading && daysWithPlagesAvailable.size === 0 && (
            <div className="text-xs text-amber-600 font-medium">
              Aucune date disponible ce mois-ci
            </div>
          )}
        </div>
      </div>

      {/* Heures du jour */}
      <div className="p-4">
        {loading && (
          <div className="flex flex-col items-center justify-center py-6 text-gray-500">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin mb-2" />
            <div className="text-sm">Chargement…</div>
            {daysWithPlagesAvailable.size === 0 && !searchingMonth && (
              <div className="text-xs text-blue-600 mt-2">
                Recherche de jours disponibles...
              </div>
            )}
          </div>
        )}

        {searchingMonth && (
          <div className="flex flex-col items-center justify-center py-6 text-gray-500">
            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-2" />
            <div className="text-sm font-medium text-blue-700">Recherche automatique en cours...</div>
            <div className="text-xs text-gray-600 mt-1">
              Nous recherchons des jours disponibles sur plusieurs mois
            </div>
          </div>
        )}

        {!loading && !searchingMonth && (!selectedDay || daySlots.length === 0) && (
          <div className="text-center py-6 text-gray-500">
            <IconCalendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
            {selectedDay ? 'Aucun créneau pour ce jour' : 'Sélectionnez un jour disponible'}
            
            {!selectedDay && daysWithPlagesAvailable.size === 0 && (
              <div className="mt-2 text-sm text-amber-600">
                Aucun jour disponible ce mois-ci
              </div>
            )}
          </div>
        )}

        {!loading && !searchingMonth && selectedDay && daySlots.length > 0 && (
          <>
            <div className="text-sm font-medium text-gray-700 mb-2">
              {format(selectedDay, 'EEEE d MMMM yyyy', { locale: fr })}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {daySlots.map((c) => {
                const isSel = creneauSelectionne?.id === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => onCreneauSelect(c)}
                    disabled={disabled}
                    className={`p-2 text-sm rounded-md border transition-colors ${
                      isSel
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-300'
                    }`}
                  >
                    <div className="font-medium">{c.heure}</div>
                    <div className="text-xs opacity-75">{c.duree} min</div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SelecteurCreneau;
