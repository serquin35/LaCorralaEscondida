import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Clock3 } from 'lucide-react';
import type { EventItem, TicketStatus } from '@/domain/types/Event';
import { formatEventDateParts, formatPrice } from '@/lib/format';

interface AgendaSectionProps {
  events: EventItem[];
  whatsappUrl: string;
}

const STATUS_LABEL: Record<TicketStatus, { text: string; dotClass: string }> = {
  available: { text: 'Plazas disponibles', dotClass: '' },
  few_left: { text: 'Últimas plazas', dotClass: 'is-warning' },
  sold_out: { text: 'Aforo completo', dotClass: 'is-sold-out' },
  free_entry: { text: 'Entrada libre', dotClass: '' },
};

export function AgendaSection({ events, whatsappUrl }: AgendaSectionProps) {
  const featured = events.slice(0, 3);

  return (
    <section className="agenda-section section-pad" id="agenda">
      <div className="page-shell">
        <div className="section-heading agenda-heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-rule" /> Cuando cae la noche
            </p>
            <h2>
              La agenda de <em>la casa.</em>
            </h2>
          </div>
          <p className="section-aside">
            Buenos planes, mejor
            <br />
            en buena compañía.
          </p>
        </div>

        <div className="event-grid">
          {featured.map((event, index) => {
            const { day, month, weekday } = formatEventDateParts(event.dateISO);
            const status = STATUS_LABEL[event.status];
            const isSoldOut = event.status === 'sold_out';
            const whatsappHref = `${whatsappUrl.split('?')[0]}?text=${encodeURIComponent(
              `Hola La Corrala Escondida, quiero consultar plazas para "${event.title}" (${day} ${month}).`
            )}`;

            return (
              <article className="event-card" key={event.id}>
                <div>
                  <div className="ticket-top">
                    <span className="ticket-serial">
                      CORRALA <i>—</i> N.{String(index + 1).padStart(2, '0')}
                    </span>
                    <ArrowUpRight aria-hidden="true" />
                  </div>
                  <div className="event-date">
                    <strong>{day}</strong>
                    <span>{month}</span>
                  </div>
                  <p className="event-weekday">
                    {weekday} · {event.price !== null ? formatPrice(event.price) : 'Libre'}
                  </p>
                  <h3>{event.title}</h3>
                  <p className="event-description">{event.description}</p>
                </div>

                <div>
                  <div className="event-meta">
                    <span>
                      <Clock3 aria-hidden="true" /> {event.startTime} h
                    </span>
                    <span className={`event-status ${status.dotClass}`}>
                      <i />{' '}
                      {event.status === 'few_left' && event.spotsLeft
                        ? `Últimas ${event.spotsLeft} plazas`
                        : status.text}
                    </span>
                  </div>
                  {isSoldOut ? (
                    <span className="event-link opacity-50">Aforo completo</span>
                  ) : (
                    <a
                      className="event-link"
                      href={event.ticketUrl ?? whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {event.status === 'free_entry' ? 'Reservar mesa' : 'Reservar entrada'}{' '}
                      <ArrowRight aria-hidden="true" />
                    </a>
                  )}
                </div>

                <span className="ticket-perforation" aria-hidden="true" />
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex justify-end">
          <Link className="text-link !mt-0" href="/eventos">
            Ver toda la agenda de eventos <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
