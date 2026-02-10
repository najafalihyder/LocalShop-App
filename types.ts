
export type Role = 'CONSUMER' | 'SHOPKEEPER';

export interface Location {
  lat: number;
  lng: number;
}

export interface User {
  id: string;
  name: string;
  role: Role;
  location?: Location;
}

export interface Shop {
  id: string;
  name: string;
  ownerId: string;
  location: Location;
  category: string;
  imageUrl?: string;
  recentVisitedAt?: number;
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  price: number;
  inStock: boolean;
  imageUrl?: string;
}
