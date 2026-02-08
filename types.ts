
export interface Burger {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[]; // Изменено на массив строк
  category: 'Burgers' | 'Hot Dogs' | 'Drinks' | 'Sides';
  calories: number;
  isHot?: boolean;
  isNew?: boolean;
}

export interface CartItem extends Burger {
  quantity: number;
}

export interface UserPreferences {
  dietaryRestrictions: string[];
  favoriteFlavors: string[];
}
