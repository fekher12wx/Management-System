'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Header from '../../components/Header';
import { User, Order } from '../../lib/types';
// Add this at the top for TypeScript to recognize html2pdf.js
// @ts-ignore
import html2pdf from 'html2pdf.js';
import { countries } from '../../lib/countries';

type EditFormField = 'name' | 'email' | 'address' | 'city' | 'zipCode' | 'country';
type PasswordField = 'currentPassword' | 'newPassword' | 'confirmPassword';

const ProfilePage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState<string | null>(null);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  
  const [editForm, setEditForm] = useState({
    name: '', email: '', address: '', city: '', zipCode: '', country: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '', newPassword: '', confirmPassword: ''
  });

  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const router = useRouter();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  useEffect(() => {
    if (user?.id) fetchOrders();
  }, [user?.id]);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return router.push('/');
      
      const response = await fetch('http://localhost:3001/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUser(data);
        setEditForm({
          name: data.nom || data.name || '',
          email: data.email || '',
          address: data.adresse || data.address?.street || '',
          city: data.ville || data.address?.city || '',
          zipCode: data.codePostal || data.address?.zipCode || '',
          country: data.pays || data.address?.country || ''
        });
      } else if (response.status === 401) {
        localStorage.removeItem('authToken');
        router.push('/');
      }
    } catch {
      toast.error('Error loading profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!user?.id) return;
      
      const response = await fetch(`http://localhost:3001/api/orders/user/${user.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const handleUpdateProfile = async () => {
    setUpdatingProfile(true);
    toast.loading('Updating profile...', { id: 'profile-update' });

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:3001/api/auth/profile', {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editForm.name,
          email: editForm.email,
          address: {
            street: editForm.address,
            city: editForm.city,
            zipCode: editForm.zipCode,
            country: editForm.country
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setEditMode(false);
        toast.success('✅ Profile updated successfully!', { id: 'profile-update' });
      } else {
        const error = await response.json();
        toast.error(`❌ ${error.message || 'Error updating profile'}`, { id: 'profile-update' });
      }
    } catch {
      toast.error('❌ Network error', { id: 'profile-update' });
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error('❌ Passwords do not match');
    }
    if (passwordData.newPassword.length < 6) {
      return toast.error('❌ Password must be at least 6 characters');
    }

    setUpdatingPassword(true);
    toast.loading('Changing password...', { id: 'password-update' });

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:3001/api/auth/change-password', {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });

      if (response.ok) {
        setShowPasswordModal(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        toast.success('✅ Password updated successfully!', { id: 'password-update' });
      } else {
        const error = await response.json();
        toast.error(`❌ ${error.message || 'Error changing password'}`, { id: 'password-update' });
      }
    } catch {
      toast.error('❌ Network error', { id: 'password-update' });
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setCancellingOrder(orderId);
    toast.loading('Cancelling order...', { id: `cancel-${orderId}` });

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:3001/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled' })
      });

      if (response.ok) {
        setOrders(orders.map(order => 
          order.id === orderId 
            ? { ...order, status: 'cancelled' }
            : order
        ));
        toast.success('✅ Order cancelled successfully!', { id: `cancel-${orderId}` });
      } else {
        const error = await response.json();
        toast.error(`❌ ${error.message || 'Error cancelling order'}`, { id: `cancel-${orderId}` });
      }
    } catch {
      toast.error('❌ Network error', { id: `cancel-${orderId}` });
    } finally {
      setCancellingOrder(null);
    }
  };

  const handleEditClick = () => {
    if (editMode) {
      handleUpdateProfile();
    } else {
      setEditMode(true);
      toast('📝 Edit mode enabled', { icon: '✏️' });
    }
  };

  const handlePasswordClick = () => {
    setShowPasswordModal(true);
    toast('🔒 Opening password change', { icon: '��' });
  };

  const updateEditForm = (field: EditFormField, value: string) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  const updatePasswordData = (field: PasswordField, value: string) => {
    setPasswordData(prev => ({ ...prev, [field]: value }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
      case 'processing': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'shipped': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const canCancelOrder = (order: Order) => {
    return order.status === 'pending' || order.status === 'processing';
  };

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

  // Invoice Modal component
  const InvoiceModal = ({ order, onClose }: { order: Order; onClose: () => void }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const invoiceRef = useRef<HTMLDivElement>(null);

    // Click outside to close
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
          onClose();
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, [onClose]);

    // Print & Download PDF
    const handlePrintAndDownload = async () => {
      if (!invoiceRef.current || typeof window === 'undefined') return;
      // Print only the invoice content
      const printContents = invoiceRef.current.innerHTML;
      const originalContents = document.body.innerHTML;
      document.body.innerHTML = printContents;
      window.print();
      document.body.innerHTML = originalContents;
      window.location.reload(); // To restore event listeners and state
      // Dynamically import html2pdf.js only on client
      // @ts-ignore
      const html2pdf = (await import('html2pdf.js')).default;
      html2pdf().from(invoiceRef.current).save(`INVOICE-${order.id}.pdf`);
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
        <div ref={modalRef} className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border-2 border-gray-100 overflow-hidden">
          <div ref={invoiceRef}>
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 p-6 flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-white mb-1">INVOICE</h1>
                <p className="text-violet-200 font-medium">#{order.id?.slice(-8).toUpperCase()}</p>
              </div>
              <div className="text-right space-y-2">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                <div className="text-2xl font-bold text-white">{order.total?.toFixed(2)}€</div>
              </div>
            </div>
            <div className="p-6">
              {/* Billing Section */}
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl p-4 border border-violet-100">
                  <h3 className="text-sm font-bold text-violet-800 mb-2">DE</h3>
                  <div className="space-y-1">
                    <div className="font-bold text-gray-900">E-Shop</div>
                    <div className="text-sm text-gray-600">Tunis, Tunisia</div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl p-4 border border-gray-200 text-right">
                  <h3 className="text-sm font-bold text-gray-800 mb-2">To</h3>
                  <div className="space-y-1">
                    <div className="font-bold text-gray-900">{user?.name || user?.nom}</div>
                    <div className="text-sm text-gray-600">{user?.email}</div>
                    <div className="text-sm text-gray-600">{user?.address?.city || user?.ville}</div>
                  </div>
                </div>
              </div>
              {/* Items Table */}
              <div className="bg-white rounded-xl border-2 border-gray-100 overflow-hidden mb-6">
                <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 px-4 py-3">
                  <h3 className="font-bold text-white">Articles</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Produit</th>
                        <th className="text-center py-3 px-4 font-semibold text-gray-700">Qty</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">Prix</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items?.map((item, idx) => (
                        <tr key={idx} className="border-b border-gray-100 hover:bg-violet-50/30 transition-colors">
                          <td className="py-4 px-4 font-medium text-gray-900">{item.product?.name || 'Unknown'}</td>
                          <td className="text-center py-4 px-4 text-gray-600">{item.quantity}</td>
                          <td className="text-right py-4 px-4 text-gray-600">{item.product?.price?.toFixed(2)}€</td>
                          <td className="text-right py-4 px-4 font-bold text-gray-900">{(item.product?.price * item.quantity).toFixed(2)}€</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* Total */}
              <div className="flex justify-end">
                <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white rounded-xl p-6 shadow-xl">
                  <div className="text-center">
                    <div className="text-sm font-semibold opacity-90 mb-1">TOTAL AMOUNT</div>
                    <div className="text-3xl font-bold">{order.total?.toFixed(2)}€</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end mt-6 p-6">
            <button
              onClick={handlePrintAndDownload}
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 font-medium"
            >
              Print & Download PDF
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
        <Header />
        <div className="flex justify-center items-center py-20">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <Header />
      
      <div className="max-w-6xl mx-auto p-6">
        {/* User Header Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-100">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 rounded-xl flex items-center justify-center text-3xl text-white shadow-lg">
              {user.name ? user.name.charAt(0).toUpperCase() : '👤'}
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {user.name || user.nom}
              </h1>
              <p className="text-gray-600 text-lg">{user.email}</p>
              <span className="inline-block mt-2 px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 rounded-full text-sm font-medium">
                {user.role === 'ADMIN' ? '👑 Administrator' : '🛍️ Client'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Info Card */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Profile Information
                </h2>
                <button
                  onClick={handleEditClick}
                  disabled={updatingProfile}
                  className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 font-medium disabled:opacity-50 flex items-center gap-2"
                >
                  {updatingProfile ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : editMode ? (
                    '💾 Save'
                  ) : (
                    '✏️ Edit'
                  )}
                </button>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {[
                  { label: 'Full Name', key: 'name' as EditFormField, value: user.name || user.nom },
                  { label: 'Email', key: 'email' as EditFormField, value: user.email },
                  { label: 'Address', key: 'address' as EditFormField, value: user.address?.street || user.adresse },
                  { label: 'City', key: 'city' as EditFormField, value: user.address?.city || user.ville },
                  { label: 'Zip Code', key: 'zipCode' as EditFormField, value: user.address?.zipCode || user.codePostal },
                  { label: 'Country', key: 'country' as EditFormField, value: user.address?.country || user.pays }
                ].map((field) => (
                  <div key={field.key}>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{field.label}</label>
                    {editMode ? (
                      field.key === 'country' ? (
                        <select
                          value={editForm.country}
                          onChange={e => updateEditForm('country', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                        >
                          <option value="">Select your country</option>
                          {countries.map((country) => (
                            <option key={country} value={country}>{country}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={editForm[field.key] || ''}
                          onChange={(e) => updateEditForm(field.key, e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                          placeholder={`Enter your ${field.label.toLowerCase()}`}
                        />
                      )
                    ) : (
                      <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-900">
                        {field.value || 'Not provided'}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Orders Card */}
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
                Order History
              </h2>
              {orders.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📦</div>
                  <p className="text-gray-500 text-lg">No orders found</p>
                  <p className="text-gray-400 text-sm">Your orders will appear here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="p-6 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                      {/* Product thumbnails and names */}
                      <div className="flex flex-wrap items-center gap-4 mb-4">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <img
                              src={getImageUrl(item.product.image)}
                              alt={item.product.name}
                              className="w-12 h-12 object-cover rounded-lg border border-gray-200 shadow-sm"
                              onError={(e) => {
                                e.currentTarget.src = '/placeholder-image.jpg';
                              }}
                            />
                            <span className="font-medium text-gray-800 text-sm">{item.product.name}</span>
                            <span className="text-xs text-gray-500 ml-1">x{item.quantity}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            {/* Removed order id, replaced by product info above */}
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            Passed on {new Date(order.createdAt).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          </p>
                          <p className="text-sm text-gray-600 mb-4">
                            {order.items?.length || 0} item(s)
                          </p>
                        </div>
                        <div className="text-right flex flex-col gap-2 items-end">
                          <p className="font-bold text-xl text-gray-900 mb-3">{order.total}€</p>
                          {canCancelOrder(order) && (
                            <button
                              onClick={() => handleCancelOrder(order.id)}
                              disabled={cancellingOrder === order.id}
                              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium disabled:opacity-50 flex items-center gap-2"
                            >
                              {cancellingOrder === order.id ? (
                                <>
                                  <div className="w-3 h-3 border-2 border-red-700 border-t-transparent rounded-full animate-spin"></div>
                                  Cancelling...
                                </>
                              ) : (
                                'Cancel'
                              )}
                            </button>
                          )}
                          <button
                            onClick={() => { setSelectedOrder(order); setShowInvoiceModal(true); }}
                            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-colors text-sm font-medium"
                          >
                            INVOICE
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Cards */}
          <div className="space-y-6">
            {/* Stats Card */}
            <div className="bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="text-xl font-bold mb-4">Account Overview</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-white/10 rounded-lg">
                  <span>Total Orders</span>
                  <span className="font-bold text-lg">{orders.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/10 rounded-lg">
                  <span>Account Type</span>
                  <span className="font-bold">{user.role}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/10 rounded-lg">
                  <span>Status</span>
                  <span className="font-bold">Active</span>
                </div>
              </div>
            </div>

            {/* Security Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
                Security
              </h3>
              <p className="text-gray-600 mb-4">Manage your account security</p>
              <button
                onClick={handlePasswordClick}
                className="w-full px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-200 font-medium"
              >
                🔒 Change Password
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
              Change Password
            </h2>
            <div className="space-y-4">
              {([
                { field: 'currentPassword' as PasswordField, label: 'Current Password' },
                { field: 'newPassword' as PasswordField, label: 'New Password' },
                { field: 'confirmPassword' as PasswordField, label: 'Confirm New Password' }
              ]).map(({ field, label }) => (
                <div key={field}>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
                  <input
                    type="password"
                    value={passwordData[field]}
                    onChange={(e) => updatePasswordData(field, e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                    placeholder={`Enter your ${label.toLowerCase()}`}
                  />
                </div>
              ))}
            </div>
            <div className="flex space-x-4 mt-8">
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  toast('❌ Password change cancelled');
                }}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handlePasswordUpdate}
                disabled={updatingPassword}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {updatingPassword ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Updating...
                  </>
                ) : (
                  'Update'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {showInvoiceModal && selectedOrder && (
        <InvoiceModal order={selectedOrder} onClose={() => setShowInvoiceModal(false)} />
      )}
    </div>
  );
};

export default ProfilePage;