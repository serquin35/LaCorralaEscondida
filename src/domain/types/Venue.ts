export interface OpeningHours {
  days: string;
  hours: string;
  note?: string;
}

export interface VenueInfo {
  name: string;
  tagline: string;
  shortStory: string;
  address: string;
  postalCode: string;
  city: string;
  province: string;
  phone: string;
  whatsappUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  email: string;
  googleMapsUrl: string;
  openingHours: OpeningHours[];
}
