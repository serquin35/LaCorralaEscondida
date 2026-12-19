import type { Metadata } from 'next';
import { contentProvider } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Aviso Legal',
  description: 'Información legal y datos identificativos de La Corrala Escondida.',
};

export default async function AvisoLegalPage() {
  const venue = await contentProvider.getVenueInfo();

  return (
    <div className="page-shell flex max-w-3xl flex-col gap-8 pt-28 pb-16 md:pt-36 md:pb-24">
      <div>
        <p className="eyebrow">
          <span className="eyebrow-rule" /> Información legal
        </p>
        <h1 className="editorial-heading mt-3 text-4xl text-foreground md:text-5xl">
          Aviso Legal
        </h1>
      </div>

      <div className="flex flex-col gap-5 text-sm leading-relaxed text-muted-foreground">
        <section className="flex flex-col gap-2">
          <h2 className="font-serif text-2xl text-foreground">
            1. Titularidad del sitio web
          </h2>
          <p>
            En cumplimiento de la Ley 34/2002, de 11 de julio, de Servicios de la
            Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa
            que este sitio web corresponde a <strong className="text-foreground">{venue.name}</strong>,
            con establecimiento en {venue.address}, {venue.postalCode} {venue.city} ({venue.province}),
            correo electrónico de contacto {venue.email} y teléfono {venue.phone}.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-serif text-2xl text-foreground">
            2. Condiciones de uso
          </h2>
          <p>
            El acceso y navegación por este sitio web atribuye la condición de usuario
            e implica la aceptación de las condiciones aquí recogidas. Los precios,
            platos y horarios mostrados tienen carácter informativo y pueden variar
            según disponibilidad en sala.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-serif text-2xl text-foreground">
            3. Propiedad intelectual
          </h2>
          <p>
            Los textos, fotografías, identidad visual y código fuente presentes en esta
            web son titularidad de {venue.name} o se utilizan con autorización expresa.
          </p>
        </section>
      </div>
    </div>
  );
}
