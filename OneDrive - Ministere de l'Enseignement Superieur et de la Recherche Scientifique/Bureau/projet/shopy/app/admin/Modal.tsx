import React, { useState, useEffect, useRef } from 'react';
import { User, Product, Order, TabType, ModalType } from './adminTypes';
import { categories, CategoryType } from '../../lib/categories';
import { countries } from '../../lib/contants';
import { useCurrency } from '../../lib/currencyContext';

interface ModalProps {
  modalType: ModalType;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  selectedItem: User | Product | Order | null;
  handleSave: (formData: any) => Promise<void>;
  activeTab: TabType;
  users: User[];
  products: Product[];
  orders: Order[];
}

function Modal({
  modalType,
  showModal,
  setShowModal,
  selectedItem,
  handleSave,
  activeTab,
  users,
  products,
  orders,
}: ModalProps) {
  const { getCurrencySymbol } = useCurrency();
  // Always ensure formData.address is an object for users
  const getInitialFormData = (item: any) => {
    if (activeTab === 'users') {
      return {
        ...item,
        address: {
          street: item?.address?.street || '',
          city: item?.address?.city || '',
          zipCode: item?.address?.zipCode || '',
          country: item?.address?.country || '',
        },
      };
    }
    return item || {};
  };
  const [formData, setFormData] = useState<any>(getInitialFormData(selectedItem));
  const [subcategoryOptions, setSubcategoryOptions] = useState<string[]>([]);
  const modalRef = useRef<HTMLDivElement>(null);
  
  const isViewMode = modalType === 'view';
  const isOrderInvoice = activeTab === 'orders' && isViewMode;

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        setShowModal(false);
      }
    };

    if (showModal) {
      document.addEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'unset';
    };
  }, [showModal, setShowModal]);

  useEffect(() => {
    setFormData(getInitialFormData(selectedItem));
  }, [selectedItem]);

  useEffect(() => {
    if (formData.category) {
      const cat = categories.find((c: CategoryType) => c.name === formData.category);
      setSubcategoryOptions(cat ? cat.sub : []);
      if (!cat?.sub.includes(formData.subcategory)) {
        setFormData((prev: any) => ({ ...prev, subcategory: '' }));
      }
    } else {
      setSubcategoryOptions([]);
      setFormData((prev: any) => ({ ...prev, subcategory: '' }));
    }
  }, [formData.category]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!e?.target) return;
    const { name, value, files } = e.target as HTMLInputElement;
    
    if (name === 'imageFile' && files?.[0]) {
      setFormData((prev: any) => ({ ...prev, imageFile: files[0] }));
    } else if (name.includes('.')) {
      const [parent, field] = name.split('.');
      setFormData((prev: any) => ({
        ...prev,
        [parent]: { ...prev[parent], [field]: value },
      }));
    } else {
      setFormData((prev: any) => {
        const updated = {
          ...prev,
          [name]: ['price', 'stock', 'total'].includes(name) ? parseFloat(value) || 0 : value,
        };
        if (name === 'role') {
          console.log('Role changed to:', value);
        }
        return updated;
      });
    }
  };

  const handleItemsChange = (index: number, field: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      items: prev.items.map((item: any, i: number) =>
        i === index ? { ...item, [field]: field === 'quantity' ? parseInt(value) || 0 : value } : item
      ),
    }));
  };

  const addOrderItem = () => {
    setFormData((prev: any) => {
      const newProduct = products[0];
      const newItemTotal = newProduct ? (newProduct.price * 1) : 0;
      return {
        ...prev,
        items: [...(prev.items || []), { product: newProduct, quantity: 1 }],
        total: (prev.total || 0) + newItemTotal
      };
    });
  };

  const FormField = ({ 
    label, 
    name, 
    type = 'text', 
    required = false, 
    options, 
    className = '',
    value, // <-- add value prop
    ...props 
  }: any) => (
    <div className={`relative ${className}`}>
      <label className="block text-sm font-semibold text-gray-800 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {options ? (
        <select
          name={name}
          value={value !== undefined ? value : formData[name] || ''}
          onChange={handleChange}
          disabled={isViewMode}
          className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium transition-all duration-300 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 focus:outline-none disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed shadow-sm hover:border-gray-300"
          {...props}
        >
          <option value="">{`Select ${label.toLowerCase()}`}</option>
          {options.map((opt: any) => (
            <option key={opt.value || opt} value={opt.value || opt}>
              {opt.label || opt}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea
          name={name}
          value={value !== undefined ? value : formData[name] || ''}
          onChange={handleChange}
          disabled={isViewMode}
          className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium transition-all duration-300 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 focus:outline-none disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed shadow-sm hover:border-gray-300 resize-none"
          rows={3}
          {...props}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value !== undefined ? value : formData[name] || ''}
          onChange={handleChange}
          disabled={isViewMode}
          className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium transition-all duration-300 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 focus:outline-none disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed shadow-sm hover:border-gray-300"
          {...props}
        />
      )}
    </div>
  );

  const SectionCard = ({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) => (
    <div className={`bg-gradient-to-br from-white to-gray-50/50 rounded-2xl p-6 shadow-sm border border-gray-100 ${className}`}>
      <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b-2 border-violet-100">{title}</h3>
      {children}
    </div>
  );

  const renderUserFields = () => (
    <div className="space-y-6">
      <SectionCard title="Account Information">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField label="Email Address" name="email" type="email" required />
          <FormField 
            label="User Role" 
            name="role" 
            value={formData.role || ''}
            options={[{ value: 'USER', label: '👤 User' }, { value: 'ADMIN', label: '👑 Admin' }]} 
          />
          {modalType === 'add' && (
            <FormField label="Password" name="password" type="password" required className="md:col-span-2" />
          )}
        </div>
      </SectionCard>

      <SectionCard title="Address Details">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField label="Street Address" name="address.street" value={formData.address?.street || ''} disabled={isViewMode} />
          <FormField label="City" name="address.city" value={formData.address?.city || ''} disabled={isViewMode} />
          <FormField label="Postal Code" name="address.zipCode" value={formData.address?.zipCode || ''} disabled={isViewMode} />
          <FormField label="Governorate" name="address.country" value={formData.address?.country || ''} options={countries} disabled={isViewMode} />
        </div>
      </SectionCard>
    </div>
  );

  const renderProductFields = () => (
    <div className="space-y-6">
      <SectionCard title="Product Information">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField 
            label="Price" 
            name="price" 
            type="number" 
            min="0" 
            step="0.01" 
            required 
            value={formData.price || ''}
          />
          <FormField 
            label="Stock Quantity" 
            name="stock" 
            type="number" 
            min="0" 
            required 
            value={formData.stock || ''}
          />
          <FormField 
            label="Product Name" 
            name="name" 
            required 
            value={formData.name || ''}
          />
          <FormField 
            label="Category" 
            name="category" 
            options={categories.map(cat => ({ value: cat.name, label: `${cat.icon} ${cat.name}` }))} 
            required 
            value={formData.category || ''}
          />
          <FormField 
            label="Subcategory" 
            name="subcategory" 
            options={subcategoryOptions} 
            disabled={!formData.category}
            required 
            value={formData.subcategory || ''}
          />
          <FormField 
            label="Description" 
            name="description" 
            type="textarea" 
            className="md:col-span-2" 
            value={formData.description || ''}
          />
          <FormField 
            label="Product Image" 
            name="imageFile" 
            type="file" 
            accept="image/*" 
            className="md:col-span-2" 
          />
        </div>
      </SectionCard>
    </div>
  );

  const renderOrderFields = () => (
    <div className="space-y-6">
      <SectionCard title="Order Details">
        <div className="space-y-6">
          {modalType === 'edit' && (
            <FormField label="Order ID" value={formData.id || ''} disabled />
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField 
              label="Customer" 
              name="userId" 
              options={users.map(u => ({ value: u.id, label: u.name }))} 
            />
            <FormField 
              label="Order Status" 
              name="status" 
              options={[
                { value: 'pending', label: '⏳ Pending' },
                { value: 'processing', label: '🔄 Processing' },
                { value: 'shipped', label: '🚚 Shipped' },
                { value: 'delivered', label: '✅ Delivered' },
                { value: 'cancelled', label: '❌ Cancelled' }
              ]} 
            />
          </div>
          <FormField label="Total Amount" name="total" type="number" min="0" step="0.01" />
        </div>
      </SectionCard>

      <SectionCard title="Shipping Address">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField label="Street Address" name="shippingAddress.street" />
          <FormField label="City" name="shippingAddress.city" />
          <FormField label="Postal Code" name="shippingAddress.zipCode" />
          <FormField label="Country" name="shippingAddress.country" options={countries} />
        </div>
      </SectionCard>
      
      <SectionCard title="Order Items">
        <div className="space-y-4">
          {!isViewMode && (
            <button
              onClick={addOrderItem}
              className="w-full py-3 px-4 bg-gradient-to-r from-violet-50 to-purple-50 text-violet-700 rounded-xl font-semibold hover:from-violet-100 hover:to-purple-100 transition-all duration-300 border-2 border-dashed border-violet-200 hover:border-violet-300"
            >
              + Add New Item
            </button>
          )}
          <div className="max-h-48 overflow-y-auto space-y-3">
            {formData.items?.map((item: any, index: number) => (
              <div key={index} className="p-4 bg-gradient-to-r from-gray-50 to-gray-100/50 rounded-xl border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <select
                    value={item.product?.id || ''}
                    onChange={(e) => handleItemsChange(index, 'product', products.find(p => p.id === e.target.value))}
                    disabled={isViewMode}
                    className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-violet-500 focus:outline-none"
                  >
                    <option value="">Select Product</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  <input
                    type="number"
                    value={item.quantity || 1}
                    onChange={(e) => handleItemsChange(index, 'quantity', e.target.value)}
                    disabled={isViewMode}
                    min="1"
                    placeholder="Quantity"
                    className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>
    </div>
  );

  const StatusBadge = ({ status }: { status: string }) => {
    const statusStyles = {
      delivered: 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-emerald-200',
      shipped: 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-blue-200',
      processing: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-200',
      cancelled: 'bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-red-200',
      pending: 'bg-gradient-to-r from-gray-500 to-slate-500 text-white shadow-gray-200'
    };
    
    return (
      <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold shadow-lg ${statusStyles[status as keyof typeof statusStyles] || statusStyles.pending}`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
      </div>
    );
  };

  const renderOrderInvoice = () => {
    const user = users.find(u => u.id === formData.userId);
    
    return (
      <div className="bg-white">
        {/* Compact Invoice Header */}
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">INVOICE</h1>
              <p className="text-violet-200 font-medium">#{formData.id?.slice(-8).toUpperCase()}</p>
            </div>
            <div className="text-right space-y-2">
              <StatusBadge status={formData.status} />
                              <div className="text-2xl font-bold text-white">{getCurrencySymbol()}{formData.total?.toFixed(2)}</div>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Compact Billing Section */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl p-4 border border-violet-100">
              <h3 className="text-sm font-bold text-violet-800 mb-2">FROM</h3>
              <div className="space-y-1">
                <div className="font-bold text-gray-900">E-Shop</div>
                <div className="text-sm text-gray-600">Tunis, Tunisia</div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl p-4 border border-gray-200 text-right">
              <h3 className="text-sm font-bold text-gray-800 mb-2">TO</h3>
              <div className="space-y-1">
                <div className="font-bold text-gray-900">{user?.name || 'Unknown'}</div>
                <div className="text-sm text-gray-600">{user?.email}</div>
                <div className="text-sm text-gray-600">{formData.shippingAddress?.city}</div>
              </div>
            </div>
          </div>

          {/* Compact Items Table */}
          <div className="bg-white rounded-xl border-2 border-gray-100 overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 px-4 py-3">
              <h3 className="font-bold text-white">Order Items</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Product</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">Qty</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Price</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.items?.map((item: any, idx: number) => (
                    <tr key={idx} className="border-b border-gray-100 hover:bg-violet-50/30 transition-colors">
                      <td className="py-4 px-4 font-medium text-gray-900">{item.product?.name || 'Unknown'}</td>
                      <td className="text-center py-4 px-4 text-gray-600">{item.quantity}</td>
                                          <td className="text-right py-4 px-4 text-gray-600">{getCurrencySymbol()}{item.product?.price?.toFixed(2)}</td>
                    <td className="text-right py-4 px-4 font-bold text-gray-900">{getCurrencySymbol()}{(item.product?.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Compact Total */}
          <div className="flex justify-end">
            <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white rounded-xl p-6 shadow-xl">
              <div className="text-center">
                <div className="text-sm font-semibold opacity-90 mb-1">TOTAL AMOUNT</div>
                <div className="text-3xl font-bold">{getCurrencySymbol()}{formData.total?.toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!showModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div 
        ref={modalRef}
        className={`w-full bg-white rounded-2xl shadow-2xl border-2 border-gray-100 overflow-hidden transition-all duration-300 ${
          isOrderInvoice ? 'max-w-4xl max-h-[90vh]' : 'max-w-2xl max-h-[85vh]'
        }`}
      >
        {/* Professional Header */}
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-xl">
                  {modalType === 'add' ? '➕' : modalType === 'edit' ? '✏️' : '👁️'}
                </span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  {modalType === 'add' ? 'Create New' : modalType === 'edit' ? 'Edit' : 'View Details'} 
                </h2>
                <p className="text-white text-sm font-semibold">
                  {activeTab.charAt(0).toUpperCase() + activeTab.slice(1, -1)} Management
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowModal(false)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all duration-200 hover:rotate-90"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        
        {/* Content */}
        <div className={`overflow-y-auto ${!isViewMode ? 'p-6' : ''}`} style={{maxHeight: isOrderInvoice ? 'calc(90vh - 180px)' : 'calc(85vh - 180px)'}}>
          {activeTab === 'users' && renderUserFields()}
          {activeTab === 'products' && renderProductFields()}
          {activeTab === 'orders' && isViewMode && renderOrderInvoice()}
          {activeTab === 'orders' && !isViewMode && (
            <div className="p-6">
              {renderOrderFields()}
            </div>
          )}
        </div>
        
        {/* Professional Footer */}
        {!isViewMode && (
          <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-violet-50/30 border-t-2 border-gray-100">
            <div className="flex gap-4">
              <button
                onClick={() => { console.log('Saving user with payload:', formData); handleSave(formData); }}
                className="flex-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white py-3 px-6 rounded-xl font-bold hover:from-purple-700 via-pink-700 to-blue-700 transition-all duration-300 shadow-lg hover:shadow-blue-200 transform hover:scale-[1.02]"
              >
                💾 Save Changes
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-white text-purple-700 py-3 px-6 rounded-xl font-bold border-2 border-purple-300 hover:bg-purple-50 hover:border-pink-400 transition-all duration-300 transform hover:scale-[1.02]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Modal;