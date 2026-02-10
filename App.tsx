
import React, { useState, useEffect, createContext, useContext } from 'react';
import { User, Role, Location } from './types';
import { db } from './db';
import Home from './pages/Home';
import ShopDetail from './pages/ShopDetail';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';

interface AuthContextType {
  user: User | null;
  login: (name: string, role: Role) => void;
  logout: () => void;
  location: Location | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('localshop_current_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [location, setLocation] = useState<Location | null>(null);
  const [currentPage, setCurrentPage] = useState<'home' | 'shop' | 'dashboard' | 'login'>('login');
  const [activeShopId, setActiveShopId] = useState<string | null>(null);
  const [activeProductId, setActiveProductId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setCurrentPage('home');
    } else {
      setCurrentPage('login');
    }
  }, [user]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setLocation({ lat: 40.7128, lng: -74.0060 }) // Default NYC
      );
    }
  }, []);

  const login = (name: string, role: Role) => {
    const newUser: User = { id: Math.random().toString(36).substr(2, 9), name, role, location: location || undefined };
    setUser(newUser);
    localStorage.setItem('localshop_current_user', JSON.stringify(newUser));
    
    if (role === 'SHOPKEEPER') {
      const shops = db.getShops();
      if (!shops.find(s => s.ownerId === newUser.id)) {
        const newShop = {
          id: 's_' + newUser.id,
          name: `${name}'s Shop`,
          ownerId: newUser.id,
          location: location || { lat: 40.7128, lng: -74.0060 },
          category: 'General Store'
        };
        db.saveShops([...shops, newShop]);
      }
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('localshop_current_user');
    setCurrentPage('login');
  };

  const navigateToShop = (id: string, productId?: string) => {
    setActiveShopId(id);
    setActiveProductId(productId || null);
    db.trackVisit(id);
    setCurrentPage('shop');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, location }}>
      <div className="max-w-md mx-auto min-h-screen bg-white shadow-xl relative overflow-hidden flex flex-col">
        {currentPage === 'login' && <Login />}
        {currentPage === 'home' && (
          <Home 
            onNavigateShop={navigateToShop} 
            onGoDashboard={() => setCurrentPage('dashboard')} 
          />
        )}
        {currentPage === 'shop' && activeShopId && (
          <ShopDetail 
            shopId={activeShopId} 
            initialProductId={activeProductId}
            onBack={() => setCurrentPage('home')} 
          />
        )}
        {currentPage === 'dashboard' && (
          <Dashboard 
            onBack={() => setCurrentPage('home')} 
          />
        )}
      </div>
    </AuthContext.Provider>
  );
};

export default App;
