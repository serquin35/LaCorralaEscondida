import type { Metadata } from 'next';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { contentProvider } from '@/lib/content';
import { EventosExplorer } from '@/components/eventos/EventosExplorer';

export const metadata: Metadata = {
  title: 'Eventos y Agenda',
  description:
    'Monólogos, magia de cerca, música acústica en directo, bingos musicales y catas en La Corrala Escondida (Calle Damas 9, Alcalá de Henares).',
};

export default async function EventosPage() {
  const [events, venue] = await Promise.all([
    contentProvider.getEvents(),
    contentProvider.getVenueInfo(),
  ]);

  return (
    <div className="page-shell flex flex-col gap-10 pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-rule" /> Cuando cae la noche
          </p>
          <h1 className="editorial-heading text-5xl leading-[0.95] tracking-tight text-foreground md:text-6xl">
            La agenda de <em>la casa.</em>
          </h1>
        </div>
        <p className="section-aside">
          Aforo íntimo bajo las vigas.
          <br />
          Calle Damas, 9 · Alcalá.
        </p>
      </div>

      <EventosExplorer events={events} whatsappUrl={venue.whatsappUrl} />

      <div className="flex flex-col items-start justify-between gap-4 border border-primary/25 bg-card p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h2 className="font-serif text-2xl font-normal text-foreground">
              ¿Buscas organizar un evento privado o cumpleaños?
            </h2>
            <p className="text-sm text-muted-foreground">
              En FASE 2 habilitaremos la página dedicada para grupos y reservas automáticas.
            </p>
          </div>
        </div>
        <a
          href={venue.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="button button-copper shrink-0"
        >
          Consultar por WhatsApp <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
