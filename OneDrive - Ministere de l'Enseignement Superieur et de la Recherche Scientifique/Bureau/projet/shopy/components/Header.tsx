'use client';

import Link from 'next/link';
import { useCart } from '../lib/cartContext';

const Header: React.FC = () => {
  const { itemCount } = useCart();

  return (
    <header className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white shadow-2xl sticky top-0 z-50 backdrop-blur-sm">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          {/* Logo Section */}
          <Link
            href="/"
            className="group flex items-center space-x-3 hover:scale-105 transition-all duration-300"
          >
            <div className="text-3xl animate-bounce">🛍️</div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-300 via-orange-300 to-red-300 bg-clip-text text-transparent hover:from-yellow-200 hover:via-orange-200 hover:to-red-200 transition-all duration-300">
              E-Shop
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <nav className="flex items-center space-x-8">
            <div className="hidden md:flex items-center space-x-6">
              <Link
                href="/"
                className="relative group py-2 px-4 rounded-lg hover:bg-white/10 transition-all duration-300"
              >
                <span className="font-medium">🏠 Home</span>
                <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-yellow-300 to-orange-300 group-hover:w-full transition-all duration-300"></div>
              </Link>

              <Link
                href="/products"
                className="relative group py-2 px-4 rounded-lg hover:bg-white/10 transition-all duration-300"
              >
                <span className="font-medium">📦 Products</span>
                <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-yellow-300 to-orange-300 group-hover:w-full transition-all duration-300"></div>
              </Link>
            </div>

            {/* Cart Button */}
            <Link
              href="/cart"
              className="relative group flex items-center space-x-3 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full hover:bg-white/20 transition-all duration-300 transform hover:scale-110 border border-white/20 hover:border-white/40"
            >
              <div className="relative">
                <svg
                  className="w-6 h-6 group-hover:animate-pulse"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.1 5H19M7 13v8a2 2 0 002 2h10a2 2 0 002-2v-8m-9 0V9a2 2 0 012-2h2a2 2 0 012 2v4.01"
                  />
                </svg>

                {/* Cart Badge */}
                {itemCount > 0 && (
                  <div className="absolute -top-3 -right-3 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold px-2.5 py-1 rounded-full animate-pulse shadow-lg border-2 border-white">
                    {itemCount}
                  </div>
                )}
              </div>

              <span className="font-semibold hidden sm:block">Cart</span>

              {/* Hover Glow Effect */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-400/0 via-pink-400/0 to-blue-400/0 group-hover:from-purple-400/20 group-hover:via-pink-400/20 group-hover:to-blue-400/20 transition-all duration-300 blur-xl"></div>
            </Link>
          </nav>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden mt-4 flex flex-col items-center space-y-4">
          <div className="flex justify-center space-x-6">
            <Link
              href="/"
              className="flex items-center space-x-2 py-2 px-4 rounded-lg hover:bg-white/10 transition-all duration-300"
            >
              <span>🏠</span>
              <span className="font-medium">Home</span>
            </Link>

            <Link
              href="/products"
              className="flex items-center space-x-2 py-2 px-4 rounded-lg hover:bg-white/10 transition-all duration-300"
            >
              <span>📦</span>
              <span className="font-medium">Products</span>
            </Link>
          </div>

        
        </div>  <Link
            href="/login"
            className="flex items-center space-x-2 py-2 px-4 rounded-lg hover:bg-white/10 transition-all duration-300"
          >
            <span>🔒</span>
            <span className="font-medium">Login</span>
          </Link>
      </div>

      {/* Decorative Bottom Border */}
      <div className="h-1 bg-gradient-to-r from-yellow-300 via-orange-300 to-red-300"></div>
    </header>
  );
};

export default Header;
