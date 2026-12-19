'use client';

import type { KeyboardEvent } from 'react';
import type { MenuCategory, MenuCategoryId } from '@/domain/types/Menu';

interface MenuCategoryTabsProps {
  categories: MenuCategory[];
  activeCategory: MenuCategoryId | 'all';
  onSelect: (category: MenuCategoryId | 'all') => void;
}

export function MenuCategoryTabs({
  categories,
  activeCategory,
  onSelect,
}: MenuCategoryTabsProps) {
  const tabs: Array<{ id: MenuCategoryId | 'all'; label: string }> = [
    { id: 'all', label: 'Toda la carta' },
    ...categories.map((cat) => ({ id: cat.id, label: cat.name })),
  ];

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = tabs[(index + 1) % tabs.length];
      onSelect(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = tabs[(index - 1 + tabs.length) % tabs.length];
      onSelect(prev.id);
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Categorías de la carta"
      className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0"
    >
      {tabs.map((tab, index) => {
        const isSelected = activeCategory === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isSelected}
            onClick={() => onSelect(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isSelected
                ? 'border-primary/60 bg-secondary text-primary'
                : 'border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
