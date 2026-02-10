
import React, { useState, useMemo } from 'react';
import { db } from '../db';
import { useAuth } from '../App';
import { calculateDistance, formatPrice } from '../utils';
import Navbar from '../components/Navbar';
import { Shop, Product } from '../types';

interface HomeProps {
  onNavigateShop: (id: string, productId?: string) => void;
  onGoDashboard: () => void;
}

const Home: React.FC<HomeProps> = ({ onNavigateShop, onGoDashboard }) => {
  const { user, location, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [shops] = useState<Shop[]>(() => db.getShops());
  const [allProducts] = useState<Product[]>(() => db.getProducts());

  // Unified results: can be a product or a shop
  const searchResults = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) {
      // Default view: Show shops sorted as before
      let list = [...shops];
      if (user?.role === 'SHOPKEEPER') {
        const myIndex = list.findIndex(s => s.ownerId === user.id);
        if (myIndex > -1) {
          const mine = list.splice(myIndex, 1)[0];
          list.unshift(mine);
        }
      } else {
        list.sort((a, b) => {
          if (a.recentVisitedAt && !b.recentVisitedAt) return -1;
          if (!a.recentVisitedAt && b.recentVisitedAt) return 1;
          if (location) {
            return calculateDistance(location, a.location) - calculateDistance(location, b.location);
          }
          return 0;
        });
      }
      return list.map(s => ({ type: 'shop' as const, data: s }));
    }

    // Search view: Show matching products first, then matching shops
    const matchingProducts = allProducts.filter(p => p.name.toLowerCase().includes(q));
    const matchingShops = shops.filter(s => 
      s.name.toLowerCase().includes(q) || 
      s.category.toLowerCase().includes(q)
    );

    const productResults = matchingProducts.map(p => ({ type: 'product' as const, data: p }));
    const shopResults = matchingShops.map(s => ({ type: 'shop' as const, data: s }));

    // Remove shops from shopResults if they are already represented in productResults? 
    // No, keep them but maybe filter duplicates. Let's just merge.
    return [...productResults, ...shopResults];
  }, [shops, allProducts, searchQuery, user, location]);

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white">
      <Navbar 
        title="LocalShop" 
        subtitle={user?.role === 'SHOPKEEPER' ? 'Shopkeeper Portal' : 'Find Local Deals'}
        rightIcon={<i className="fas fa-sign-out-alt"></i>}
        onRightClick={logout}
      />
      
      <div className="p-3 bg-gray-100 border-b">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Search items like 'Biryani' or 'Coffee'..." 
            className="w-full pl-10 pr-4 py-2.5 bg-white rounded-xl focus:outline-none text-sm shadow-sm text-gray-900 font-medium"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <i className="fas fa-search absolute left-3.5 top-3 text-gray-400"></i>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {searchResults.map((result, idx) => {
          if (result.type === 'product') {
            const p = result.data;
            const shop = shops.find(s => s.id === p.shopId);
            return (
              <div 
                key={`p-${p.id}-${idx}`}
                onClick={() => onNavigateShop(p.shopId, p.id)}
                className="flex items-center p-4 hover:bg-teal-50 cursor-pointer border-b border-gray-50 transition-colors"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 border border-gray-100 flex-shrink-0">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} className="w-full h-full object-cover" alt="" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <i className="fas fa-tag"></i>
                    </div>
                  )}
                </div>
                <div className="ml-4 flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <h3 className="font-black text-gray-900 truncate tracking-tight">{p.name}</h3>
                    <span className="text-sm font-black text-teal-700 ml-2">{formatPrice(p.price)}</span>
                  </div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter mt-1">
                    <i className="fas fa-store-alt mr-1"></i> {shop?.name || 'Local Shop'}
                  </p>
                  <div className="mt-2 flex">
                     <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-teal-100 text-teal-700 uppercase">Product Match</span>
                  </div>
                </div>
              </div>
            );
          } else {
            const s = result.data;
            const isMyShop = user?.role === 'SHOPKEEPER' && s.ownerId === user.id;
            const distance = location ? calculateDistance(location, s.location).toFixed(1) : '?';
            return (
              <div 
                key={`s-${s.id}-${idx}`}
                onClick={() => isMyShop ? onGoDashboard() : onNavigateShop(s.id)}
                className="flex items-center p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 transition-colors"
              >
                <div className="w-14 h-14 rounded-2xl overflow-hidden border border-gray-200 flex-shrink-0 bg-gray-50">
                  {s.imageUrl ? (
                    <img src={s.imageUrl} className="w-full h-full object-cover" alt="" />
                  ) : (
                    <div className="w-full h-full whatsapp-green flex items-center justify-center text-white text-xl font-bold">
                      {s.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="ml-4 flex-1 min-w-0">
                  <div className="flex justify-between items-baseline gap-2">
                    <h3 className="font-black text-gray-900 truncate tracking-tight">
                      {s.name} 
                      {isMyShop && <span className="text-[9px] bg-teal-600 text-white px-2 py-0.5 rounded-full ml-2">YOU</span>}
                    </h3>
                    <span className="text-[10px] text-gray-400 font-black uppercase whitespace-nowrap">{distance} km</span>
                  </div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter truncate mt-0.5">{s.category}</p>
                  {searchQuery && (
                    <div className="mt-2 flex">
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 uppercase">Shop Match</span>
                    </div>
                  )}
                </div>
              </div>
            );
          }
        })}
        
        {searchResults.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <i className="fas fa-search-minus text-5xl mb-4 opacity-10"></i>
            <p className="font-black uppercase tracking-widest text-sm">No items or shops found</p>
          </div>
        )}
      </div>

      {user?.role === 'SHOPKEEPER' && (
        <button 
          onClick={onGoDashboard}
          className="absolute bottom-6 right-6 w-16 h-16 bg-teal-600 rounded-2xl shadow-2xl flex items-center justify-center text-white text-2xl active:scale-90 transition-transform"
        >
          <i className="fas fa-store-alt"></i>
        </button>
      )}
    </div>
  );
};

export default Home;
