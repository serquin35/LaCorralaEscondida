'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { MenuCategory, MenuCategoryId, MenuItem } from '@/domain/types/Menu';
import { formatPrice } from '@/lib/format';

interface MenuPreviewSectionProps {
  categories: MenuCategory[];
  items: MenuItem[];
}

export function MenuPreviewSection({ categories, items }: MenuPreviewSectionProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>(
    categories[0]?.id ?? 'tapas'
  );

  const visibleItems = items.filter((item) => item.categoryId === activeCategory);

  return (
    <section className="menu-section section-pad" id="carta">
      <div className="page-shell">
        <div className="section-heading menu-heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-rule" /> Cocina &amp; barra
            </p>
            <h2>
              La carta, <em>sin prisa.</em>
            </h2>
          </div>
          <p className="section-aside">
            Para picar al centro,
            <br />
            brindar y volver a pedir.
          </p>
        </div>

        <div className="menu-tabs" role="tablist" aria-label="Categorías de la carta">
          {categories.map((category) => (
            <button
              className={`menu-tab${activeCategory === category.id ? ' is-active' : ''}`}
              key={category.id}
              type="button"
              role="tab"
              id={`home-tab-${category.id}`}
              aria-selected={activeCategory === category.id}
              aria-controls="home-menu-list"
              onClick={() => setActiveCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div
          className="menu-list"
          id="home-menu-list"
          role="tabpanel"
          aria-labelledby={`home-tab-${activeCategory}`}
        >
          {visibleItems.length > 0 ? (
            visibleItems.map((item, index) => {
              const tags: string[] = [];
              if (item.isRecommended) tags.push('De la casa');
              if (item.isVegan) tags.push('Vegano');
              if (item.isGlutenFree) tags.push('Sin gluten');
              if (item.isAlcoholFree) tags.push('0,0%');

              return (
                <article className="menu-item" key={item.id}>
                  <span className="menu-item-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="menu-item-copy">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                    {tags.length > 0 ? (
                      <div className="menu-tags">
                        {tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <span className="menu-dots" aria-hidden="true" />
                  <span className="menu-price">{formatPrice(item.price)}</span>
                </article>
              );
            })
          ) : (
            <p className="menu-empty">
              Esta página de la carta se está preparando. Pregúntanos por las sugerencias de hoy.
            </p>
          )}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="menu-note !mt-0">
            <span className="note-star">✳</span> Pregunta por los platos de temporada y los
            detalles de alérgenos.
          </p>
          <Link className="text-link !mt-0" href="/carta">
            Ver carta completa con filtros de alérgenos <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
