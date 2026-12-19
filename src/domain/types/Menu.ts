export type Allergen =
  | 'gluten'
  | 'lacteos'
  | 'huevo'
  | 'frutos_secos'
  | 'pescado'
  | 'crustaceos'
  | 'soja'
  | 'sulfitos'
  | 'mostaza';

export type MenuCategoryId =
  | 'tapas'
  | 'raciones'
  | 'burgers'
  | 'cocteleria'
  | 'vinos'
  | 'postres';

export interface MenuCategory {
  id: MenuCategoryId;
  name: string;
  description: string;
  order: number;
}

export interface MenuItem {
  id: string;
  categoryId: MenuCategoryId;
  name: string;
  description: string;
  price: number;
  allergens: Allergen[];
  isVegan?: boolean;
  isGlutenFree?: boolean;
  isRecommended?: boolean;
  isAlcoholFree?: boolean;
  pairingNote?: string;
  available: boolean;
}
