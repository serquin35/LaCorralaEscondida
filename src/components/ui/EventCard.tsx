import { Clock, Mic2, Music, Sparkles, Ticket, Users, Wand2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { EventItem, EventType, TicketStatus } from '@/domain/types/Event';
import { formatEventDateParts, formatPrice } from '@/lib/format';

interface EventCardProps {
  event: EventItem;
  whatsappUrl: string;
}

const EVENT_TYPE_META: Record<EventType, { label: string; Icon: LucideIcon }> = {
  monologo: { label: 'Monólogo', Icon: Mic2 },
  magia: { label: 'Magia de cerca', Icon: Wand2 },
  musica: { label: 'Música en directo', Icon: Music },
  bingo_musical: { label: 'Bingo musical', Icon: Sparkles },
  cata: { label: 'Cata guiada', Icon: Users },
};

const STATUS_META: Record<
  TicketStatus,
  { label: string; className: string }
> = {
  available: {
    label: 'Entradas disponibles',
    className: 'border-primary/30 bg-secondary text-primary',
  },
  few_left: {
    label: 'Últimas plazas',
    className: 'border-warning/40 bg-warning/15 text-warning',
  },
  sold_out: {
    label: 'Agotado',
    className: 'border-destructive/40 bg-destructive/15 text-destructive',
  },
  free_entry: {
    label: 'Entrada libre',
    className: 'border-accent/50 bg-accent/20 text-foreground',
  },
};

export function EventCard({ event, whatsappUrl }: EventCardProps) {
  const { day, month, weekday } = formatEventDateParts(event.dateISO);
  const { label: typeLabel, Icon: TypeIcon } = EVENT_TYPE_META[event.type];
  const statusInfo = STATUS_META[event.status];
  const isSoldOut = event.status === 'sold_out';

  const whatsappBookingHref = `${whatsappUrl.split('?')[0]}?text=${encodeURIComponent(
    `Hola La Corrala Escondida, quiero consultar plazas para "${event.title}" (${day} ${month}).`
  )}`;

  return (
    <article className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40 md:flex-row md:items-stretch md:gap-6 md:p-6">
      {/* Bloque tipográfico estilo cartel */}
      <div className="flex shrink-0 items-center justify-between rounded-lg border border-border bg-muted px-4 py-3 md:w-28 md:flex-col md:justify-center md:text-center">
        <div className="flex items-baseline gap-2 md:flex-col md:items-center md:gap-0">
          <span className="font-mono text-2xl font-semibold tabular-nums text-primary md:text-3xl">
            {day}
          </span>
          <span className="text-xs font-semibold tracking-widest text-foreground uppercase">
            {month}
          </span>
        </div>
        <span className="text-xs text-muted-foreground md:mt-1">{weekday}</span>
      </div>

      {/* Cuerpo del evento */}
      <div className="flex flex-1 flex-col justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              <TypeIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{typeLabel}</span>
            </span>

            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusInfo.className}`}
            >
              {event.status === 'few_left' && event.spotsLeft
                ? `Últimas ${event.spotsLeft} plazas`
                : statusInfo.label}
            </span>
          </div>

          <h3 className="font-serif text-2xl font-semibold leading-tight text-foreground">
            {event.title}
          </h3>
          <p className="text-sm font-medium text-foreground/85">
            {event.artist} · <span className="text-muted-foreground">{event.subtitle}</span>
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {event.description}
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-foreground/90">
              <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>{event.startTime} h</span>
            </span>
            {event.doorsTime ? (
              <span className="text-xs text-muted-foreground">
                Apertura {event.doorsTime} h
              </span>
            ) : null}
            <span className="font-mono text-base font-semibold tabular-nums text-primary">
              {event.price !== null ? formatPrice(event.price) : 'Libre'}
            </span>
          </div>

          {isSoldOut ? (
            <span className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-border bg-muted px-4 py-2.5 text-sm font-medium text-muted-foreground">
              <Ticket className="h-4 w-4" aria-hidden="true" />
              <span>Aforo completo</span>
            </span>
          ) : (
            <a
              href={event.ticketUrl ?? whatsappBookingHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Ticket className="h-4 w-4" aria-hidden="true" />
              <span>
                {event.status === 'free_entry' ? 'Reservar mesa' : 'Reservar plaza'}
              </span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
