import type { Metadata } from 'next';
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { contentProvider } from '@/lib/content';
import { BookingForm } from '@/components/ui/BookingForm';

export const metadata: Metadata = {
  title: 'Reservas y Contacto',
  description:
    'Reserva tu mesa, consulta horarios o encuéntranos en Calle Damas 9, Alcalá de Henares, Madrid.',
};

export default async function ContactoPage() {
  const venue = await contentProvider.getVenueInfo();

  return (
    <div className="page-shell flex flex-col gap-12 pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-rule" /> Reservas &amp; Ubicación
          </p>
          <h1 className="editorial-heading text-5xl leading-[0.95] tracking-tight text-foreground md:text-6xl">
            Tu mesa te espera
            <br />
            en <em>la corrala.</em>
          </h1>
        </div>
        <p className="section-aside">
          {venue.address}.
          <br />
          {venue.city}, {venue.province}.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-12" id="reservar">
        {/* Formulario de reserva */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <h2 className="font-serif text-3xl font-normal text-foreground">
            Solicitar reserva de mesa
          </h2>
          <p className="text-sm text-muted-foreground">
            Para grupos de hasta 12 personas. La reserva queda sujeta a confirmación
            por nuestro equipo.
          </p>
          <BookingForm whatsappUrl={venue.whatsappUrl} />
        </div>

        {/* Información de contacto y horarios */}
        <aside className="flex flex-col gap-6 lg:col-span-5">
          <div className="flex flex-col gap-4 border border-border bg-card p-6">
            <p className="eyebrow">
              <span className="eyebrow-rule" /> Encuéntranos
            </p>
            <div className="flex items-start gap-3 text-sm text-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="font-medium">{venue.address}</p>
                <p className="text-muted-foreground">
                  {venue.postalCode} {venue.city}, {venue.province}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <a
                href={`tel:${venue.phone.replace(/\s+/g, '')}`}
                className="font-mono tabular-nums text-foreground hover:text-primary"
              >
                {venue.phone}
              </a>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <a
                href={`mailto:${venue.email}`}
                className="text-foreground hover:text-primary"
              >
                {venue.email}
              </a>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={venue.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-outline"
              >
                Abrir en Google Maps <ArrowUpRight aria-hidden="true" />
              </a>
              <a
                href={venue.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-copper"
              >
                WhatsApp directo <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-4 border border-border bg-card p-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Horarios</span>
            </div>
            <ul className="flex flex-col gap-3 text-sm">
              {venue.openingHours.map((slot) => (
                <li
                  key={slot.days}
                  className="flex flex-col gap-0.5 border-b border-border/60 pb-2.5 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-foreground">{slot.days}</span>
                    <span className="font-mono text-xs tabular-nums text-primary">
                      {slot.hours}
                    </span>
                  </div>
                  {slot.note ? (
                    <span className="text-xs text-muted-foreground">{slot.note}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
