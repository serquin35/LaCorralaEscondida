import Link from 'next/link';
import { ArrowUpRight, AtSign, MapPin } from 'lucide-react';
import type { VenueInfo } from '@/domain/types/Venue';

interface SiteFooterProps {
  venue: VenueInfo;
}

export function SiteFooter({ venue }: SiteFooterProps) {
  return (
    <footer className="site-footer" id="ubicacion">
      <div className="page-shell">
        <div className="footer-main">
          <div className="footer-brand-block">
            <Link className="brand footer-brand" href="/">
              <span className="brand-mark" aria-hidden="true">
                C
              </span>
              <span className="brand-name">
                La Corrala <em>Escondida</em>
              </span>
            </Link>
            <p>
              La noche tiene su sitio.
              <br />
              Alcalá también.
            </p>
            <a
              className="instagram-link"
              href={venue.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <AtSign aria-hidden="true" />
              <span>{venue.instagramHandle}</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>

          <div className="footer-location">
            <p className="eyebrow">
              <span className="eyebrow-rule" /> Encuéntranos
            </p>
            <a
              className="address-link"
              href={venue.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin aria-hidden="true" />
              <span>
                {venue.address}
                <br />
                {venue.postalCode} {venue.city}, {venue.province}
              </span>
              <ArrowUpRight aria-hidden="true" />
            </a>
            <a
              className="map-link"
              href={venue.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir en el mapa <ArrowUpRight aria-hidden="true" />
            </a>
          </div>

          <div className="footer-hours">
            <p className="eyebrow">
              <span className="eyebrow-rule" /> Horario
            </p>
            {venue.openingHours.map((slot) => (
              <p key={slot.days}>
                <span>{slot.days}</span>
                <span>{slot.hours}</span>
              </p>
            ))}
            <p className="hours-note">
              Tel. {venue.phone} · Consulta disponibilidad para grupos.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 {venue.name}</span>
          <span>Hecha para quedarse un rato más.</span>
          <div>
            <Link href="/grupos">Grupos</Link>
            <Link href="/contacto">Contacto</Link>
            <Link href="/legal/privacidad">Privacidad</Link>
            <Link href="/legal/aviso-legal">Aviso legal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
