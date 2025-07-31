'use client';

import React, { useState, useEffect } from 'react';
import { useCart } from '../../lib/cartContext';
import { CartItem, Address } from '../../lib/types';
import Link from 'next/link';
import Header from '../../components/Header';
import AdyenDropin from '../../components/AdyenDropin';

import AddressCard from '../../components/AddressCard';
import { toast } from 'react-hot-toast';
import { useCurrency } from '../../lib/currencyContext';
import AddressModal from '../../components/AddressModal';

// Payment status components
const PaymentSuccess = ({ onClose }: { onClose: () => void }) => (
  <div className="text-center">
    <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-500">
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    </div>
    
    <h1 className="text-3xl font-bold text-green-600 mb-4">Payment Successful!</h1>
    <p className="text-gray-700 mb-6">
      Thank you for your purchase. Your payment has been processed successfully.
      We'll send you an email confirmation with your order details shortly.
    </p>
    
    <div className="space-y-3">
      <Link 
        href="/"
        className="block w-full px-6 py-3 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 text-white rounded-xl font-semibold shadow hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 transition"
      >
        Return to Home
      </Link>
      <Link 
        href="/profile"
        className="block w-full px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 hover:border-gray-300 transition"
      >
        View Order Status
      </Link>
    </div>
  </div>
);

const PaymentError = ({ onRetry }: { onRetry: () => void }) => (
  <div className="text-center">
    <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-red-500">
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    </div>
    
    <h1 className="text-3xl font-bold text-red-600 mb-4">Payment Error</h1>
    <p className="text-gray-700 mb-6">
      Something went wrong during the payment process. 
      Don't worry, no charges have been made to your account.
    </p>
    <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
      <p className="text-red-700 text-sm">
        If you continue to experience issues, please contact our support team 
        or try again with a different payment method.
      </p>
    </div>
    
    <div className="space-y-3">
      <button 
        onClick={onRetry}
        className="block w-full px-6 py-3 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 text-white rounded-xl font-semibold shadow hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 transition"
      >
        Try Again
      </button>
      <Link 
        href="/"
        className="block w-full px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 hover:border-gray-300 transition"
      >
        Return to Home
      </Link>
    </div>
  </div>
);

const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, total } = useCart();
  const { convertPrice, getCurrencySymbol } = useCurrency();
  const [showPayment, setShowPayment] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [clientKey, setClientKey] = useState<string>("");
  const [loadingSession, setLoadingSession] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const [shippingAddress, setShippingAddress] = useState<Address | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userAddress, setUserAddress] = useState<Address | null>(null);
  const [user, setUser] = useState<any>(null);
  const [paymentStatus, setPaymentStatus] = useState<'success' | 'error' | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);

  useEffect(() => {
    // Check if user is logged in and fetch their address
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (!token) {
          setIsLoggedIn(false);
          setUserAddress(null);
          return;
        }
        const response = await fetch('http://localhost:3001/api/users/me', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (response.ok) {
          const userData = await response.json();
          setIsLoggedIn(true);
          setUser(userData);
          setUserAddress(userData.address || null); // Use the full address object
        } else {
          setIsLoggedIn(false);
          setUserAddress(null);
        }
      } catch (error) {
        setIsLoggedIn(false);
        setUserAddress(null);
      }
    };
    checkAuth();
  }, []);

  const createPaymentSession = async () => {
    if (showPayment && shippingAddress) {
      setLoadingSession(true);
      setSessionError(null);
      try {
        const amountInCents = Math.round(total * 100);
        const requestPayload = {
          amount: amountInCents,
          currency: 'EUR',
          countryCode: 'TN',
          reference: 'order-' + Date.now(),
          returnUrl: typeof window !== 'undefined' ? window.location.origin + '/cart' : '',
          store: 'AURES_STORE',
          shippingAddress
        };
        const res = await fetch('http://localhost:3001/api/payments/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestPayload),
        });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.details || `HTTP error! status: ${res.status}`);
        }
        const data = await res.json();
        setSession(data.session);
        setClientKey(data.clientKey);
        toast.success('Payment session created successfully');
      } catch (err: any) {
        setSessionError('Failed to load payment session: ' + err.message);
        toast.error('Failed to create payment session');
      } finally {
        setLoadingSession(false);
      }
    }
  };

  const handleAddressSelected = (address: Address, type: 'profile' | 'new') => {
    setShippingAddress(address);
    setShowAddressModal(false);
    
    if (type === 'new') {
      toast.success('New address added successfully');
    } else {
      toast.success('Using profile address');
    }
    
    // Proceed to payment
    setShowPayment(true);
    createPaymentSession();
  };

  useEffect(() => {
    createPaymentSession();
  }, [showPayment, shippingAddress]);

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, newQuantity);
    }
  };

  // Helper function to construct proper image URL
  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return '/placeholder-image.jpg';
    if (imagePath.startsWith('http:/') && !imagePath.startsWith('http://')) {
      return imagePath.replace('http:/', 'http://');
    }
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    return `http://localhost:3001/uploads/${imagePath}`;
  };



  const handleConfirmAddress = async () => {
    if (!shippingAddress) return;
    
    // Create order and proceed to payment
    await createOrderAndProceedToPayment(shippingAddress);
  };



  const generateGuestCredentials = () => {
    const timestamp = Date.now();
    return {
      name: "Guest",
      email: `guest${timestamp}@example.com`,
      password: `guest${timestamp}`
    };
  };

  const createOrderAndProceedToPayment = async (address: Address) => {
    try {
      let userIdToUse = user?.id;

      if (!isLoggedIn) {
        // 1. Generate guest credentials
        const guest = generateGuestCredentials();

        // 2. Create guest user in backend
        const userRes = await fetch('http://localhost:3001/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: guest.name,
            email: guest.email,
            password: guest.password,
            address
          }),
        });

        if (!userRes.ok) {
          toast.error('Failed to create guest user');
          return;
        }
        const userData = await userRes.json();
        userIdToUse = userData.user?.id;
      }

      // 3. Create order with userId
      const orderPayload = {
        userId: userIdToUse,
        items: cart.map((item: CartItem) => ({
          product: { id: item.product.id },
          quantity: item.quantity,
          price: item.product.price
        })),
        total,
        shippingAddress: address
      };

      const res = await fetch('http://localhost:3001/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      if (!res.ok) {
        toast.error('Failed to create order');
        return;
      }

      const data = await res.json();
      toast.success('Order created successfully');
    } catch (err) {
      toast.error('Failed to create order');
    }
  };

  const createOrderAfterPayment = async () => {
    try {
      let userIdToUse = user?.id;
      console.log('user:', user);
      console.log('userIdToUse:', userIdToUse);
      console.log('isLoggedIn:', isLoggedIn);
      console.log('shippingAddress:', shippingAddress);
      console.log('cart:', cart);

      if (!isLoggedIn) {
        const guest = generateGuestCredentials();
        const userRes = await fetch('http://localhost:3001/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: guest.name,
            email: guest.email,
            password: guest.password,
            address: shippingAddress
          }),
        });

        if (!userRes.ok) {
          toast.error('Failed to create guest user');
          return;
        }
        const userData = await userRes.json();
        userIdToUse = userData.user?.id;
        console.log('Created guest user, userIdToUse:', userIdToUse);
      }

      const orderPayload = {
        userId: userIdToUse,
        items: cart.map((item) => ({
          product: {
            id: item.product.id,
            price: item.product.price // Ensure price is included
          },
          quantity: item.quantity
        })),
        total,
        shippingAddress,
        status: 'shipped' // Set status to shipped after payment
      };
      console.log('orderPayload:', orderPayload);

      const res = await fetch('http://localhost:3001/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      if (!res.ok) {
        toast.error('Failed to create order');
        return;
      }

      toast.success('Order created successfully');
      clearCart();
    } catch (err) {
      toast.error('Failed to create order');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <Header />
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
      <Header />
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
              {cart.map((item: CartItem) => {
                const imageUrl = getImageUrl(item.product.image);
                return (
                  <div
                    key={item.product.id}
                    className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/30 hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-6">
                        <div className="relative">
                          <img
                            src={imageUrl}
                            alt={item.product.name}
                            className="w-20 h-20 object-cover rounded-xl shadow-md"
                            onError={(e) => {
                              console.error('Image failed to load:', imageUrl);
                              e.currentTarget.src = '/placeholder-image.jpg';
                            }}
                          />
                          <div className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                            {item.quantity}
                          </div>
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-gray-800 mb-2">{item.product.name}</h2>
                          <p className="text-gray-600 font-medium">
                            💰 {convertPrice(item.product.price).toFixed(2)} each {getCurrencySymbol()}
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
                            {convertPrice(item.product.price * item.quantity).toFixed(2)} {getCurrencySymbol()}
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
                );
              })}
            </div>
            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div 
                className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/30 sticky top-8 mx-auto" 
                style={{ maxWidth: 580, minWidth: 400, width: '100%' }}
              >
                <h3 className="text-2xl font-bold text-gray-800 mb-6">📋 Order Summary</h3>
                
                {/* Address Section - Only show when showAddressSection is true */}
                {shippingAddress && (
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="text-lg font-semibold text-gray-800">📍 Shipping Address</h4>
                      <button
                        onClick={() => setShippingAddress(null)}
                        className="text-purple-600 hover:text-purple-700 text-sm font-medium"
                      >
                        Edit
                      </button>
                    </div>
                    {shippingAddress && shippingAddress.street && <AddressCard address={shippingAddress} />}
                  </div>
                )}

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-semibold text-gray-800">{convertPrice(total).toFixed(2)} {getCurrencySymbol()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Shipping:</span>
                    <span className="font-semibold text-green-600">🚚 FREE</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Tax:</span>
                    <span className="font-semibold text-gray-800">0.00 {getCurrencySymbol()}</span>
                  </div>
                  <hr className="border-gray-300" />
                  <div className="flex justify-between items-center text-xl">
                    <span className="font-bold text-gray-800">Total:</span>
                    <span className="font-bold text-2xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      {convertPrice(total).toFixed(2)} {getCurrencySymbol()}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Show different buttons based on current state */}
                  {!showPayment && (
                    <button
                      onClick={() => {
                        setShowAddressModal(true);
                      }}
                      className="w-full block bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-4 rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-lg text-center mb-2"
                    >
                      🛒 Proceed to Checkout
                    </button>
                  )}

                  {showPayment}

                  {/* Payment Section */}
                  <div className={`transition-all duration-500 ease-in-out overflow-hidden ${showPayment ? 'max-h-[1200px] opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                    {showPayment && (
                      <div className="mb-6">
                        <div className="flex justify-between items-center mb-6">
                          <h3 className="text-2xl font-bold text-gray-800">Payment Details</h3>
                          <button
                            onClick={() => setShowPayment(false)}
                            className="text-gray-500 hover:text-gray-700 transition-colors p-2 rounded-full hover:bg-gray-100"
                          >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                        <div 
                          className="bg-white/70 backdrop-blur-sm shadow-xl border border-white/40 w-full h-full min-h-[300px] min-w-[370px]"
                        >
                          <div className="w-full h-full">
                            {loadingSession ? (
                              <div className="text-center py-15">
                                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-6"></div>
                                <p className="text-gray-600 text-lg">Loading payment system...</p>
                              </div>
                            ) : sessionError ? (
                              <div className="text-center py-12">
                                <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
                                  <p className="text-red-600 text-lg">{sessionError}</p>
                                </div>
                                <button
                                  onClick={() => setShowPayment(false)}
                                  className="text-purple-600 hover:text-purple-700 font-medium text-lg"
                                >
                                  Try Again
                                </button>
                              </div>
                            ) : (session && clientKey && (
                              <div className="w-full">
                                {paymentStatus === 'success' && (
                                  <div className="text-green-600 font-bold text-lg text-center mt-4">Payment successful!</div>
                                )}
                                {paymentStatus === 'error' && (
                                  <div className="text-red-600 font-bold text-lg text-center mt-4">Payment failed. Please try again.</div>
                                )}
                                {!paymentStatus && (
                                  <AdyenDropin 
                                    session={session} 
                                    clientKey={clientKey}
                                    onSuccess={async () => {
                                      setPaymentStatus('success');
                                      await createOrderAfterPayment();
                                    }}
                                    onError={() => setPaymentStatus('error')}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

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

      {/* Address Modal */}
      <AddressModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        onAddressSelected={handleAddressSelected}
        userProfile={user}
        isLoggedIn={isLoggedIn}
      />
    </div>
  );
};

export default Cart;