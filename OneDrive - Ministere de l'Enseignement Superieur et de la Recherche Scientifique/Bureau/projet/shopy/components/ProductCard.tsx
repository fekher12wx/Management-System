import { Product } from '../lib/types';
import { useCart } from '../lib/cartContext';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCurrency } from '../lib/currencyContext';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { convertPrice, getCurrencySymbol } = useCurrency();
  const [quantity, setQuantity] = useState(1);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const router = useRouter();

  const openDetailsModal = () => {
    setShowDetailsModal(true);
  };
  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setShowToast(false);
  };

  // Close modal on Escape key
  useEffect(() => {
    if (!showDetailsModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDetailsModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showDetailsModal]);

  // Improved Product Card Design
  return (
    <>
      <div className="group relative bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 overflow-hidden border border-gray-100 hover:border-purple-200 flex flex-col">
        {/* Product Image */}
        <div className="relative overflow-hidden h-56 flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50">
          <img 
            src={`http://localhost:3001/uploads/${product.image}`} 
            alt={product.name} 
            className="object-contain h-40 transition-transform duration-500 group-hover:scale-110 drop-shadow-xl" 
          />
          {/* Stock Badge */}
          <div className="absolute top-4 right-4">
            {product.stock > 0 ? (
              <span className="text-xs px-3 py-1 rounded-full bg-green-100 text-green-700 font-semibold backdrop-blur-sm shadow">
                {product.stock} left
              </span>
            ) : (
              <span className="text-xs px-3 py-1 rounded-full bg-red-100 text-red-700 font-semibold backdrop-blur-sm shadow">
                Out of stock
              </span>
            )}
          </div>
        </div>
        {/* Product Info */}
        <div className="flex-1 flex flex-col p-6 gap-4">
          <h2 className="text-lg font-bold text-gray-800 group-hover:text-purple-600 transition-colors duration-300 line-clamp-2 leading-tight">
            {product.name}
          </h2>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {convertPrice(product.price).toFixed(2)} {getCurrencySymbol()}
            </span>
          </div>
          {/* Action Buttons Container */}
          <div className="space-y-3 mt-auto">
            {/* View Details Button */}
            <button 
              onClick={openDetailsModal}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              View Details
            </button>
            {/* Add to Cart Section */}
            <div className="flex items-center gap-3">
              {/* Quantity Selector */}
              <div className="flex items-center bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={product.stock === 0 || quantity <= 1}
                  className="px-3 py-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  -
                </button>
                <input
                  type="number"
                  min={1}
                  max={product.stock}
                  value={quantity}
                  onChange={e => setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value))))}
                  className="w-12 px-2 py-2 text-center border-0 bg-transparent focus:outline-none focus:ring-0 font-semibold text-gray-800 appearance-none hide-number-spin"
                  disabled={product.stock === 0}
                />
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={product.stock === 0 || quantity >= product.stock}
                  className="px-3 py-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  +
                </button>
              </div>
              {/* Add to Cart Button */}
              <button
                onClick={() => {
                  if (product.stock > 0 && quantity > 0 && quantity <= product.stock) {
                    addToCart({ product, quantity });
                  }
                }}
                disabled={product.stock === 0}
                className={`flex-1 bg-white border-2 border-purple-600 text-purple-600 px-4 py-2 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-sm hover:shadow-md
                  hover:bg-purple-600 hover:text-white
                  ${product.stock === 0 ? 'opacity-50 cursor-not-allowed border-gray-300 text-gray-400' : ''}`}
              >
                🛒 Ajouter
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Product Details Modal/Toast */}
      {showDetailsModal && (
        <div
          className="fixed inset-0 z-50 flex justify-center items-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={e => {
            if (e.target === e.currentTarget) closeDetailsModal();
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="relative bg-white rounded-2xl shadow-2xl border-0 transition-all duration-300 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={closeDetailsModal}
              className="absolute right-4 top-4 z-10 p-2 rounded-full hover:bg-gray-100 transition-colors duration-200 group"
              aria-label="Fermer la modal"
            >
              <svg className="w-6 h-6 text-gray-500 group-hover:text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            {/* Modal Content */}
            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                {/* Product Image */}
                <div className="relative">
                  <img 
                    src={`http://localhost:3001/uploads/${product.image}`} 
                    alt={product.name} 
                    className="w-full h-80 object-cover rounded-2xl shadow-lg" 
                  />
                  {/* Stock Badge */}
                  <div className="absolute top-4 right-4">
                    {product.stock > 0 ? (
                      <span className="text-sm px-4 py-2 rounded-full bg-green-100 text-green-700 font-semibold backdrop-blur-sm">
                        {product.stock} en stock
                      </span>
                    ) : (
                      <span className="text-sm px-4 py-2 rounded-full bg-red-100 text-red-700 font-semibold backdrop-blur-sm">
                        Rupture de stock
                      </span>
                    )}
                  </div>
                </div>
                {/* Product Info */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      {product.name}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {product.description || "Aucune description disponible pour ce produit."}
                    </p>
                  </div>
                  {/* Price */}
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-2xl">
                    <span className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      {convertPrice(product.price).toFixed(2)} {getCurrencySymbol()}
                    </span>
                  </div>
                  {/* Product Details */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-semibold text-gray-800">{product.category || "Not specified"}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                      <span className="text-gray-600">Stock available:</span>
                      <span className="font-semibold text-gray-800">{product.stock} units</span>
                    </div>
                  </div>
                  {/* Add to Cart Section in Modal */}
                  <div className="bg-gray-50 p-4 rounded-2xl">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-gray-700 font-semibold">Quantity:</span>
                      <div className="flex items-center bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          disabled={product.stock === 0 || quantity <= 1}
                          className="px-3 py-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={product.stock}
                          value={quantity}
                          onChange={e => setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value))))}
                          className="w-16 px-2 py-2 text-center border-0 bg-transparent focus:outline-none focus:ring-0 font-semibold text-gray-800 appearance-none hide-number-spin"
                          disabled={product.stock === 0}
                        />
                        <button
                          onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                          disabled={product.stock === 0 || quantity >= product.stock}
                          className="px-3 py-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (product.stock > 0 && quantity > 0 && quantity <= product.stock) {
                          addToCart({ product, quantity });
                          setShowToast(true);
                        }
                      }}
                      disabled={product.stock === 0}
                      className={`w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl
                        hover:from-purple-700 hover:to-pink-700
                        ${product.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      🛒 Ajouter au panier ({quantity})
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Toast/Message after adding to cart */}
      {showToast && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-xs w-full flex flex-col items-center gap-6 animate-in fade-in zoom-in">
            <div className="text-green-600 text-4xl">✔️</div>
            <div className="text-lg font-semibold text-gray-800 text-center">Product added to cart!</div>
            <div className="flex gap-3 w-full">
              <button
                onClick={closeDetailsModal}
                className="flex-1 px-4 py-2 rounded-lg bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors"
              >
                Continue shopping
              </button>
              <button
                onClick={() => router.push('/cart')}
                className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold hover:from-purple-700 hover:to-pink-700 transition-colors"
              >
                View my cart
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductCard;