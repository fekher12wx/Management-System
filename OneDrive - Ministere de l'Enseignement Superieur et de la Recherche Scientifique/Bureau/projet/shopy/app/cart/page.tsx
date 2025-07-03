'use client';

import { useCart } from '../../lib/cartContext';
import { CartItem } from '../../lib/types';
import Link from 'next/link';

const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, total } = useCart();

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, newQuantity);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <div className="container mx-auto p-4 text-center pt-20">
          <div className="max-w-md mx-auto">
            <div className="text-8xl mb-8 animate-bounce">🛒</div>
            <h1 className="text-4xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Shopping Cart
            </h1>
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-white/20">
              <p className="text-gray-600 mb-6 text-lg">Your cart is empty.</p>
              <Link 
                href="/" 
                className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                ✨ Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <div className="container mx-auto p-4 pt-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              🛍️ Shopping Cart
            </h1>
            <button
              onClick={clearCart}
              className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-red-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-2"
            >
              🗑️ Clear Cart
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item: CartItem) => (
                <div 
                  key={item.product.id} 
                  className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/30 hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-6">
                      <div className="relative">
                        <img 
                          src={`/images/${item.product.image}`}
                          alt={item.product.name}
                          className="w-20 h-20 object-cover rounded-xl shadow-md"
                          onError={(e) => {
                            // Fallback if image fails to load
                          }}
                        />
                        <div className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                          {item.quantity}
                        </div>
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">{item.product.name}</h2>
                        <p className="text-gray-600 font-medium">
                          💰 ${item.product.price.toFixed(2)} each
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-6">
                      <div className="flex items-center bg-white/80 rounded-xl shadow-md border border-gray-200 overflow-hidden">
                        <button
                          onClick={() => handleQuantityChange(item.product.id, item.quantity - 1)}
                          className="bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 px-4 py-2 font-bold text-gray-700 transition-all duration-200 hover:scale-110"
                        >
                          −
                        </button>
                        <span className="px-6 py-2 font-bold text-gray-800 bg-white min-w-[60px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(item.product.id, item.quantity + 1)}
                          className="bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 px-4 py-2 font-bold text-gray-700 transition-all duration-200 hover:scale-110"
                        >
                          +
                        </button>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                          ${(item.product.price * item.quantity).toFixed(2)}
                        </p>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-red-500 hover:text-red-700 font-medium transition-colors duration-200 hover:underline"
                        >
                          🗑️ Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/30 sticky top-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">📋 Order Summary</h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-semibold text-gray-800">${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Shipping:</span>
                    <span className="font-semibold text-green-600">🚚 FREE</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Tax:</span>
                    <span className="font-semibold text-gray-800">$0.00</span>
                  </div>
                  <hr className="border-gray-300" />
                  <div className="flex justify-between items-center text-xl">
                    <span className="font-bold text-gray-800">Total:</span>
                    <span className="font-bold text-2xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <button className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-4 rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-lg">
                    🛒 Proceed to Checkout
                  </button>
                  <Link 
                    href="/" 
                    className="block w-full text-center bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-4 rounded-xl font-bold hover:from-gray-600 hover:to-gray-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                  >
                    🔙 Continue Shopping
                  </Link>
                </div>

                <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                  <div className="text-sm text-gray-700">
                    <p className="font-semibold mb-2">🎉 Special Offers:</p>
                    <ul className="space-y-1">
                      <li>• Free shipping on all orders</li>
                      <li>• 30-day return policy</li>
                      <li>• Secure checkout guaranteed</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;