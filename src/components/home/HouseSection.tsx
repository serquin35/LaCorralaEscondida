import Image from 'next/image';
import { ArrowDownRight } from 'lucide-react';
import type { VenueInfo } from '@/domain/types/Venue';

interface HouseSectionProps {
  venue: VenueInfo;
}

export function HouseSection({ venue }: HouseSectionProps) {
  return (
    <section className="house-section section-pad" id="la-casa">
      <div className="page-shell house-grid">
        <div className="house-image-wrap">
          <Image
            className="house-image"
            src="/corrala-detail.png"
            alt="Madera tallada y piedra antigua en el interior de La Corrala Escondida"
            width={520}
            height={658}
          />
          <div className="image-caption">
            <span>Casa de puertas abiertas</span>
            <span>{venue.city}</span>
          </div>
          <span className="house-image-index">
            01 <i /> 03
          </span>
        </div>

        <div className="house-copy">
          <p className="eyebrow">
            <span className="eyebrow-rule" /> El lugar
          </p>
          <h2>
            Hay casas que
            <br />
            te invitan a <em>quedarte.</em>
          </h2>
          <p className="house-intro">{venue.name} es de esas.</p>
          <p className="body-copy">{venue.shortStory}</p>
          <p className="body-copy">Ven por el ambiente. Vuelve porque ya es tu mesa.</p>
          <a
            className="text-link"
            href={venue.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Encuentra tu camino <ArrowDownRight aria-hidden="true" />
          </a>
          <div className="house-stamp" aria-label={`${venue.city}, desde siempre`}>
            <span>
              Alcalá
              <br />
              de Henares
            </span>
            <i>·</i>
            <span>
              desde
              <br />
              siempre
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
