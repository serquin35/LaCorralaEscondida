import type { Metadata } from 'next';
import { contentProvider } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Política de Privacidad',
  description: 'Tratamiento de datos personales en reservas y consultas de La Corrala Escondida.',
};

export default async function PrivacidadPage() {
  const venue = await contentProvider.getVenueInfo();

  return (
    <div className="page-shell flex max-w-3xl flex-col gap-8 pt-28 pb-16 md:pt-36 md:pb-24">
      <div>
        <p className="eyebrow">
          <span className="eyebrow-rule" /> Protección de datos (RGPD)
        </p>
        <h1 className="editorial-heading mt-3 text-4xl text-foreground md:text-5xl">
          Política de Privacidad
        </h1>
      </div>

      <div className="flex flex-col gap-5 text-sm leading-relaxed text-muted-foreground">
        <section className="flex flex-col gap-2">
          <h2 className="font-serif text-2xl text-foreground">
            1. Responsable del tratamiento
          </h2>
          <p>
            Los datos personales recabados a través de los formularios de reserva y
            contacto serán tratados por <strong className="text-foreground">{venue.name}</strong>,
            con domicilio en {venue.address}, {venue.postalCode} {venue.city} ({venue.province}) y
            correo electrónico {venue.email}.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-serif text-2xl text-foreground">
            2. Finalidad y legitimación
          </h2>
          <p>
            Tratamos tu nombre, teléfono, correo electrónico y preferencias de reserva
            exclusivamente para gestionar tu solicitud de mesa, evento de grupo o
            consulta de disponibilidad, sobre la base del consentimiento otorgado al
            enviar el formulario.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-serif text-2xl text-foreground">
            3. Conservación y derechos
          </h2>
          <p>
            Los datos se conservarán únicamente durante el tiempo necesario para
            gestionar la reserva y las obligaciones legales aplicables. Puedes ejercer
            tus derechos de acceso, rectificación, supresión y oposición escribiendo a{' '}
            <a href={`mailto:${venue.email}`} className="text-primary underline">
              {venue.email}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
