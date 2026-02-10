
import React, { useState } from 'react';
import { useAuth } from '../App';
import { Role } from '../types';

const Login: React.FC = () => {
  const { login } = useAuth();
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('CONSUMER');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      login(name, role);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white p-8">
      <div className="flex-1 flex flex-col justify-center">
        <div className="text-center mb-10">
          <div className="w-20 h-20 whatsapp-teal rounded-3xl mx-auto flex items-center justify-center text-white text-4xl mb-4 shadow-lg">
            <i className="fas fa-store"></i>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-800 mb-2">LocalShop</h1>
          <p className="text-gray-500">Connect with your community</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Your Name</label>
            <input 
              required
              type="text" 
              placeholder="Enter your name"
              className="w-full px-4 py-3 bg-gray-100 border-0 rounded-xl focus:ring-2 ring-teal-500 outline-none transition-all text-gray-900"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">I am a...</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('CONSUMER')}
                className={`py-3 px-4 rounded-xl border-2 font-bold transition-all ${
                  role === 'CONSUMER' 
                    ? 'border-teal-500 bg-teal-50 text-teal-700' 
                    : 'border-gray-100 bg-gray-50 text-gray-400'
                }`}
              >
                Consumer
              </button>
              <button
                type="button"
                onClick={() => setRole('SHOPKEEPER')}
                className={`py-3 px-4 rounded-xl border-2 font-bold transition-all ${
                  role === 'SHOPKEEPER' 
                    ? 'border-teal-500 bg-teal-50 text-teal-700' 
                    : 'border-gray-100 bg-gray-50 text-gray-400'
                }`}
              >
                Shopkeeper
              </button>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-4 whatsapp-teal text-white rounded-xl font-bold text-lg shadow-xl active:scale-[0.98] transition-all"
          >
            Get Started
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-gray-400 mt-10">
        Demo MVP for Local Shop Discovery
      </p>
    </div>
  );
};

export default Login;
