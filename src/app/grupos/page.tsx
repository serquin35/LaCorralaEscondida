import type { Metadata } from 'next';
import { GlassWater, Sparkles, UtensilsCrossed } from 'lucide-react';
import { contentProvider } from '@/lib/content';
import { GroupInquiryForm } from '@/components/grupos/GroupInquiryForm';

export const metadata: Metadata = {
  title: 'Eventos Privados y Grupos',
  description:
    'Celebra cumpleaños, cenas de empresa o reuniones privadas en La Corrala Escondida (Calle Damas 9, Alcalá de Henares).',
};

export default async function GruposPage() {
  const venue = await contentProvider.getVenueInfo();

  return (
    <div className="page-shell flex flex-col gap-12 pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-rule" /> Una ocasión, una casa
          </p>
          <h1 className="editorial-heading text-5xl leading-[0.95] tracking-tight text-foreground md:text-6xl">
            Las buenas noches
            <br />
            se celebran <em>juntos.</em>
          </h1>
        </div>
        <p className="section-aside">
          Desde 8 hasta 60 personas.
          <br />
          A medida en el casco histórico.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-5">
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
            Ya sea un cumpleaños entre amigos, una cena de equipo o una reunión
            privada con espectáculo, preparamos la corrala para que solo tengas que
            brindar.
          </p>

          <div className="flex flex-col gap-4 border-t border-border pt-6">
            <div className="flex items-start gap-3">
              <UtensilsCrossed
                className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-serif text-xl text-foreground">
                  Menús de picoteo o mesa corrida
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Opciones cerradas por persona adaptadas a alergias, intolerancias
                  y dietas veganas.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <GlassWater
                className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-serif text-xl text-foreground">
                  Barras de coctelería &amp; vinos
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Tickets de copa, barras privadas de cócteles de autor y alternativas
                  0,0% sin alcohol.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Sparkles
                className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-serif text-xl text-foreground">
                  ¿Magia o monólogo privado?
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Podemos coordinar pases privados de magia de cerca o comedia para
                  hacer la noche inolvidable.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <GroupInquiryForm whatsappUrl={venue.whatsappUrl} />
        </div>
      </div>
    </div>
  );
}
