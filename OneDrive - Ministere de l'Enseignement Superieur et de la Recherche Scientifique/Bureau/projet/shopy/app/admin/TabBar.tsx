import React from 'react';
import { Users, Package, ShoppingCart } from 'lucide-react';

const TabBar = ({ activeTab, setActiveTab, users, products, orders }: any) => (
  <div className="mb-8 flex items-center justify-between">
    <div className="flex rounded-2xl border border-gray-100 bg-white p-2 shadow-sm">
      <button
        onClick={() => setActiveTab('users')}
        className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
          activeTab === 'users'
            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
        }`}
      >
        <Users className="h-4 w-4" />
        <span>Users</span>
        <span className="rounded-full bg-white/20 px-2 py-1 text-xs">{users.length}</span>
      </button>
      <button
        onClick={() => setActiveTab('products')}
        className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
          activeTab === 'products'
            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
        }`}
      >
        <Package className="h-4 w-4" />
        <span>Products</span>
        <span className="rounded-full bg-white/20 px-2 py-1 text-xs">{products.length}</span>
      </button>
      <button
        onClick={() => setActiveTab('orders')}
        className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
          activeTab === 'orders'
            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
        }`}
      >
        <ShoppingCart className="h-4 w-4" />
        <span>Orders</span>
        <span className="rounded-full bg-white/20 px-2 py-1 text-xs">{orders.length}</span>
      </button>
    </div>
  </div>
);

export default TabBar; 