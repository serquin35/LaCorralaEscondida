import {
  Bean,
  Egg,
  Fish,
  Flame,
  Milk,
  Nut,
  Shell,
  Sparkles,
  Sprout,
  Wheat,
  Wine,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Allergen, MenuItem } from '@/domain/types/Menu';
import { formatPrice } from '@/lib/format';

interface MenuItemCardProps {
  item: MenuItem;
}

const ALLERGEN_META: Record<Allergen, { label: string; Icon: LucideIcon }> = {
  gluten: { label: 'Contiene gluten', Icon: Wheat },
  lacteos: { label: 'Contiene lácteos', Icon: Milk },
  huevo: { label: 'Contiene huevo', Icon: Egg },
  frutos_secos: { label: 'Contiene frutos de cáscara', Icon: Nut },
  pescado: { label: 'Contiene pescado', Icon: Fish },
  crustaceos: { label: 'Contiene crustáceos', Icon: Shell },
  soja: { label: 'Contiene soja', Icon: Bean },
  sulfitos: { label: 'Contiene sulfitos', Icon: Wine },
  mostaza: { label: 'Contiene mostaza', Icon: Flame },
};

export function MenuItemCard({ item }: MenuItemCardProps) {
  return (
    <article className="flex h-full flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40 md:p-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-serif text-xl font-semibold leading-snug text-foreground">
            {item.name}
          </h3>
          <span className="shrink-0 font-mono text-base font-medium tabular-nums text-primary">
            {formatPrice(item.price)}
          </span>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>

        {item.pairingNote ? (
          <p className="mt-1 text-xs italic text-primary/90">
            Nota de barra: {item.pairingNote}
          </p>
        ) : null}
      </div>

      {/* Etiquetas dietéticas discretas y alérgenos con Lucide */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <div className="flex flex-wrap items-center gap-2">
          {item.isRecommended ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-primary">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>De la casa</span>
            </span>
          ) : null}
          {item.isVegan ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/25 px-2.5 py-0.5 text-[11px] font-medium text-foreground/90">
              <Sprout className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Vegano</span>
            </span>
          ) : null}
          {item.isGlutenFree ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              <span>Sin gluten</span>
            </span>
          ) : null}
          {item.isAlcoholFree ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              <span>0,0%</span>
            </span>
          ) : null}
        </div>

        {item.allergens.length > 0 ? (
          <div
            className="flex items-center gap-2 text-muted-foreground"
            aria-label={`Alérgenos: ${item.allergens
              .map((a) => ALLERGEN_META[a].label)
              .join(', ')}`}
          >
            {item.allergens.map((allergen) => {
              const { label, Icon } = ALLERGEN_META[allergen];
              return (
                <span
                  key={allergen}
                  title={label}
                  aria-label={label}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-muted/70 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              );
            })}
          </div>
        ) : null}
      </div>
    </article>
  );
}
