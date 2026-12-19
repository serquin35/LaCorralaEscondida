import type { Metadata } from 'next';
import { Info } from 'lucide-react';
import { contentProvider } from '@/lib/content';
import { CartaExplorer } from '@/components/carta/CartaExplorer';

export const metadata: Metadata = {
  title: 'Carta Digital',
  description:
    'Descubre nuestras tapas, raciones al centro, burgers, coctelería de autor y vinos en La Corrala Escondida (Alcalá de Henares).',
};

export default async function CartaPage() {
  const [categories, items] = await Promise.all([
    contentProvider.getMenuCategories(),
    contentProvider.getMenuItems(),
  ]);

  return (
    <div className="page-shell flex flex-col gap-10 pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-rule" /> Cocina &amp; barra
          </p>
          <h1 className="editorial-heading text-5xl leading-[0.95] tracking-tight text-foreground md:text-6xl">
            La carta, <em>sin prisa.</em>
          </h1>
        </div>
        <p className="section-aside">
          Precios con IVA incluido.
          <br />
          Consulta alérgenos y opciones.
        </p>
      </div>

      <CartaExplorer categories={categories} items={items} />

      <div className="flex items-start gap-3 border border-border bg-card/70 p-4 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          Si tienes alguna alergia o intolerancia alimentaria, avisa siempre a nuestro
          equipo en sala antes de pedir para confirmar posibles trazas en cocina.
        </p>
      </div>
    </div>
  );
}
