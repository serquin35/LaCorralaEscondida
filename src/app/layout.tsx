import type { Metadata } from 'next';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/600.css';
import './globals.css';
import { contentProvider } from '@/lib/content';
import { SiteHeader } from '@/components/ui/SiteHeader';
import { SiteFooter } from '@/components/ui/SiteFooter';
import { StickyMobileBar } from '@/components/ui/StickyMobileBar';

export const metadata: Metadata = {
  title: {
    default: 'La Corrala Escondida · Bar Rústico, Coctelería y Eventos en Alcalá de Henares',
    template: '%s · La Corrala Escondida',
  },
  description:
    'Taberna rústica, cocina para compartir, coctelería de autor y agenda de monólogos, magia y música en directo en Calle Damas 9, Alcalá de Henares.',
  openGraph: {
    title: 'La Corrala Escondida · Alcalá de Henares',
    description:
      'Madera antigua, luz cálida, tapas de autor, coctelería y noches con duende en Calle Damas 9.',
    locale: 'es_ES',
    type: 'website',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const venue = await contentProvider.getVenueInfo();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BarOrPub',
    name: venue.name,
    description: venue.tagline,
    telephone: venue.phone,
    email: venue.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: venue.address,
      addressLocality: venue.city,
      addressRegion: venue.province,
      postalCode: venue.postalCode,
      addressCountry: 'ES',
    },
    servesCuisine: ['Tapas', 'Cocina española', 'Coctelería'],
    priceRange: '€€',
  };

  return (
    <html lang="es" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SiteHeader venueName={venue.name} whatsappUrl={venue.whatsappUrl} />
        <main className="flex-1">{children}</main>
        <SiteFooter venue={venue} />
        <StickyMobileBar whatsappUrl={venue.whatsappUrl} />
      </body>
    </html>
  );
}
