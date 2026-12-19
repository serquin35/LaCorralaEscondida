import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

interface GroupsSectionProps {
  whatsappUrl?: string;
}

export function GroupsSection({ whatsappUrl }: GroupsSectionProps) {
  void whatsappUrl;
  return (
    <section className="groups-section" id="grupos">
      <div
        className="groups-photo"
        role="img"
        aria-label="Mesa preparada para una celebración entre amigos en La Corrala Escondida"
      />
      <div className="groups-overlay" />
      <div className="page-shell groups-content">
        <p className="eyebrow">
          <span className="eyebrow-rule" /> Una ocasión, una casa
        </p>
        <h2>
          Las buenas noches
          <br />
          se celebran <em>juntos.</em>
        </h2>
        <p>
          Cumpleaños, cenas de equipo o una celebración sin motivo. Cuéntanos qué
          imaginas y encontraremos sitio alrededor de la mesa.
        </p>
        <Link className="button button-copper" href="/grupos">
          Celebra en La Corrala <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>
      <span className="groups-note">Para los que siempre encuentran un motivo</span>
    </section>
  );
}
