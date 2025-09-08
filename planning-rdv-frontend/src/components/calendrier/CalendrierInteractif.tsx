import React, { useState, useCallback } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Calendar as CalendarIcon, Clock, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import 'react-big-calendar/lib/css/react-big-calendar.css';

// Configuration du localisateur pour date-fns en français
const locales = {
  'fr': fr,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

// Types pour les événements du calendrier
interface CalendrierEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource?: {
    type: 'rdv' | 'bloque' | 'disponible';
    client?: string;
    telephone?: string;
    statut?: 'CONFIRME' | 'EN_ATTENTE' | 'ANNULE' | 'TERMINE';
    couleur?: string;
  };
}

interface CalendrierInteractifProps {
  events?: CalendrierEvent[];
  onSelectSlot?: (slot: { start: Date; end: Date }) => void;
  onSelectEvent?: (event: CalendrierEvent) => void;
  vue?: 'month' | 'week' | 'day' | 'agenda';
  creneauxDisponibles?: Date[];
  onNavigate?: (date: Date) => void;
  editable?: boolean;
  showToolbar?: boolean;
}

const CalendrierInteractif: React.FC<CalendrierInteractifProps> = ({
  events = [],
  onSelectSlot,
  onSelectEvent,
  vue = 'week',
  creneauxDisponibles = [],
  onNavigate,
  editable = true,
  showToolbar = true
}) => {
  const [currentView, setCurrentView] = useState<any>(vue);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Messages en français
  const messages = {
    allDay: 'Toute la journée',
    previous: 'Précédent',
    next: 'Suivant',
    today: 'Aujourd\'hui',
    month: 'Mois',
    week: 'Semaine',
    day: 'Jour',
    agenda: 'Agenda',
    date: 'Date',
    time: 'Heure',
    event: 'Événement',
    noEventsInRange: 'Aucun événement dans cette période',
    showMore: (total: number) => `+ ${total} de plus`
  };

  // Gestion de la sélection de créneaux
  const handleSelectSlot = useCallback(
    (slotInfo: { start: Date; end: Date; slots: Date[] }) => {
      if (editable && onSelectSlot) {
        onSelectSlot({ start: slotInfo.start, end: slotInfo.end });
      }
    },
    [editable, onSelectSlot]
  );

  // Gestion de la sélection d'événements
  const handleSelectEvent = useCallback(
    (event: CalendrierEvent) => {
      if (onSelectEvent) {
        onSelectEvent(event);
      }
    },
    [onSelectEvent]
  );

  // Navigation dans le calendrier
  const handleNavigate = useCallback(
    (date: Date) => {
      setCurrentDate(date);
      if (onNavigate) {
        onNavigate(date);
      }
    },
    [onNavigate]
  );

  // Style personnalisé pour les événements
  const eventStyleGetter = (event: CalendrierEvent) => {
    let backgroundColor = '#3174ad';
    let borderColor = '#3174ad';
    let color = '#ffffff';

    if (event.resource) {
      switch (event.resource.type) {
        case 'rdv':
          backgroundColor = event.resource.statut === 'CONFIRME' ? '#22c55e' : 
                           event.resource.statut === 'EN_ATTENTE' ? '#f59e0b' : '#ef4444';
          borderColor = backgroundColor;
          break;
        case 'bloque':
          backgroundColor = '#6b7280';
          borderColor = '#6b7280';
          break;
        case 'disponible':
          backgroundColor = '#e5e7eb';
          borderColor = '#9ca3af';
          color = '#374151';
          break;
        default:
          break;
      }

      if (event.resource.couleur) {
        backgroundColor = event.resource.couleur;
        borderColor = event.resource.couleur;
      }
    }

    return {
      style: {
        backgroundColor,
        borderColor,
        color,
        border: `1px solid ${borderColor}`,
        borderRadius: '4px',
        fontSize: '12px',
        padding: '2px 4px'
      }
    };
  };

  // Style pour les créneaux de temps
  const slotStyleGetter = (date: Date) => {
    // Mettre en évidence les créneaux disponibles
    const isAvailable = creneauxDisponibles.some(creneau => 
      creneau.getTime() === date.getTime()
    );

    if (isAvailable) {
      return {
        style: {
          backgroundColor: '#f0f9ff',
          border: '1px solid #0ea5e9'
        }
      };
    }

    return {};
  };

  // Composant d'événement personnalisé
  const EventComponent = ({ event }: { event: CalendrierEvent }) => (
    <div className="flex items-center gap-1 h-full">
      <div className="flex-1 min-w-0">
        <div className="font-medium text-xs truncate">{event.title}</div>
        {event.resource?.client && window.innerWidth > 480 && (
          <div className="text-xs opacity-90 truncate">{event.resource.client}</div>
        )}
      </div>
      {event.resource?.type === 'rdv' && window.innerWidth > 380 && (
        <Clock className="w-2 h-2 sm:w-3 sm:h-3 flex-shrink-0" />
      )}
    </div>
  );

  // Formats de dates personnalisés
  const formats = {
    timeGutterFormat: 'HH:mm',
    dayFormat: 'dd/MM',
    weekdayFormat: 'EEE dd/MM',
    monthHeaderFormat: 'MMMM yyyy',
    dayHeaderFormat: 'EEEE dd MMMM yyyy',
    agendaHeaderFormat: ({ start, end }: { start: Date; end: Date }) =>
      `${format(start, 'dd/MM/yyyy', { locale: fr })} - ${format(end, 'dd/MM/yyyy', { locale: fr })}`,
    agendaDateFormat: 'EEE dd/MM',
    agendaTimeFormat: 'HH:mm',
    agendaTimeRangeFormat: ({ start, end }: { start: Date; end: Date }) =>
      `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* En-tête personnalisé */}
      {showToolbar && (
        <div className="p-3 sm:p-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-4">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                Planning
              </h3>
              {editable && (
                <button className="inline-flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Ajouter</span>
                </button>
              )}
            </div>
            
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 mt-2 sm:mt-0">
              <button
                onClick={() => handleNavigate(new Date())}
                className="px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Aujourd'hui
              </button>
              
              <div className="flex items-center">
                <button
                  onClick={() => {
                    const newDate = new Date(currentDate);
                    newDate.setDate(newDate.getDate() - (currentView === 'month' ? 30 : 7));
                    handleNavigate(newDate);
                  }}
                  className="p-1 sm:p-1.5 text-gray-500 hover:text-gray-700"
                >
                  <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                </button>
                
                <span className="mx-2 sm:mx-3 text-xs sm:text-sm font-medium text-gray-900 min-w-[80px] sm:min-w-[120px] text-center truncate">
                  {format(currentDate, 'MMM yyyy', { locale: fr })}
                </span>
                
                <button
                  onClick={() => {
                    const newDate = new Date(currentDate);
                    newDate.setDate(newDate.getDate() + (currentView === 'month' ? 30 : 7));
                    handleNavigate(newDate);
                  }}
                  className="p-1 sm:p-1.5 text-gray-500 hover:text-gray-700"
                >
                  <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
                </button>
              </div>
              
              <div className="flex rounded-md border border-gray-300 overflow-hidden ml-auto sm:ml-0">
                {['month', 'week', 'day'].map((view) => (
                  <button
                    key={view}
                    onClick={() => setCurrentView(view)}
                    className={`px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-medium ${
                      currentView === view
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {view === 'month' ? 'Mois' : view === 'week' ? 'Sem.' : 'Jour'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Calendrier */}
      <div className="p-2 sm:p-4" style={{ height: '500px', minHeight: '400px', maxHeight: '80vh' }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          titleAccessor="title"
          style={{ height: '100%' }}
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          onNavigate={handleNavigate}
          onView={setCurrentView}
          view={currentView}
          date={currentDate}
          selectable={editable}
          eventPropGetter={eventStyleGetter}
          slotPropGetter={slotStyleGetter}
          components={{
            event: EventComponent,
          }}
          formats={formats}
          messages={messages}
          culture="fr"
          step={30}
          timeslots={2}
          min={new Date(2024, 0, 1, 8, 0)} // 8h00
          max={new Date(2024, 0, 1, 19, 0)} // 19h00
          dayLayoutAlgorithm="no-overlap"
          popup={true}
          popupOffset={{ x: 30, y: 20 }}
          showMultiDayTimes={true}
          toolbar={false} // On utilise notre toolbar personnalisé
        />
      </div>

      {/* Légende */}
      <div className="px-2 sm:px-4 pb-3 sm:pb-4">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 md:gap-6 text-xs">
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded"></div>
            <span>Confirmé</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="w-2 h-2 sm:w-3 sm:h-3 bg-yellow-500 rounded"></div>
            <span>En attente</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="w-2 h-2 sm:w-3 sm:h-3 bg-red-500 rounded"></div>
            <span>Annulé</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="w-2 h-2 sm:w-3 sm:h-3 bg-gray-500 rounded"></div>
            <span>Bloqué</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="w-2 h-2 sm:w-3 sm:h-3 bg-blue-100 border border-blue-500 rounded"></div>
            <span>Disponible</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendrierInteractif;
