import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

interface StickyMobileBarProps {
  whatsappUrl?: string;
}

export function StickyMobileBar({ whatsappUrl }: StickyMobileBarProps) {
  void whatsappUrl;
  return (
    <Link
      className="mobile-reserve"
      href="/contacto#reservar"
      aria-label="Reservar mesa"
    >
      Reservar mesa <ArrowUpRight aria-hidden="true" />
    </Link>
  );
}
