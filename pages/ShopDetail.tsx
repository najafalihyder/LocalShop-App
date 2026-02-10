
import React, { useState, useEffect, useRef } from 'react';
import { db } from '../db';
import Navbar from '../components/Navbar';
import { Shop, Product, User } from '../types';
import { formatPrice } from '../utils';

interface ShopDetailProps {
  shopId: string;
  initialProductId?: string | null;
  onBack: () => void;
}

const ShopDetail: React.FC<ShopDetailProps> = ({ shopId, initialProductId, onBack }) => {
  const [shop] = useState<Shop | undefined>(() => db.getShops().find(s => s.id === shopId));
  const [owner] = useState<User | undefined>(() => {
    if (!shop) return undefined;
    return db.getUsers().find(u => u.id === shop.ownerId);
  });
  const [products] = useState<Product[]>(() => db.getProducts().filter(p => p.shopId === shopId));
  const productRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (initialProductId && productRefs.current[initialProductId]) {
      setTimeout(() => {
        productRefs.current[initialProductId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
    }
  }, [initialProductId]);

  if (!shop) return null;

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      <Navbar 
        title={shop.name} 
        subtitle={shop.category}
        leftIcon={<i className="fas fa-arrow-left"></i>}
        onLeftClick={onBack}
      />

      <div className="flex-1 overflow-y-auto">
        {/* Shop Profile Header */}
        <div className="bg-white px-6 pt-8 pb-6 border-b border-gray-100 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white ring-4 ring-teal-50 mb-4 bg-gray-50 flex-shrink-0">
            {shop.imageUrl ? (
              <img src={shop.imageUrl} className="w-full h-full object-cover" alt={shop.name} />
            ) : (
              <div className="w-full h-full whatsapp-teal flex items-center justify-center text-white text-3xl font-black">
                {shop.name.charAt(0)}
              </div>
            )}
          </div>
          
          <h2 className="text-3xl font-black text-gray-900 tracking-tight leading-none mb-2">{shop.name}</h2>
          
          <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
            <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-teal-50 text-teal-700 rounded-full border border-teal-100">
              {shop.category}
            </span>
          </div>

          <div className="flex items-center gap-2 text-gray-400">
            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px]">
              <i className="fas fa-user-tie"></i>
            </div>
            <p className="text-xs font-bold uppercase tracking-tight">
              Owned by <span className="text-gray-700">{owner?.name || 'Local Member'}</span>
            </p>
          </div>

          <div className="w-full max-w-[150px] h-1 bg-gray-50 rounded-full mt-6"></div>
        </div>

        {/* Product Feed */}
        <div className="p-4 space-y-10 pb-32">
          {products.length > 0 ? (
            products.map(product => {
              const isHighlighted = product.id === initialProductId;
              return (
                <div 
                  key={product.id} 
                  ref={el => productRefs.current[product.id] = el}
                  className={`bg-white rounded-[2.5rem] shadow-sm overflow-hidden border-2 transition-all duration-700 ${
                    isHighlighted ? 'border-teal-500 scale-[1.02] shadow-2xl ring-8 ring-teal-50' : 'border-gray-50'
                  }`}
                >
                  <div className="aspect-[4/3] bg-gray-100 relative">
                     {product.imageUrl ? (
                       <img 
                          src={product.imageUrl} 
                          alt={product.name}
                          className="w-full h-full object-cover"
                       />
                     ) : (
                       <div className="w-full h-full flex items-center justify-center text-gray-300">
                         <i className="fas fa-image text-4xl"></i>
                       </div>
                     )}
                     {!product.inStock && (
                       <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
                         <span className="bg-white text-black px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg">
                           OUT OF STOCK
                         </span>
                       </div>
                     )}
                     {isHighlighted && (
                       <div className="absolute top-6 left-6 bg-teal-500 text-white text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-xl animate-pulse">
                         Search Result
                       </div>
                     )}
                  </div>
                  <div className="p-7">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-black text-2xl text-gray-900 tracking-tight leading-tight flex-1 mr-4">{product.name}</h3>
                      <div className="text-right flex-shrink-0">
                        <span className="text-teal-700 font-black text-2xl block">{formatPrice(product.price)}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 mt-4 mb-6">
                      <div className={`w-3 h-3 rounded-full ${product.inStock ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-red-500'}`}></div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        {product.inStock ? 'In Stock & Ready' : 'Currently Unavailable'}
                      </p>
                    </div>
                    
                    {product.inStock && (
                      <button className="w-full whatsapp-teal text-white py-4 rounded-2xl font-black uppercase tracking-[0.15em] text-xs shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3">
                        <i className="fab fa-whatsapp text-lg"></i>
                        Message to Order
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-gray-300">
              <i className="fas fa-store-slash text-6xl mb-6 opacity-10"></i>
              <p className="font-black uppercase tracking-widest text-sm">No products listed yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopDetail;
