'use client';

import { useMemo, useState } from 'react';
import { Sparkles, Sprout, WineOff } from 'lucide-react';
import type { MenuCategory, MenuCategoryId, MenuItem } from '@/domain/types/Menu';
import { MenuItemCard } from '@/components/ui/MenuItemCard';

interface CartaExplorerProps {
  categories: MenuCategory[];
  items: MenuItem[];
}

export function CartaExplorer({ categories, items }: CartaExplorerProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId | 'all'>('all');
  const [onlyVegan, setOnlyVegan] = useState(false);
  const [onlyGlutenFree, setOnlyGlutenFree] = useState(false);
  const [onlyAlcoholFree, setOnlyAlcoholFree] = useState(false);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) return false;
      if (onlyVegan && !item.isVegan) return false;
      if (onlyGlutenFree && !item.isGlutenFree) return false;
      if (onlyAlcoholFree && !item.isAlcoholFree) return false;
      return true;
    });
  }, [items, activeCategory, onlyVegan, onlyGlutenFree, onlyAlcoholFree]);

  const visibleCategories = useMemo(() => {
    if (activeCategory === 'all') {
      return categories.filter((cat) =>
        filteredItems.some((item) => item.categoryId === cat.id)
      );
    }
    return categories.filter((cat) => cat.id === activeCategory);
  }, [categories, activeCategory, filteredItems]);

  const tabs: Array<{ id: MenuCategoryId | 'all'; label: string }> = [
    { id: 'all', label: 'Toda la carta' },
    ...categories.map((c) => ({ id: c.id, label: c.name })),
  ];

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-5">
        <div className="menu-tabs !mt-0" role="tablist" aria-label="Categorías de la carta">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === tab.id}
              onClick={() => setActiveCategory(tab.id)}
              className={`menu-tab${activeCategory === tab.id ? ' is-active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="mr-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Filtros:
          </span>
          <button
            type="button"
            onClick={() => setOnlyVegan((v) => !v)}
            aria-pressed={onlyVegan}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
              onlyVegan
                ? 'border-accent bg-accent/25 text-foreground'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <Sprout className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Vegano</span>
          </button>

          <button
            type="button"
            onClick={() => setOnlyGlutenFree((v) => !v)}
            aria-pressed={onlyGlutenFree}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
              onlyGlutenFree
                ? 'border-primary/60 bg-secondary text-primary'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Sin gluten</span>
          </button>

          <button
            type="button"
            onClick={() => setOnlyAlcoholFree((v) => !v)}
            aria-pressed={onlyAlcoholFree}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
              onlyAlcoholFree
                ? 'border-primary/60 bg-secondary text-primary'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <WineOff className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>0,0% Sin alcohol</span>
          </button>
        </div>
      </div>

      {visibleCategories.length === 0 ? (
        <div className="border border-border bg-card p-8 text-center">
          <p className="font-serif text-2xl text-foreground">
            No hay platos que coincidan con estos filtros.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Prueba a desactivar alguno de los filtros o vuelve a ver toda la carta.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setOnlyVegan(false);
              setOnlyGlutenFree(false);
              setOnlyAlcoholFree(false);
            }}
            className="button button-copper mt-5"
          >
            Restablecer carta
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-14">
          {visibleCategories.map((category) => {
            const categoryItems = filteredItems.filter(
              (item) => item.categoryId === category.id
            );

            return (
              <section key={category.id} className="flex flex-col gap-5">
                <div className="flex flex-col gap-1 border-b border-border pb-3">
                  <h2 className="font-serif text-3xl font-normal text-foreground md:text-4xl">
                    {category.name}
                  </h2>
                  <p className="text-xs text-muted-foreground md:text-sm">
                    {category.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {categoryItems.map((item) => (
                    <MenuItemCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
