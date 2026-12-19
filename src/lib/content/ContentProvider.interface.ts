import type { EventItem } from '@/domain/types/Event';
import type { MenuCategory, MenuItem } from '@/domain/types/Menu';
import type { VenueInfo } from '@/domain/types/Venue';

export interface ContentProvider {
  getVenueInfo(): Promise<VenueInfo>;
  getMenuCategories(): Promise<MenuCategory[]>;
  getMenuItems(): Promise<MenuItem[]>;
  getFeaturedMenuItems(): Promise<MenuItem[]>;
  getEvents(): Promise<EventItem[]>;
  getFeaturedEvents(): Promise<EventItem[]>;
}
