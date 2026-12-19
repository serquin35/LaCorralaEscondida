import { cacheLife, cacheTag } from 'next/cache';
import type { EventItem, EventType, TicketStatus } from '@/domain/types/Event';
import type { Allergen, MenuCategory, MenuCategoryId, MenuItem } from '@/domain/types/Menu';
import type { OpeningHours, VenueInfo } from '@/domain/types/Venue';
import type { ContentProvider } from './ContentProvider.interface';
import { MockContentProvider } from './MockContentProvider';

interface SupabaseVenueRow {
  name: string;
  tagline: string;
  short_story: string;
  address: string;
  postal_code: string;
  city: string;
  province: string;
  phone: string;
  whatsapp_url: string;
  instagram_handle: string;
  instagram_url: string;
  email: string;
  google_maps_url: string;
  opening_hours: OpeningHours[];
}

interface SupabaseCategoryRow {
  id: MenuCategoryId;
  name: string;
  description: string;
  sort_order: number;
}

interface SupabaseMenuItemRow {
  id: string;
  category_id: MenuCategoryId;
  name: string;
  description: string;
  price: number | string;
  allergens: Allergen[];
  is_vegan: boolean;
  is_gluten_free: boolean;
  is_recommended: boolean;
  is_alcohol_free: boolean;
  pairing_note: string | null;
  available: boolean;
}

interface SupabaseEventRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  event_type: EventType;
  date_iso: string;
  start_time: string;
  doors_time: string | null;
  price: number | string | null;
  status: TicketStatus;
  spots_left: number | null;
  description: string;
  artist: string;
  ticket_url: string | null;
  featured: boolean;
}

async function fetchSupabaseTable<T>(
  supabaseUrl: string,
  publishableKey: string,
  path: string
): Promise<T[] | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag('corrala-content');

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${publishableKey}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return null;
    }

    const rows = (await response.json()) as T[];
    return Array.isArray(rows) ? rows : null;
  } catch {
    return null;
  }
}

export class CmsContentProvider implements ContentProvider {
  private readonly fallback = new MockContentProvider();

  constructor(
    private readonly supabaseUrl: string,
    private readonly publishableKey: string
  ) {}

  async getVenueInfo(): Promise<VenueInfo> {
    const rows = await fetchSupabaseTable<SupabaseVenueRow>(
      this.supabaseUrl,
      this.publishableKey,
      'venue_info?id=eq.1&limit=1'
    );

    const row = rows?.[0];
    if (!row) return this.fallback.getVenueInfo();

    return {
      name: row.name,
      tagline: row.tagline,
      shortStory: row.short_story,
      address: row.address,
      postalCode: row.postal_code,
      city: row.city,
      province: row.province,
      phone: row.phone,
      whatsappUrl: row.whatsapp_url,
      instagramHandle: row.instagram_handle,
      instagramUrl: row.instagram_url,
      email: row.email,
      googleMapsUrl: row.google_maps_url,
      openingHours: row.opening_hours,
    };
  }

  async getMenuCategories(): Promise<MenuCategory[]> {
    const rows = await fetchSupabaseTable<SupabaseCategoryRow>(
      this.supabaseUrl,
      this.publishableKey,
      'menu_categories?order=sort_order.asc'
    );

    if (!rows || rows.length === 0) return this.fallback.getMenuCategories();

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      order: row.sort_order,
    }));
  }

  async getMenuItems(): Promise<MenuItem[]> {
    const rows = await fetchSupabaseTable<SupabaseMenuItemRow>(
      this.supabaseUrl,
      this.publishableKey,
      'menu_items?available=eq.true'
    );

    if (!rows || rows.length === 0) return this.fallback.getMenuItems();

    return rows.map((row) => ({
      id: row.id,
      categoryId: row.category_id,
      name: row.name,
      description: row.description,
      price: Number(row.price),
      allergens: row.allergens ?? [],
      isVegan: row.is_vegan,
      isGlutenFree: row.is_gluten_free,
      isRecommended: row.is_recommended,
      isAlcoholFree: row.is_alcohol_free,
      pairingNote: row.pairing_note ?? undefined,
      available: row.available,
    }));
  }

  async getFeaturedMenuItems(): Promise<MenuItem[]> {
    const items = await this.getMenuItems();
    return items.filter((item) => item.isRecommended);
  }

  async getEvents(): Promise<EventItem[]> {
    const rows = await fetchSupabaseTable<SupabaseEventRow>(
      this.supabaseUrl,
      this.publishableKey,
      'events?order=date_iso.asc'
    );

    if (!rows || rows.length === 0) return this.fallback.getEvents();

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      subtitle: row.subtitle,
      type: row.event_type,
      dateISO: row.date_iso,
      startTime: row.start_time,
      doorsTime: row.doors_time ?? undefined,
      price: row.price !== null ? Number(row.price) : null,
      status: row.status,
      spotsLeft: row.spots_left ?? undefined,
      description: row.description,
      artist: row.artist,
      ticketUrl: row.ticket_url ?? undefined,
      featured: row.featured,
    }));
  }

  async getFeaturedEvents(): Promise<EventItem[]> {
    const events = await this.getEvents();
    return events.filter((evt) => evt.featured);
  }
}
