'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu as MenuIcon, X } from 'lucide-react';

interface SiteHeaderProps {
  venueName: string;
  whatsappUrl: string;
}

export function SiteHeader({ venueName, whatsappUrl }: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 32);
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  const isHome = pathname === '/';
  const isScrolledOrSubpage = scrolled || !isHome || menuOpen;

  return (
    <header className={`site-header${isScrolledOrSubpage ? ' is-scrolled' : ''}`}>
      <Link
        className="brand"
        href="/"
        aria-label={`${venueName}, inicio`}
        onClick={() => setMenuOpen(false)}
      >
        <span className="brand-mark" aria-hidden="true">
          C
        </span>
        <span className="brand-name">
          La Corrala <em>Escondida</em>
        </span>
      </Link>

      <button
        className="mobile-menu-button"
        type="button"
        aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        {menuOpen ? <X aria-hidden="true" /> : <MenuIcon aria-hidden="true" />}
      </button>

      <nav
        className={`main-nav${menuOpen ? ' is-open' : ''}`}
        aria-label="Navegación principal"
      >
        <Link href="/#la-casa" onClick={() => setMenuOpen(false)}>
          La casa
        </Link>
        <Link
          href="/carta"
          className={pathname === '/carta' ? 'is-active' : undefined}
          onClick={() => setMenuOpen(false)}
        >
          La carta
        </Link>
        <Link
          href="/eventos"
          className={pathname === '/eventos' ? 'is-active' : undefined}
          onClick={() => setMenuOpen(false)}
        >
          Agenda
        </Link>
        <Link
          href="/grupos"
          className={pathname === '/grupos' ? 'is-active' : undefined}
          onClick={() => setMenuOpen(false)}
        >
          Grupos
        </Link>
        <Link
          href="/contacto"
          className={pathname === '/contacto' ? 'is-active' : undefined}
          onClick={() => setMenuOpen(false)}
        >
          Contacto
        </Link>
        <Link
          className="nav-booking"
          href="/contacto#reservar"
          onClick={() => setMenuOpen(false)}
        >
          Reservar mesa <ArrowUpRight aria-hidden="true" />
        </Link>
      </nav>
    </header>
  );
}
