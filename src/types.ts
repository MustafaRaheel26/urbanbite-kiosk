export type FoodCategory = 'burgers' | 'chicken' | 'wraps' | 'sides' | 'drinks' | 'desserts';

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: FoodCategory;
  badge?: 'BESTSELLER' | 'NEW' | null;
}

export interface SizeOption {
  name: 'Regular' | 'Large' | 'XL';
  price: number;
}

export interface ExtraOption {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  cartItemId: string; // Unique ID representing this specific customized product configuration
  foodItem: FoodItem;
  size: SizeOption;
  extras: ExtraOption[];
  specialInstructions: string;
  quantity: number;
  singleUnitPrice: number; // Price of item + size + extras
}

export type OrderType = 'dine-in' | 'takeaway';
export type Language = 'en' | 'ar' | 'fr';
export type PaymentMethod = 'card' | 'atm' | 'wallet' | 'cash';
export type ActiveScreen = 'attract' | 'menu' | 'cart' | 'payment' | 'confirmation';
