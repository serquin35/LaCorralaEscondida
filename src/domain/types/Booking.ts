export type BookingStatus = 'idle' | 'sending' | 'success' | 'error';

export interface BookingRequest {
  guests: number;
  date: string;
  time: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  zonePreference?: 'corrala' | 'barra' | 'indiferente';
}

export interface GroupInquiry {
  eventType: 'cumpleanos' | 'empresa' | 'privado' | 'otro';
  guests: number;
  date: string;
  name: string;
  phone: string;
  email: string;
  message?: string;
}
