'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, Package, ShoppingBag, Users, TrendingUp,
  AlertTriangle, Plus, Edit2, Trash2, Search, X, Upload,
  CheckCircle, Clock, Truck, XCircle, LogOut, Star, Eye,
  ChevronDown, Save, Image as ImageIcon, BarChart3, ArrowUp, RefreshCw
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { Product, Order, ProductCategory } from '@/types';
import { AnalyticsDashboard } from './AnalyticsDashboard';

type AdminTab = 'dashboard' | 'orders' | 'products' | 'add-product' | 'analytics';

const CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: 'women-clothing', label: 'Women\'s Clothing' },
  { value: 'men-clothing',   label: 'Men\'s Clothing'   },
  { value: 'shoes',          label: 'Shoes'              },
  { value: 'bags',           label: 'Bags'               },
  { value: 'accessories',    label: 'Accessories'        },
  { value: 'kids',           label: 'Kids'               },
];

export const AdminPanel: React.FC = () => {
  const {
    currentUser, isManagerAuthenticated, deauthenticateAdmin,
    products, updateOrderStatus,
    addCustomProduct, updateProduct, updateProductStock, deleteProduct,
    formatPrice, setActiveTab,
  } = useShop();

  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [orderSearch,   setOrderSearch]   = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [cloudinaryUploading, setCloudinaryUploading] = useState(false);
  const [editUploading, setEditUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // ── Live orders fetched directly from DB ──────────────────────────────────
  const [dbOrders,      setDbOrders]      = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const fetchOrdersFromDB = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('fs_token') : null;
      const res   = await fetch('/api/orders', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data  = await res.json();
      if (data.success && Array.isArray(data.data)) {
        const mapped: Order[] = data.data.map((o: any) => ({
          id:                    o.id,
          flwRef:                o.flw_ref,
          date:                  o.date,
          items:                 typeof o.items    === 'string' ? JSON.parse(o.items)    : o.items    || [],
          customer:              typeof o.customer === 'string' ? JSON.parse(o.customer) : o.customer || {},
          subtotalNGN:           o.subtotal_ngn    || 0,
          discountNGN:           o.discount_ngn    || 0,
          shippingNGN:           o.shipping_ngn    || 0,
          serviceFeeNGN:         o.service_fee_ngn || 0,
          totalNGN:              o.total_ngn       || 0,
          currency:              'NGN' as const,
          fulfillmentType:       o.fulfillment_type || 'delivery',
          status:                o.status          || 'placed',
          paymentMethod:         o.payment_method  || 'flutterwave_card',
          trackingNumber:        o.tracking_number,
          estimatedDeliveryDate: o.estimated_delivery,
          whatsappNumber:        '2348000000000',
          userId:                o.user_id,
        }));
        setDbOrders(mapped);
        setLastRefreshed(new Date());
      }
    } catch (err) {
      console.warn('[AdminPanel] Could not fetch orders from DB:', err);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isManagerAuthenticated) return;
    fetchOrdersFromDB();
  }, [isManagerAuthenticated, fetchOrdersFromDB]);

  useEffect(() => {
    if (!isManagerAuthenticated) return;
    const interval = setInterval(() => fetchOrdersFromDB(), 60_000);
    return () => clearInterval(interval);
  }, [isManagerAuthenticated, fetchOrdersFromDB]);

  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '', category: 'women-clothing', categoryName: 'Women\'s Clothing',
    shortDescription: '', description: '', priceNGN: 0, stockCount: 10,
    inStock: true, rating: 5, reviewCount: 0, colorOptions: [], images: [],
    tags: [], features: [], isBestSeller: false, isNewArrival: true, isFlashDeal: false,
  });

  const orders = dbOrders;

  // Guard — only admin can see this
  if (!isManagerAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-center">
        <div>
          <p className="text-red-500 font-bold text-lg mb-3">Access Denied</p>
          <p className="text-gray-500 text-sm mb-4">You don't have permission to view this page.</p>
          <button onClick={() => setActiveTab('home')} className="bg-[#C0392B] text-white px-6 py-2.5 rounded-full font-bold text-sm hover:bg-[#922B21] transition-colors">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  // ── Stats ────────────────────────────────────────────────────────────────
  const totalRevenue   = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.totalNGN, 0);
  const pendingOrders  = orders.filter(o => o.status === 'placed' || o.status === 'processing').length;
  const lowStock       = products.filter(p => p.stockCount <= 3 && p.inStock).length;
  const totalCustomers = [...new Set(orders.map(o => o.customer.email))].length;

  const stats = [
    { label: 'Total Revenue',  value: formatPrice(totalRevenue),   icon: TrendingUp,  gradient: 'from-[#922B21] to-[#C0392B]', change: '+12%' },
    { label: 'Total Orders',   value: orders.length,               icon: ShoppingBag, gradient: 'from-[#d4860e] to-[#F5A623]', change: '+8%'  },
    { label: 'Products',       value: products.length,             icon: Package,     gradient: 'from-[#be185d] to-[#ec4899]', change: `${lowStock} low stock` },
    { label: 'Customers',      value: totalCustomers,              icon: Users,       gradient: 'from-[#0f766e] to-[#14b8a6]', change: '+5%'  },
  ];

  const orderStatusIcon: Record<string, React.ReactNode> = {
    placed:     <Clock size={14} className="text-blue-500" />,
    processing: <Clock size={14} className="text-amber-500" />,
    shipped:    <Truck size={14} className="text-[#C0392B]" />,
    delivered:  <CheckCircle size={14} className="text-green-500" />,
    cancelled:  <XCircle size={14} className="text-red-500" />,
  };

  const statusColors: Record<string, string> = {
    placed:     'bg-blue-100 text-blue-700',
    processing: 'bg-amber-100 text-amber-700',
    shipped:    'bg-red-100 text-red-700',
    delivered:  'bg-green-100 text-green-700',
    cancelled:  'bg-gray-100 text-gray-700',
  };

  // ── Image upload ─────────────────────────────────────────────────────────
  const uploadFiles = async (
    files: FileList,
    onSuccess: (urls: string[]) => void,
    setLoading: (v: boolean) => void,
  ) => {
    setLoading(true);
    const urls: string[] = [];

    for (const file of Array.from(files)) {
      try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/cloudinary', { method: 'POST', body: fd });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.url) {
            urls.push(data.url);
            continue;
          }
        }
      } catch {}

      await new Promise<void>(resolve => {
        const reader = new FileReader();
        reader.onload = e => {
          if (e.target?.result) urls.push(e.target.result as string);
          resolve();
        };
        reader.onerror = () => resolve();
        reader.readAsDataURL(file);
      });
    }

    onSuccess(urls);
    setLoading(false);
  };

  const handleImageUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    uploadFiles(
      files,
      (urls) => {
        setUploadedImages(prev => [...prev, ...urls]);
        setNewProduct(p => ({ ...p, images: [...(p.images || []), ...urls] }));
      },
      setCloudinaryUploading,
    );
  };

  const handleEditImageUpload = (files: FileList | null) => {
    if (!files || files.length === 0 || !editingProduct) return;
    uploadFiles(
      files,
      (urls) => setEditingProduct(p => p ? { ...p, images: [...p.images, ...urls] } : null),
      setEditUploading,
    );
  };

  const handleAddProduct = () => {
    if (!newProduct.name?.trim() || !newProduct.priceNGN) return;
    const cat = CATEGORIES.find(c => c.value === newProduct.category);
    addCustomProduct({
      ...newProduct,
      categoryName: cat?.label || 'Other',
      colorOptions: newProduct.colorOptions || [],
      images: newProduct.images || [],
      inStock: (newProduct.stockCount || 0) > 0,
      rating: 5,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    } as Omit<Product, 'id'>);
    setNewProduct({
      name: '', category: 'women-clothing', categoryName: 'Women\'s Clothing',
      shortDescription: '', description: '', priceNGN: 0, stockCount: 10,
      inStock: true, rating: 5, reviewCount: 0, colorOptions: [], images: [],
      tags: [], features: [], isBestSeller: false, isNewArrival: true, isFlashDeal: false,
    });
    setUploadedImages([]);
    setAdminTab('products');
  };

  const filteredOrders   = orders.filter(o => !orderSearch || o.id.toLowerCase().includes(orderSearch.toLowerCase()) || o.customer.fullName.toLowerCase().includes(orderSearch.toLowerCase()));
  const filteredProducts = products.filter(p => !productSearch || p.name.toLowerCase().includes(productSearch.toLowerCase()));

  const inpLight = 'w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#C0392B] focus:ring-2 focus:ring-red-100 transition-all bg-white';

  const tabBtns: { key: AdminTab; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard',   label: 'Dashboard',  icon: <LayoutDashboard size={16} /> },
    { key: 'orders',      label: 'Orders',      icon: <ShoppingBag size={16} /> },
    { key: 'products',    label: 'Products',    icon: <Package size={16} /> },
    { key: 'analytics',  label: 'Analytics',   icon: <BarChart3 size={16} /> },
    { key: 'add-product', label: 'Add Product', icon: <Plus size={16} /> },
  ];

  return (
    <div className="min-h-screen -mx-4 sm:-mx-6 lg:-mx-8 px-0">
      {/* ── Admin top bar ── */}
      <div className="bg-gradient-to-r from-[#1A1A1A] via-[#2d0a08] to-[#922B21] text-white px-4 sm:px-6 lg:px-8 py-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#F5A623]/5 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F5A623] to-[#E74C3C] flex items-center justify-center text-white text-xl font-bold font-heading shadow-lg ring-2 ring-[#F5A623]/40">
                F
              </div>
              <div>
                <p className="text-[#F5A623] text-xs font-bold tracking-[3px] uppercase">Admin Portal</p>
                <h1 className="font-heading text-2xl font-black text-white">
                  Folsey <span className="text-[#F5A623]">Limited</span> ✨
                </h1>
              </div>
            </div>
            <p className="text-white/60 text-xs mt-1 pl-[60px]">
              {new Date().toLocaleDateString('en-NG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              {pendingOrders > 0 && (
                <span className="ml-3 bg-amber-500/20 border border-amber-500/40 text-amber-300 px-2 py-0.5 rounded-full text-xs font-bold">
                  {pendingOrders} pending order{pendingOrders > 1 ? 's' : ''}
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchOrdersFromDB}
              disabled={ordersLoading}
              className="flex items-center gap-2 bg-white/10 border border-white/20 text-white/70 hover:bg-white/20 px-3 py-2 rounded-full text-xs font-semibold transition-all"
              title="Refresh orders from database"
            >
              <RefreshCw size={13} className={ordersLoading ? 'animate-spin' : ''} />
              {lastRefreshed ? `Updated ${lastRefreshed.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}` : 'Refresh'}
            </button>
            <button
              onClick={deauthenticateAdmin}
              className="flex items-center gap-2 bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30 px-4 py-2 rounded-full text-sm font-semibold transition-all"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>

        {/* Tab navigation */}
        <div className="relative z-10 flex gap-1 mt-5 overflow-x-auto pb-1 scrollbar-none">
          {tabBtns.map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => setAdminTab(key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all flex-shrink-0 ${
                adminTab === key
                  ? 'bg-[#F5A623] text-[#1A1A1A] shadow-lg shadow-amber-500/30'
                  : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
              }`}
            >
              {icon} {label}
              {key === 'orders' && pendingOrders > 0 && (
                <span className="bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{pendingOrders}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-6 bg-[#F8F9FA] min-h-screen">

        {/* ── DASHBOARD TAB ── */}
        {adminTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map(({ label, value, icon: Icon, gradient, change }) => (
                <div key={label} className={`bg-gradient-to-br ${gradient} rounded-2xl p-5 text-white relative overflow-hidden`}>
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-4 translate-x-4" />
                  <Icon size={22} className="mb-3 opacity-90" />
                  <p className="font-heading text-2xl font-bold">{typeof value === 'number' ? value.toLocaleString() : value}</p>
                  <p className="text-white/70 text-xs mt-0.5">{label}</p>
                  <p className="text-white/60 text-xs mt-2 flex items-center gap-1">
                    <ArrowUp size={10} /> {change}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-red-50 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-red-50 flex items-center justify-between">
                  <h3 className="font-heading font-semibold text-[#1A1A1A] flex items-center gap-2"><BarChart3 size={16} className="text-[#C0392B]" /> Recent Orders</h3>
                  <button onClick={() => setAdminTab('orders')} className="text-xs text-[#C0392B] font-bold hover:underline">View all</button>
                </div>
                <div className="divide-y divide-red-50">
                  {orders.slice(0, 5).map(o => (
                    <div key={o.id} className="px-5 py-3 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-[#C0392B]">{o.id}</p>
                        <p className="text-xs text-gray-500">{o.customer.fullName}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColors[o.status]}`}>
                          {o.status}
                        </span>
                        <span className="text-xs font-bold text-[#1A1A1A]">{formatPrice(o.totalNGN)}</span>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && (
                    <div className="px-5 py-8 text-center text-gray-400 text-sm">No orders yet</div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-red-50 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-red-50 flex items-center justify-between">
                  <h3 className="font-heading font-semibold text-[#1A1A1A] flex items-center gap-2"><AlertTriangle size={16} className="text-amber-500" /> Low Stock Alert</h3>
                  <button onClick={() => setAdminTab('products')} className="text-xs text-[#C0392B] font-bold hover:underline">Manage</button>
                </div>
                <div className="divide-y divide-red-50">
                  {products.filter(p => p.stockCount <= 3).slice(0, 5).map(p => (
                    <div key={p.id} className="px-5 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-red-50 overflow-hidden flex-shrink-0">
                          {p.images[0] ? <img src={p.images[0]} alt="" className="w-full h-full object-cover" loading="lazy" /> : <div className="w-full h-full flex items-center justify-center text-xs">👗</div>}
                        </div>
                        <p className="text-xs font-semibold text-[#1A1A1A] line-clamp-1">{p.name}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.stockCount === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                        {p.stockCount === 0 ? 'Out of stock' : `${p.stockCount} left`}
                      </span>
                    </div>
                  ))}
                  {products.filter(p => p.stockCount <= 3).length === 0 && (
                    <div className="px-5 py-8 text-center text-gray-400 text-sm">All products well stocked ✓</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── ORDERS TAB ── */}
        {adminTab === 'orders' && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-heading text-xl font-bold text-[#1A1A1A] flex items-center gap-2">
                All Orders ({orders.length})
                {ordersLoading && <RefreshCw size={14} className="text-[#C0392B] animate-spin" />}
              </h2>
              <div className="relative w-full sm:w-auto">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="search"
                  placeholder="Search orders..."
                  value={orderSearch}
                  onChange={e => setOrderSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#C0392B] w-full sm:w-56"
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-red-50">
                <ShoppingBag size={48} className="text-red-100 mx-auto mb-3" />
                <p className="text-gray-500">No orders found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-red-50 shadow-sm p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold text-sm text-[#C0392B]">{order.id}</p>
                          <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColors[order.status]}`}>
                            {orderStatusIcon[order.status]} {order.status}
                          </span>
                          <span className="text-xs text-gray-400">{new Date(order.date).toLocaleDateString('en-NG')}</span>
                        </div>
                        <p className="text-sm font-semibold text-[#1A1A1A] mt-1">{order.customer.fullName}</p>
                        <p className="text-xs text-gray-500">{order.customer.email} · {order.customer.phone}</p>
                        <p className="text-xs text-gray-400 mt-1">{order.items.length} item(s) · {order.fulfillmentType}</p>
                      </div>
                      <div className="flex flex-col sm:items-end gap-2">
                        <p className="font-heading font-bold text-lg text-[#C0392B]">{formatPrice(order.totalNGN)}</p>
                        <select
                          value={order.status}
                          onChange={e => updateOrderStatus(order.id, e.target.value as Order['status'])}
                          className="border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-[#C0392B] bg-white cursor-pointer"
                        >
                          <option value="placed">Placed</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <a
                          href={`https://wa.me/${order.customer.phone?.replace(/\D/g,'')}?text=Hi%20${encodeURIComponent(order.customer.fullName)}!%20Your%20Folsey%20Limited%20order%20${order.id}%20is%20now%20${order.status}.`}
                          target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-1 bg-[#25D366] text-white text-xs font-bold px-3 py-1.5 rounded-full hover:bg-[#128C7E] transition-colors"
                        >
                          <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                          Notify Customer
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── PRODUCTS TAB ── */}
        {adminTab === 'products' && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-[#1A1A1A]">Products ({products.length})</h2>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="search"
                    placeholder="Search..."
                    value={productSearch}
                    onChange={e => setProductSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#C0392B] w-44"
                  />
                </div>
                <button onClick={() => setAdminTab('add-product')} className="flex items-center gap-2 bg-[#C0392B] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#922B21] transition-colors">
                  <Plus size={14} /> Add Product
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map(product => (
                <div key={product.id} className="bg-white rounded-2xl border border-red-50 shadow-sm overflow-hidden group hover:shadow-md transition-all">
                  <div className="relative h-40 bg-gradient-to-br from-red-50 to-red-100 overflow-hidden">
                    {product.images[0]
                      ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                      : <div className="w-full h-full flex items-center justify-center text-4xl">👗</div>}
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {product.isBestSeller && <span className="bg-[#C0392B] text-white text-[9px] font-bold px-2 py-0.5 rounded-full">Best Seller</span>}
                      {product.isNewArrival && <span className="bg-[#F5A623] text-[#1A1A1A] text-[9px] font-bold px-2 py-0.5 rounded-full">New</span>}
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] font-bold text-[#F5A623] uppercase tracking-wide mb-1">{product.categoryName}</p>
                    <h3 className="font-heading text-sm font-semibold text-[#1A1A1A] line-clamp-1 mb-2">{product.name}</h3>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-heading font-bold text-[#C0392B]">{formatPrice(product.priceNGN)}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${product.inStock && product.stockCount > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {product.inStock && product.stockCount > 0 ? `${product.stockCount} in stock` : 'Out of stock'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <input
                        type="number"
                        min={0}
                        defaultValue={product.stockCount}
                        onBlur={e => updateProductStock(product.id, parseInt(e.target.value) || 0)}
                        className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-[#C0392B] text-center"
                      />
                      <span className="text-xs text-gray-400">Update stock</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingProduct(product)}
                        className="flex-1 flex items-center justify-center gap-1 bg-red-50 text-[#C0392B] text-xs font-bold py-2 rounded-xl hover:bg-red-100 transition-colors"
                      >
                        <Edit2 size={12} /> Edit
                      </button>
                      <button
                        onClick={() => { if (confirm(`Delete "${product.name}"?`)) deleteProduct(product.id); }}
                        className="flex items-center justify-center gap-1 bg-red-50 text-red-500 text-xs font-bold px-3 py-2 rounded-xl hover:bg-red-100 transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ANALYTICS TAB ── */}
        {adminTab === 'analytics' && (
          <div className="animate-fade-in">
            <AnalyticsDashboard />
          </div>
        )}

        {/* ── ADD PRODUCT TAB ── */}
        {adminTab === 'add-product' && (
          <div className="max-w-3xl space-y-5 animate-fade-in">
            <h2 className="font-heading text-xl font-bold text-[#1A1A1A]">Add New Product</h2>

            <div className="bg-white rounded-2xl border border-red-50 shadow-sm p-6 space-y-5">
              {/* Image upload */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-2 flex items-center gap-1"><ImageIcon size={12} /> Product Images (Cloudinary)</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-red-200 rounded-2xl p-8 text-center cursor-pointer hover:border-[#C0392B] hover:bg-red-50 transition-all"
                >
                  {cloudinaryUploading ? (
                    <div className="flex items-center justify-center gap-2 text-[#C0392B]">
                      <span className="w-5 h-5 border-2 border-[#C0392B] border-t-transparent rounded-full animate-spin" />
                      Uploading to Cloudinary...
                    </div>
                  ) : (
                    <>
                      <Upload size={28} className="text-[#C0392B] mx-auto mb-2" />
                      <p className="text-sm text-gray-600 font-semibold">Click to upload product images</p>
                      <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP — uploads directly to Cloudinary</p>
                    </>
                  )}
                </div>
                <input ref={fileInputRef} type="file" multiple accept="image/*" className="hidden" onChange={e => handleImageUpload(e.target.files)} />
                {uploadedImages.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {uploadedImages.map((url, i) => (
                      <div key={i} className="w-16 h-16 rounded-xl overflow-hidden border-2 border-[#F5A623] relative group">
                        <img src={url} alt="" className="w-full h-full object-cover" />
                        <button
                          onClick={() => { setUploadedImages(p => p.filter((_,j) => j !== i)); setNewProduct(p => ({...p, images: (p.images||[]).filter((_,j) => j !== i)})); }}
                          className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {uploadedImages.length === 0 && (
                  <div className="mt-3">
                    <input
                      type="text"
                      placeholder="Or paste image URL (e.g. Cloudinary URL)"
                      className={inpLight}
                      onBlur={e => { if (e.target.value) { setNewProduct(p => ({...p, images: [...(p.images||[]), e.target.value]})); e.target.value = ''; }}}
                    />
                  </div>
                )}
              </div>

              {/* Basic fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Product Name *</label>
                  <input className={inpLight} placeholder="e.g. Crimson Wrap Dress" value={newProduct.name || ''} onChange={e => setNewProduct(p => ({...p, name: e.target.value}))} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Category *</label>
                  <select className={inpLight} value={newProduct.category} onChange={e => {
                    const cat = CATEGORIES.find(c => c.value === e.target.value);
                    setNewProduct(p => ({...p, category: e.target.value as ProductCategory, categoryName: cat?.label || 'Other'}));
                  }}>
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Short Description</label>
                <input className={inpLight} placeholder="One-line product summary" value={newProduct.shortDescription || ''} onChange={e => setNewProduct(p => ({...p, shortDescription: e.target.value}))} />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Full Description</label>
                <textarea className={`${inpLight} resize-none`} rows={3} placeholder="Detailed description..." value={newProduct.description || ''} onChange={e => setNewProduct(p => ({...p, description: e.target.value}))} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Price (NGN) *</label>
                  <input type="number" className={inpLight} placeholder="0" value={newProduct.priceNGN || ''} onChange={e => setNewProduct(p => ({...p, priceNGN: parseInt(e.target.value) || 0}))} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Original Price (NGN)</label>
                  <input type="number" className={inpLight} placeholder="0 (optional)" value={newProduct.originalPriceNGN || ''} onChange={e => setNewProduct(p => ({...p, originalPriceNGN: parseInt(e.target.value) || undefined}))} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Stock Qty *</label>
                  <input type="number" className={inpLight} placeholder="10" value={newProduct.stockCount || ''} onChange={e => setNewProduct(p => ({...p, stockCount: parseInt(e.target.value) || 0}))} />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">SKU</label>
                <input className={inpLight} placeholder="e.g. FS-WC-010" value={newProduct.sku || ''} onChange={e => setNewProduct(p => ({...p, sku: e.target.value}))} />
              </div>

              {/* Badges */}
              <div>
                <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">Product Badges</p>
                <div className="flex flex-wrap gap-3">
                  {[
                    { key: 'isBestSeller', label: '🏆 Best Seller' },
                    { key: 'isNewArrival', label: '✨ New Arrival' },
                    { key: 'isFlashDeal',  label: '⚡ Flash Deal'  },
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean((newProduct as any)[key])}
                        onChange={e => setNewProduct(p => ({...p, [key]: e.target.checked}))}
                        className="accent-[#C0392B] w-4 h-4"
                      />
                      <span className="text-sm font-semibold text-gray-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Material */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Material</label>
                <input className={inpLight} placeholder="e.g. 100% Cotton" value={newProduct.material || ''} onChange={e => setNewProduct(p => ({...p, material: e.target.value}))} />
              </div>

              {/* Submit */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleAddProduct}
                  disabled={!newProduct.name?.trim() || !newProduct.priceNGN}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#C0392B] hover:bg-[#922B21] disabled:bg-gray-300 text-white font-bold py-3.5 rounded-full transition-all text-sm"
                >
                  <Save size={16} /> Add Product
                </button>
                <button onClick={() => setAdminTab('products')} className="px-6 border border-gray-200 text-gray-600 hover:border-[#C0392B] hover:text-[#C0392B] rounded-full font-semibold text-sm transition-all">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Edit Product Modal ── */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center px-4 py-6" role="dialog">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">

            {/* Header */}
            <div className="bg-gradient-to-r from-[#922B21] to-[#C0392B] px-6 py-4 flex items-center justify-between text-white flex-shrink-0">
              <div>
                <h2 className="font-heading font-bold text-lg">Edit Product</h2>
                <p className="text-white/60 text-xs truncate max-w-xs">{editingProduct.name}</p>
              </div>
              <button onClick={() => setEditingProduct(null)} className="hover:bg-white/20 p-1.5 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">

              {/* Image Management */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-2 flex items-center gap-1">
                  <ImageIcon size={12} /> Product Images
                </label>
                {editingProduct.images.length > 0 && (
                  <div className="flex gap-2 flex-wrap mb-3">
                    {editingProduct.images.map((url, i) => (
                      <div key={i} className="relative group w-20 h-20 rounded-xl overflow-hidden border-2 border-red-100">
                        <img src={url} alt="" className="w-full h-full object-cover" />
                        {i !== 0 && (
                          <button
                            onClick={() => setEditingProduct(p => {
                              if (!p) return null;
                              const imgs = [...p.images];
                              imgs.splice(i, 1);
                              return { ...p, images: [url, ...imgs] };
                            })}
                            title="Set as main image"
                            className="absolute bottom-0 left-0 right-0 bg-[#F5A623]/90 text-[#1A1A1A] text-[9px] font-bold py-0.5 text-center opacity-0 group-hover:opacity-100 transition-all"
                          >
                            Set Main
                          </button>
                        )}
                        {i === 0 && (
                          <div className="absolute bottom-0 left-0 right-0 bg-[#C0392B]/80 text-white text-[9px] font-bold py-0.5 text-center">
                            Main
                          </div>
                        )}
                        <button
                          onClick={() => setEditingProduct(p => p ? { ...p, images: p.images.filter((_, j) => j !== i) } : null)}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600"
                          title="Remove image"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div
                  onClick={() => editFileInputRef.current?.click()}
                  className="border-2 border-dashed border-red-200 rounded-xl p-5 text-center cursor-pointer hover:border-[#C0392B] hover:bg-red-50 transition-all"
                >
                  {editUploading ? (
                    <div className="flex items-center justify-center gap-2 text-[#C0392B] text-sm">
                      <span className="w-4 h-4 border-2 border-[#C0392B] border-t-transparent rounded-full animate-spin" />
                      Uploading to Cloudinary...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                      <Upload size={16} className="text-[#C0392B]" />
                      <span>Upload new images <span className="text-xs text-gray-400">(PNG, JPG, WEBP)</span></span>
                    </div>
                  )}
                </div>
                <input
                  ref={editFileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={e => handleEditImageUpload(e.target.files)}
                />
                <div className="mt-2">
                  <input
                    className={inpLight}
                    placeholder="Or paste a Cloudinary / image URL and press Enter"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        const val = (e.target as HTMLInputElement).value.trim();
                        if (val) {
                          setEditingProduct(p => p ? { ...p, images: [...p.images, val] } : null);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                </div>
              </div>

              {/* Name & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Product Name *</label>
                  <input className={inpLight} value={editingProduct.name} onChange={e => setEditingProduct(p => p ? { ...p, name: e.target.value } : null)} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Category</label>
                  <select className={inpLight} value={editingProduct.category} onChange={e => {
                    const cat = CATEGORIES.find(c => c.value === e.target.value);
                    setEditingProduct(p => p ? { ...p, category: e.target.value as ProductCategory, categoryName: cat?.label || 'Other' } : null);
                  }}>
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </div>

              {/* Price & Stock */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Price (NGN) *</label>
                  <input type="number" className={inpLight} value={editingProduct.priceNGN} onChange={e => setEditingProduct(p => p ? { ...p, priceNGN: parseInt(e.target.value) || 0 } : null)} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Original Price</label>
                  <input type="number" className={inpLight} placeholder="0" value={editingProduct.originalPriceNGN || ''} onChange={e => setEditingProduct(p => p ? { ...p, originalPriceNGN: parseInt(e.target.value) || undefined } : null)} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Stock Qty *</label>
                  <input type="number" className={inpLight} value={editingProduct.stockCount} onChange={e => setEditingProduct(p => p ? { ...p, stockCount: parseInt(e.target.value) || 0, inStock: (parseInt(e.target.value) || 0) > 0 } : null)} />
                </div>
              </div>

              {/* Descriptions */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Short Description</label>
                <input className={inpLight} value={editingProduct.shortDescription} onChange={e => setEditingProduct(p => p ? { ...p, shortDescription: e.target.value } : null)} />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Full Description</label>
                <textarea className={`${inpLight} resize-none`} rows={3} value={editingProduct.description} onChange={e => setEditingProduct(p => p ? { ...p, description: e.target.value } : null)} />
              </div>

              {/* Material & SKU */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Material</label>
                  <input className={inpLight} placeholder="e.g. 100% Cotton" value={editingProduct.material || ''} onChange={e => setEditingProduct(p => p ? { ...p, material: e.target.value } : null)} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">SKU</label>
                  <input className={inpLight} placeholder="e.g. FS-WC-001" value={editingProduct.sku || ''} onChange={e => setEditingProduct(p => p ? { ...p, sku: e.target.value } : null)} />
                </div>
              </div>

              {/* Discount */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Discount %</label>
                <input type="number" className={inpLight} placeholder="0" min={0} max={100} value={editingProduct.flashDiscountPercent || ''} onChange={e => setEditingProduct(p => p ? { ...p, flashDiscountPercent: parseInt(e.target.value) || undefined } : null)} />
              </div>

              {/* Badges */}
              <div>
                <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">Badges</p>
                <div className="flex flex-wrap gap-4">
                  {[
                    { key: 'isBestSeller', label: '🏆 Best Seller' },
                    { key: 'isNewArrival', label: '✨ New Arrival' },
                    { key: 'isFlashDeal',  label: '⚡ Flash Deal'  },
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean((editingProduct as any)[key])}
                        onChange={e => setEditingProduct(p => p ? { ...p, [key]: e.target.checked } : null)}
                        className="accent-[#C0392B] w-4 h-4"
                      />
                      <span className="text-sm text-gray-700 font-medium">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 pb-6 pt-4 border-t border-red-50 flex gap-3 flex-shrink-0">
              <button
                onClick={() => { updateProduct(editingProduct.id, editingProduct); setEditingProduct(null); }}
                className="flex-1 flex items-center justify-center gap-2 bg-[#C0392B] hover:bg-[#922B21] text-white font-bold py-3.5 rounded-full text-sm transition-all hover:shadow-lg hover:shadow-red-200"
              >
                <Save size={15} /> Save All Changes
              </button>
              <button
                onClick={() => setEditingProduct(null)}
                className="px-6 border border-gray-200 rounded-full text-sm font-semibold text-gray-600 hover:border-red-300 hover:text-red-500 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
