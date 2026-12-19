import type { EventItem } from '@/domain/types/Event';
import type { MenuCategory, MenuItem } from '@/domain/types/Menu';
import type { VenueInfo } from '@/domain/types/Venue';
import type { ContentProvider } from './ContentProvider.interface';

const VENUE_INFO: VenueInfo = {
  name: 'La Corrala Escondida',
  tagline: 'Taberna rústica, coctelería de autor y noches con duende en el corazón de Alcalá.',
  shortStory:
    'Escondida tras un portón de madera centenaria en la Calle Damas, nuestra corrala recupera el alma de las antiguas casas de vecinos complutenses: vigas vistas, luz de candil, cocina honesta para compartir y una barra de coctelería pensada para alargar la sobremesa sin prisas.',
  address: 'Calle Damas, 9',
  postalCode: '28801',
  city: 'Alcalá de Henares',
  province: 'Madrid',
  phone: '+34 918 824 510',
  whatsappUrl: 'https://wa.me/34600123456?text=Hola%20La%20Corrala%20Escondida,%20me%20gustar%C3%ADa%20consultar%20para%20reservar%20mesa',
  instagramHandle: '@lacorralaescondida',
  instagramUrl: 'https://instagram.com/lacorralaescondida',
  email: 'hola@lacorralaescondida.es',
  googleMapsUrl: 'https://maps.google.com/?q=Calle+Damas+9+Alcala+de+Henares',
  openingHours: [
    { days: 'Miércoles y Jueves', hours: '18:30 – 01:00' },
    { days: 'Viernes y Sábado', hours: '13:00 – 02:30', note: 'Cocina hasta las 23:45' },
    { days: 'Domingo', hours: '13:00 – 23:00', note: 'Sesión vermut desde las 13:00' },
    { days: 'Lunes y Martes', hours: 'Cerrado por descanso' },
  ],
};

const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'tapas',
    name: 'Para Abrir Boca',
    description: 'Bocados de taberna y platillos pensados para el primer brindis.',
    order: 1,
  },
  {
    id: 'raciones',
    name: 'Raciones al Centro',
    description: 'Brasa, cuchara y producto de cercanía para compartir en la corrala.',
    order: 2,
  },
  {
    id: 'burgers',
    name: 'Brioches & Burgers',
    description: 'Carne de la Sierra de Guadarrama y opciones vegetales en pan artesano.',
    order: 3,
  },
  {
    id: 'cocteleria',
    name: 'Coctelería de Autor',
    description: 'Maceraciones caseras, destilados nobles y sin alcohol con carácter.',
    order: 4,
  },
  {
    id: 'vinos',
    name: 'Vinos & Vermuts',
    description: 'Selección de bodegas de Madrid, clásicas y vermut de grifo.',
    order: 5,
  },
  {
    id: 'postres',
    name: 'Dulce Final',
    description: 'Recetas caseras con guiños a la tradición de Alcalá.',
    order: 6,
  },
];

const MENU_ITEMS: MenuItem[] = [
  // TAPAS
  {
    id: 'tapa-gilda-ahumada',
    categoryId: 'tapas',
    name: 'Gilda de la Corrala (2 uds.)',
    description: 'Anchoa del Cantábrico, aceituna gordal aliñada, piparra vasca y velo de aceite ahumado.',
    price: 5.5,
    allergens: ['pescado'],
    isGlutenFree: true,
    available: true,
  },
  {
    id: 'tapa-croquetas-cecina',
    categoryId: 'tapas',
    name: 'Croquetas de Cecina y Queso Curado (6 uds.)',
    description: 'Bechamel melosa a fuego lento con cecina de León curada al roble y lascas de oveja.',
    price: 9.5,
    allergens: ['gluten', 'lacteos', 'huevo'],
    isRecommended: true,
    available: true,
  },
  {
    id: 'tapa-berenjena-miel',
    categoryId: 'tapas',
    name: 'Berenjena Crujiente en Miel de la Alcarria',
    description: 'Bastones dorados en tempura ligera de cerveza tostada, miel de romero y sésamo negro.',
    price: 8.5,
    allergens: ['gluten'],
    isVegan: false,
    available: true,
  },
  {
    id: 'tapa-hummus-garbanzo',
    categoryId: 'tapas',
    name: 'Crema de Garbanzo Tostado y Comino',
    description: 'Con aceite de pimentón de La Vera, granada fresca y pan pita horneado al momento.',
    price: 8.0,
    allergens: ['gluten'],
    isVegan: true,
    available: true,
  },

  // RACIONES
  {
    id: 'racion-torreznos',
    categoryId: 'raciones',
    name: 'Torreznos de Soria en Dos Cocciones',
    description: 'Corteza suflada y crujiente con patata revolcona al pimentón agridulce.',
    price: 12.5,
    allergens: [],
    isGlutenFree: true,
    isRecommended: true,
    available: true,
  },
  {
    id: 'racion-alcachofas',
    categoryId: 'raciones',
    name: 'Alcachofas Confitadas a la Brasa',
    description: 'Flores tiernas marcadas al carbón con crema de boletus y crujiente de jamón ibérico.',
    price: 14.0,
    allergens: ['lacteos'],
    isGlutenFree: true,
    available: true,
  },
  {
    id: 'racion-tabla-quesos',
    categoryId: 'raciones',
    name: 'Tabla de Quesos Artesanos Madrileños',
    description: 'Cuatro curaciones de campo, membrillo casero, nueces tostadas y regañás de aceite.',
    price: 16.5,
    allergens: ['lacteos', 'gluten', 'frutos_secos'],
    available: true,
  },
  {
    id: 'racion-tacos-carrillera',
    categoryId: 'raciones',
    name: 'Tacos de Carrillera al Vino Tinto (3 uds.)',
    description: 'Guisada 6 horas en Garnacha de Madrid, cebolla encurtida y cilantro fresco.',
    price: 13.5,
    allergens: ['gluten', 'sulfitos'],
    available: true,
  },

  // BURGERS
  {
    id: 'burger-corrala',
    categoryId: 'burgers',
    name: 'Burger La Corrala (180 g)',
    description: 'Vaca madurada de Guadarrama, cheddar curado, bacon ahumado, cebolla caramelizada al Pedro Ximénez y salsa secreta en brioche.',
    price: 14.5,
    allergens: ['gluten', 'lacteos', 'huevo', 'mostaza', 'sulfitos'],
    isRecommended: true,
    available: true,
  },
  {
    id: 'burger-pulled',
    categoryId: 'burgers',
    name: 'Brioche de Costilla Deshilachada',
    description: 'Cocción lenta en cerveza negra, col lombarda encurtida y mayo suave de chipotle.',
    price: 13.5,
    allergens: ['gluten', 'huevo', 'mostaza'],
    available: true,
  },
  {
    id: 'burger-setas-vegana',
    categoryId: 'burgers',
    name: 'Burger Portobello & Heura a la Parrilla',
    description: 'Seta portobello asada, medallón vegetal a la brasa, aguacate y alioli vegano de ajo negro.',
    price: 13.0,
    allergens: ['gluten', 'soja', 'mostaza'],
    isVegan: true,
    available: true,
  },

  // COCTELERIA
  {
    id: 'coctel-negroni-corral',
    categoryId: 'cocteleria',
    name: 'Negroni del Corral',
    description: 'Ginebra seca macerada con piel de naranja tostada, vermut rojo reserva, Campari y golpe de humo de romero.',
    price: 11.5,
    allergens: ['sulfitos'],
    isRecommended: true,
    pairingNote: 'Ideal con nuestra tabla de quesos curados.',
    available: true,
  },
  {
    id: 'coctel-mula-cervantes',
    categoryId: 'cocteleria',
    name: 'Mula de Cervantes',
    description: 'Vodka infusionado en jengibre fresco, lima exprimida, sirope de miel de la Alcarria y ginger beer artesanal.',
    price: 10.5,
    allergens: [],
    isGlutenFree: true,
    available: true,
  },
  {
    id: 'coctel-humo-henares',
    categoryId: 'cocteleria',
    name: 'Humo de Henares (Old Fashioned)',
    description: 'Bourbon envejecido en roble, azúcar demerara quemado, amargo de cacao y twist de naranja amarga.',
    price: 12.0,
    allergens: [],
    isRecommended: true,
    available: true,
  },
  {
    id: 'coctel-azahar-sin',
    categoryId: 'cocteleria',
    name: 'Patio de Azahar (0,0% Sin Alcohol)',
    description: 'Destilado botánico sin alcohol, cordial de flor de azahar, pomelo rosa y tónica de cardamomo.',
    price: 8.5,
    allergens: [],
    isAlcoholFree: true,
    isVegan: true,
    available: true,
  },

  // VINOS
  {
    id: 'vino-vermut-grifo',
    categoryId: 'vinos',
    name: 'Vermut Rojo de Grifo de la Casa',
    description: 'Servido bien frío con aceituna gordal, media luna de naranja y sifón al gusto.',
    price: 4.5,
    allergens: ['sulfitos'],
    available: true,
  },
  {
    id: 'vino-garnacha-madrid',
    categoryId: 'vinos',
    name: 'Copa Garnacha Vieja (D.O. Vinos de Madrid)',
    description: 'Tinto de parcela de San Martín de Valdeiglesias: fruta roja madura, mineral y paso sedoso.',
    price: 4.8,
    allergens: ['sulfitos'],
    isVegan: true,
    available: true,
  },
  {
    id: 'vino-albarino',
    categoryId: 'vinos',
    name: 'Copa Albariño sobre Lías (Rías Baixas)',
    description: 'Fresco, salino y aromático, con notas de manzana verde y hueso.',
    price: 4.6,
    allergens: ['sulfitos'],
    isVegan: true,
    available: true,
  },

  // POSTRES
  {
    id: 'postre-costrada',
    categoryId: 'postres',
    name: 'Costrada de Alcalá en Vaso',
    description: 'Nuestra versión cremosa del clásico complutense: hojaldre caramelizado, crema pastelera de vainilla y merengue tostado.',
    price: 6.5,
    allergens: ['gluten', 'lacteos', 'huevo'],
    isRecommended: true,
    available: true,
  },
  {
    id: 'postre-tarta-queso',
    categoryId: 'postres',
    name: 'Tarta de Queso al Horno',
    description: 'Corazón fundente de queso de oveja y cabra con base crujiente de galleta tostada.',
    price: 6.8,
    allergens: ['gluten', 'lacteos', 'huevo'],
    available: true,
  },
];

const EVENTS: EventItem[] = [
  {
    id: 'evt-monologo-navidad',
    slug: 'noche-de-monologos-navidad',
    title: 'Noche de Monólogos en la Corrala',
    subtitle: 'Stand-up comedy íntimo a la luz de las velas',
    type: 'monologo',
    dateISO: '2026-12-26',
    startTime: '21:30',
    doorsTime: '20:45',
    price: 12.0,
    status: 'few_left',
    spotsLeft: 6,
    artist: 'Marta Gálvez & Álvaro Rey',
    description:
      'Dos cómicos habituales del circuito madrileño comparten escenario en formato club: risas cercanas, copa en mano y sin cuarta pared bajo las vigas de la corrala.',
    featured: true,
  },
  {
    id: 'evt-magia-cerca',
    slug: 'magia-de-cerca-entre-copas',
    title: 'Magia de Cerca entre Copas',
    subtitle: 'Ilusionismo a un palmo de tu mesa',
    type: 'magia',
    dateISO: '2027-01-02',
    startTime: '21:00',
    doorsTime: '20:30',
    price: 14.0,
    status: 'available',
    spotsLeft: 18,
    artist: 'El Mago Saldaña',
    description:
      'Cartomagia, mentalismo y pequeños imposibles en un pase exclusivo para 30 personas. Incluye consumición de bienvenida (vermut, cerveza artesana o cóctel sin alcohol).',
    featured: true,
  },
  {
    id: 'evt-acustico-boleros',
    slug: 'sesion-acustica-boleros-indie',
    title: 'Sesión Acústica: Boleros & Indie',
    subtitle: 'Voz, guitarra española y contrabajo en directo',
    type: 'musica',
    dateISO: '2027-01-09',
    startTime: '22:00',
    doorsTime: '21:00',
    price: null,
    status: 'free_entry',
    artist: 'Dúo Madreselva',
    description:
      'Entrada libre hasta completar aforo. Versiones íntimas que cruzan el bolero clásico con el indie acústico español mientras cenas o tomas un cóctel.',
    featured: true,
  },
  {
    id: 'evt-bingo-musical',
    slug: 'bingo-musical-corrala',
    title: 'Bingo Musical de la Corrala',
    subtitle: 'Temazos de los 80, 90 y 2000 con premios de la barra',
    type: 'bingo_musical',
    dateISO: '2027-01-15',
    startTime: '21:30',
    doorsTime: '21:00',
    price: 8.0,
    status: 'available',
    spotsLeft: 22,
    artist: 'DJ & Maestro de Ceremonias: Lucas Vega',
    description:
      'Aquí no se cantan números, se cantan estribillos. Dos rondas de cartones, chupitos sorpresa en las líneas y ronda de cócteles para el bingo ganador.',
  },
  {
    id: 'evt-cata-vinos-madrid',
    slug: 'cata-vermuts-y-vinos-madrid',
    title: 'Cata Guiada: Vinos de Madrid & Vermut',
    subtitle: '4 referencias con maridaje de tapas de la casa',
    type: 'cata',
    dateISO: '2026-12-20',
    startTime: '19:30',
    doorsTime: '19:15',
    price: 22.0,
    status: 'sold_out',
    spotsLeft: 0,
    artist: 'Sumiller Elena Morales',
    description:
      'Recorrido por uvas autóctonas de la Comunidad de Madrid y vermut artesano, acompañado de cuatro bocados preparados por nuestra cocina.',
  },
];

export class MockContentProvider implements ContentProvider {
  async getVenueInfo(): Promise<VenueInfo> {
    return VENUE_INFO;
  }

  async getMenuCategories(): Promise<MenuCategory[]> {
    return [...MENU_CATEGORIES].sort((a, b) => a.order - b.order);
  }

  async getMenuItems(): Promise<MenuItem[]> {
    return MENU_ITEMS.filter((item) => item.available);
  }

  async getFeaturedMenuItems(): Promise<MenuItem[]> {
    return MENU_ITEMS.filter((item) => item.available && item.isRecommended);
  }

  async getEvents(): Promise<EventItem[]> {
    return [...EVENTS].sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  }

  async getFeaturedEvents(): Promise<EventItem[]> {
    return EVENTS.filter((evt) => evt.featured).sort((a, b) =>
      a.dateISO.localeCompare(b.dateISO)
    );
  }
}
