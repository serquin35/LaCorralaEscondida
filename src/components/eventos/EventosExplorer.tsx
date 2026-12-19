'use client';

import { useMemo, useState } from 'react';
import type { EventItem, EventType } from '@/domain/types/Event';
import { EventCard } from '@/components/ui/EventCard';

interface EventosExplorerProps {
  events: EventItem[];
  whatsappUrl: string;
}

const FILTERS: Array<{ id: EventType | 'all'; label: string }> = [
  { id: 'all', label: 'Toda la agenda' },
  { id: 'monologo', label: 'Monólogos' },
  { id: 'magia', label: 'Magia' },
  { id: 'musica', label: 'Música' },
  { id: 'bingo_musical', label: 'Bingo musical' },
  { id: 'cata', label: 'Catas' },
];

export function EventosExplorer({ events, whatsappUrl }: EventosExplorerProps) {
  const [activeType, setActiveType] = useState<EventType | 'all'>('all');

  const filteredEvents = useMemo(() => {
    if (activeType === 'all') return events;
    return events.filter((evt) => evt.type === activeType);
  }, [events, activeType]);

  return (
    <div className="flex flex-col gap-10">
      <div
        role="tablist"
        aria-label="Filtrar eventos por formato"
        className="menu-tabs !mt-0"
      >
        {FILTERS.map((filter) => (
          <button
            key={filter.id}
            role="tab"
            type="button"
            aria-selected={activeType === filter.id}
            onClick={() => setActiveType(filter.id)}
            className={`menu-tab${activeType === filter.id ? ' is-active' : ''}`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {filteredEvents.length === 0 ? (
        <div className="border border-border bg-card p-8 text-center">
          <p className="font-serif text-2xl text-foreground">
            No hay sesiones programadas en esta categoría por ahora.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Consulta toda la agenda para ver las próximas noches en la corrala.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              whatsappUrl={whatsappUrl}
            />
          ))}
        </div>
      )}
    </div>
  );
}
