
import React, { useState, useEffect, useRef } from 'react';
import { db } from '../db';
import { useAuth } from '../App';
import Navbar from '../components/Navbar';
import { Product, Shop } from '../types';
import { formatPrice } from '../utils';

interface DashboardProps {
  onBack: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onBack }) => {
  const { user } = useAuth();
  const shopFileInputRef = useRef<HTMLInputElement>(null);
  const productFileInputRef = useRef<HTMLInputElement>(null);

  const [shop, setShop] = useState<Shop | undefined>(() => 
    db.getShops().find(s => s.ownerId === user?.id)
  );
  const [products, setProducts] = useState<Product[]>([]);
  
  const [isEditingProduct, setIsEditingProduct] = useState<boolean>(false);
  const [isEditingShop, setIsEditingShop] = useState<boolean>(false);
  
  const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({
    name: '',
    price: 0,
    inStock: true,
    imageUrl: ''
  });

  const [shopFormData, setShopFormData] = useState({
    name: '',
    imageUrl: ''
  });

  useEffect(() => {
    if (shop) {
      setProducts(db.getProducts().filter(p => p.shopId === shop.id));
      setShopFormData({ name: shop.name, imageUrl: shop.imageUrl || '' });
    }
  }, [shop]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'shop' | 'product') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (target === 'shop') {
          setShopFormData(prev => ({ ...prev, imageUrl: base64String }));
        } else {
          setCurrentProduct(prev => ({ ...prev, imageUrl: base64String }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProduct = () => {
    if (!shop || !currentProduct.name) return;

    if (currentProduct.id) {
      db.updateProduct(currentProduct as Product);
    } else {
      const newProduct: Product = {
        ...currentProduct as Product,
        id: 'p_' + Math.random().toString(36).substr(2, 9),
        shopId: shop.id
      } as Product;
      db.addProduct(newProduct);
    }

    setProducts(db.getProducts().filter(p => p.shopId === shop.id));
    setIsEditingProduct(false);
    setCurrentProduct({ name: '', price: 0, inStock: true, imageUrl: '' });
  };

  const handleSaveShop = () => {
    if (!shop) return;
    const updatedShop = { ...shop, name: shopFormData.name, imageUrl: shopFormData.imageUrl };
    db.updateShop(updatedShop);
    setShop(updatedShop);
    setIsEditingShop(false);
  };

  const startEditProduct = (p: Product) => {
    setCurrentProduct(p);
    setIsEditingProduct(true);
  };

  if (!shop) return <div className="p-10 text-center text-gray-900 font-bold">Loading your shop...</div>;

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      <Navbar 
        title="Manager Dashboard" 
        subtitle={shop.name}
        leftIcon={<i className="fas fa-arrow-left"></i>}
        onLeftClick={onBack}
      />

      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
        {/* Hidden File Inputs */}
        <input 
          type="file" 
          ref={shopFileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={(e) => handleImageUpload(e, 'shop')} 
        />
        <input 
          type="file" 
          ref={productFileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={(e) => handleImageUpload(e, 'product')} 
        />

        {/* Shop Profile Section */}
        <section className="bg-teal-50 p-4 rounded-2xl border border-teal-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-teal-800 flex items-center gap-2">
              <i className="fas fa-store-alt text-teal-600"></i> Shop Profile
            </h2>
            <button 
              onClick={() => setIsEditingShop(!isEditingShop)}
              className="text-teal-600 text-xs font-black uppercase tracking-wider"
            >
              {isEditingShop ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {isEditingShop ? (
            <div className="space-y-4">
              <div className="flex flex-col items-center gap-3">
                <div 
                  className="w-24 h-24 rounded-2xl overflow-hidden bg-white border-2 border-dashed border-teal-300 flex items-center justify-center cursor-pointer relative group"
                  onClick={() => shopFileInputRef.current?.click()}
                >
                  {shopFormData.imageUrl ? (
                    <img src={shopFormData.imageUrl} className="w-full h-full object-cover" alt="Shop Preview" />
                  ) : (
                    <div className="text-teal-400 flex flex-col items-center">
                      <i className="fas fa-camera text-2xl mb-1"></i>
                      <span className="text-[10px] font-bold">UPLOAD</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <i className="fas fa-pencil-alt text-white"></i>
                  </div>
                </div>
                <p className="text-[10px] text-teal-600 font-bold">Tap to change shop photo</p>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-teal-600 uppercase mb-1">Shop Name</label>
                <input 
                  type="text" 
                  className="w-full p-3 bg-white border border-teal-200 rounded-xl outline-none text-gray-900 focus:ring-2 ring-teal-500 font-medium"
                  value={shopFormData.name}
                  onChange={e => setShopFormData({...shopFormData, name: e.target.value})}
                />
              </div>
              <button 
                onClick={handleSaveShop}
                className="w-full whatsapp-teal text-white py-3 rounded-xl font-black shadow-lg uppercase tracking-widest text-sm"
              >
                Save Profile
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white border border-teal-200 flex-shrink-0 shadow-inner">
                {shop.imageUrl ? (
                  <img src={shop.imageUrl} className="w-full h-full object-cover" alt="" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-teal-300 text-3xl">
                    <i className="fas fa-store"></i>
                  </div>
                )}
              </div>
              <div>
                <p className="font-black text-gray-900 text-xl tracking-tight">{shop.name}</p>
                <p className="text-sm font-bold text-teal-600 uppercase tracking-tighter">{shop.category}</p>
              </div>
            </div>
          )}
        </section>

        {/* Product Management Section */}
        <div className="flex justify-between items-center px-1">
          <h2 className="font-black text-2xl text-gray-900 tracking-tight">Your Items</h2>
          {!isEditingProduct && (
            <button 
              onClick={() => setIsEditingProduct(true)}
              className="whatsapp-teal text-white text-xs px-5 py-2.5 rounded-full font-black uppercase tracking-widest shadow-lg flex items-center gap-2"
            >
              <i className="fas fa-plus"></i> Add New
            </button>
          )}
        </div>

        {isEditingProduct ? (
          <div className="space-y-5 bg-gray-50 p-5 rounded-3xl border border-gray-200 shadow-xl">
            <h2 className="font-black text-gray-900 text-lg uppercase tracking-tight">
              {currentProduct.id ? 'Edit Item Details' : 'New Item Details'}
            </h2>
            
            <div className="flex flex-col items-center gap-2">
              <label className="block text-[10px] font-black text-gray-400 uppercase self-start mb-1">Item Image</label>
              <div 
                className="w-full aspect-video rounded-2xl overflow-hidden bg-white border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer relative group"
                onClick={() => productFileInputRef.current?.click()}
              >
                {currentProduct.imageUrl ? (
                  <img src={currentProduct.imageUrl} className="w-full h-full object-cover" alt="Product Preview" />
                ) : (
                  <div className="text-gray-400 flex flex-col items-center">
                    <i className="fas fa-cloud-upload-alt text-3xl mb-2"></i>
                    <span className="text-xs font-black uppercase tracking-widest">Upload Photo</span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-gray-500 uppercase mb-1">Item Name</label>
              <input 
                type="text" 
                placeholder="e.g. Chicken Biryani"
                className="w-full p-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 ring-teal-500 outline-none text-gray-900 font-bold shadow-sm"
                value={currentProduct.name}
                onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})}
              />
            </div>
            
            <div>
              <label className="block text-xs font-black text-gray-500 uppercase mb-1">Price (PKR)</label>
              <div className="relative">
                <span className="absolute left-4 top-4 text-gray-400 font-black">RS</span>
                <input 
                  type="number" 
                  placeholder="0"
                  className="w-full p-4 pl-12 bg-white border border-gray-200 rounded-2xl focus:ring-2 ring-teal-500 outline-none text-gray-900 font-bold shadow-sm"
                  value={currentProduct.price || ''}
                  onChange={e => setCurrentProduct({...currentProduct, price: parseFloat(e.target.value) || 0})}
                />
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <input 
                type="checkbox" 
                id="inStock"
                className="w-7 h-7 accent-teal-600 rounded-lg cursor-pointer"
                checked={currentProduct.inStock}
                onChange={e => setCurrentProduct({...currentProduct, inStock: e.target.checked})}
              />
              <label htmlFor="inStock" className="text-sm font-black text-gray-700 uppercase tracking-tight cursor-pointer">In Stock & Ready</label>
            </div>

            <div className="flex gap-3 pt-4">
              <button 
                onClick={handleSaveProduct}
                className="flex-[2] whatsapp-teal text-white py-4 rounded-2xl font-black shadow-xl uppercase tracking-widest active:scale-95 transition-transform"
              >
                Save Item
              </button>
              <button 
                onClick={() => setIsEditingProduct(false)}
                className="flex-1 bg-white border-2 border-gray-200 text-gray-600 py-4 rounded-2xl font-black uppercase tracking-tighter active:scale-95 transition-transform"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {products.map(p => (
              <div key={p.id} className="flex items-center p-4 border border-gray-100 bg-white rounded-3xl gap-4 hover:bg-gray-50 transition-all shadow-sm group">
                <div className="w-16 h-16 bg-gray-50 rounded-2xl overflow-hidden flex-shrink-0 shadow-inner border border-gray-100">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-200">
                      <i className="fas fa-image text-xl"></i>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-black text-gray-900 truncate leading-none mb-1">{p.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-teal-700">{formatPrice(p.price)}</span>
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${p.inStock ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'}`}>
                      {p.inStock ? 'STOCK' : 'OUT'}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => startEditProduct(p)}
                  className="w-12 h-12 flex items-center justify-center text-teal-600 bg-teal-50 rounded-2xl hover:bg-teal-600 hover:text-white transition-colors"
                >
                  <i className="fas fa-pencil-alt text-sm"></i>
                </button>
              </div>
            ))}
            {products.length === 0 && (
              <div className="text-center py-24 text-gray-300 bg-gray-50 rounded-[40px] border-4 border-dashed border-gray-100">
                 <i className="fas fa-store-slash text-5xl mb-4 opacity-10"></i>
                 <p className="font-black uppercase tracking-widest text-sm">Your inventory is empty</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
