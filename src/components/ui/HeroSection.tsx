import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { VenueInfo } from '@/domain/types/Venue';

interface HeroSectionProps {
  venue: VenueInfo;
}

export function HeroSection({ venue }: HeroSectionProps) {
  return (
    <section className="hero" id="inicio" aria-labelledby="hero-title">
      <div
        className="hero-photo"
        role="img"
        aria-label="Interior cálido de madera antigua y luz tenue en La Corrala Escondida"
      />
      <div className="hero-shade" />
      <div className="hero-content page-shell">
        <p className="eyebrow hero-eyebrow">
          <span className="eyebrow-rule" /> {venue.city}{' '}
          <span className="eyebrow-dot">·</span> {venue.address}
        </p>
        <h1 id="hero-title">
          Madera antigua,
          <br />
          brasas y cócteles
          <br />
          al abrigo <em>de la noche.</em>
        </h1>
        <p className="hero-description">
          {venue.tagline}
        </p>
        <div className="hero-actions">
          <Link className="button button-copper" href="/contacto#reservar">
            Reservar mesa <ArrowUpRight aria-hidden="true" />
          </Link>
          <Link className="button button-outline" href="/carta">
            Explorar la carta <ArrowDown aria-hidden="true" />
          </Link>
        </div>
        <div className="hero-footnote">
          <span className="hero-footnote-line" /> Una taberna, muchas noches por contar{' '}
          <span>Est. {venue.city}</span>
        </div>
      </div>
      <a href="#la-casa" className="scroll-cue" aria-label="Descubrir La Corrala">
        <span>Desliza para entrar</span>
        <ArrowDown aria-hidden="true" />
      </a>
    </section>
  );
}
