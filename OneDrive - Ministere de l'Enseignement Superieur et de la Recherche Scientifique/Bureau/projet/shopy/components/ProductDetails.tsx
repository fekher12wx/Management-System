'use client';

import { useState } from 'react';
import { Product, CartItem } from '../lib/types';
import { useCart } from '../lib/cartContext';
import { useCurrency } from '../lib/currencyContext';

interface ProductDetailsProps {
  product: Product;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { convertPrice, getCurrencySymbol } = useCurrency();
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    const cartItem: CartItem = { product, quantity };
    addToCart(cartItem);
    alert(`${product.name} added to cart!`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-4xl flex flex-col md:flex-row gap-12">
        {/* Product Image */}
        <div className="flex-1 flex items-center justify-center">
          <img 
            src={`http://localhost:3001/uploads/${product.image}`} 
            alt={product.name} 
            className="w-full max-w-xs h-auto object-cover rounded-2xl shadow-lg" 
          />
        </div>
        {/* Product Info */}
        <div className="flex-1 space-y-6">
          <h1 className="text-4xl font-bold text-gray-800 leading-tight">{product.name}</h1>
          <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {convertPrice(product.price).toFixed(2)} {getCurrencySymbol()}
          </div>
          <div className="text-gray-600 text-lg">{product.description}</div>
          <div>
            {product.stock > 0 ? (
              <span className="text-sm px-3 py-1 rounded-full bg-green-100 text-green-700 font-semibold">{product.stock} in stock</span>
            ) : (
              <span className="text-sm px-3 py-1 rounded-full bg-red-100 text-red-700 font-semibold">Out of stock</span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3 py-2 bg-gray-200 rounded-l-lg">-</button>
            <input type="number" value={quantity} min={1} onChange={e => setQuantity(Math.max(1, Number(e.target.value)))} className="w-16 text-center border rounded" />
            <button onClick={() => setQuantity(q => q + 1)} className="px-3 py-2 bg-gray-200 rounded-r-lg">+</button>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;