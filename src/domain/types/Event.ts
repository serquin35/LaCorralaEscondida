export type EventType =
  | 'monologo'
  | 'magia'
  | 'musica'
  | 'bingo_musical'
  | 'cata';

export type TicketStatus =
  | 'available'
  | 'few_left'
  | 'sold_out'
  | 'free_entry';

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  type: EventType;
  dateISO: string;
  startTime: string;
  doorsTime?: string;
  price: number | null;
  status: TicketStatus;
  spotsLeft?: number;
  description: string;
  artist: string;
  ticketUrl?: string;
  featured?: boolean;
}
