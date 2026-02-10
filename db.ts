
import { User, Shop, Product, Location } from './types';

const USERS_KEY = 'localshop_users';
const SHOPS_KEY = 'localshop_shops';
const PRODUCTS_KEY = 'localshop_products';

// Initial Mock Data
const DEFAULT_SHOPS: Shop[] = [
  { id: 's1', name: 'Joe\'s Coffee', ownerId: 'u2', location: { lat: 40.7128, lng: -74.0060 }, category: 'Cafe', imageUrl: 'https://images.unsplash.com/photo-1501339819358-ee837bb64f4d?w=200&h=200&fit=crop' },
  { id: 's2', name: 'Green Grocery', ownerId: 'u3', location: { lat: 40.7138, lng: -74.0070 }, category: 'Grocery', imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop' },
  { id: 's3', name: 'Tech Stop', ownerId: 'u4', location: { lat: 40.7158, lng: -74.0090 }, category: 'Electronics', imageUrl: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=200&h=200&fit=crop' },
];

const DEFAULT_PRODUCTS: Product[] = [
  { id: 'p1', shopId: 's1', name: 'Latte', price: 450, inStock: true, imageUrl: 'https://images.unsplash.com/photo-1541167760496-162955ed8a9f?w=600&h=400&fit=crop' },
  { id: 'p2', shopId: 's1', name: 'Croissant', price: 300, inStock: true, imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&h=400&fit=crop' },
  { id: 'p3', shopId: 's2', name: 'Organic Apples', price: 1200, inStock: true, imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&h=400&fit=crop' },
  { id: 'p4', shopId: 's2', name: 'Milk 1L', price: 280, inStock: false, imageUrl: 'https://images.unsplash.com/photo-1563636619-e9107da5a1bb?w=600&h=400&fit=crop' },
  { id: 'p5', shopId: 's3', name: 'USB-C Cable', price: 1500, inStock: true, imageUrl: 'https://images.unsplash.com/photo-1589492477829-5e65395b66cc?w=600&h=400&fit=crop' },
];

export const getStorageData = <T,>(key: string, defaultValue: T): T => {
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  return JSON.parse(stored);
};

export const saveStorageData = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const db = {
  getUsers: () => getStorageData<User[]>(USERS_KEY, []),
  getShops: () => getStorageData<Shop[]>(SHOPS_KEY, DEFAULT_SHOPS),
  getProducts: () => getStorageData<Product[]>(PRODUCTS_KEY, DEFAULT_PRODUCTS),
  
  saveProducts: (products: Product[]) => saveStorageData(PRODUCTS_KEY, products),
  saveShops: (shops: Shop[]) => saveStorageData(SHOPS_KEY, shops),
  saveUsers: (users: User[]) => saveStorageData(USERS_KEY, users),

  addProduct: (product: Product) => {
    const products = db.getProducts();
    products.push(product);
    db.saveProducts(products);
  },

  updateProduct: (updatedProduct: Product) => {
    const products = db.getProducts();
    const index = products.findIndex(p => p.id === updatedProduct.id);
    if (index > -1) {
      products[index] = updatedProduct;
      db.saveProducts(products);
    }
  },

  updateShop: (updatedShop: Shop) => {
    const shops = db.getShops();
    const index = shops.findIndex(s => s.id === updatedShop.id);
    if (index > -1) {
      shops[index] = updatedShop;
      db.saveShops(shops);
    }
  },

  trackVisit: (shopId: string) => {
    const shops = db.getShops();
    const shop = shops.find(s => s.id === shopId);
    if (shop) {
      shop.recentVisitedAt = Date.now();
      db.saveShops(shops);
    }
  }
};
