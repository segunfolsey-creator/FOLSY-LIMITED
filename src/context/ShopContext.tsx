'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Product, CartItem, Order, UserAccount, Review, AppNotification,
  FilterState, ActiveTab, CustomerInfo, ProductCategory, UserSettings,
} from '@/types';
import { SAMPLE_PRODUCTS } from '@/data/products';

// ─── Context Type ─────────────────────────────────────────────────────────────
type ShopContextType = {
  products: Product[];
  filteredProducts: Product[];
  orders: Order[];
  lastPlacedOrder: Order | null;
  currentUser: UserAccount | null;
  isManagerAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: { fullName: string; email: string; phone?: string }, password: string) => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
  logout: () => void;
  deauthenticateAdmin: () => void;
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedColor?: string, selectedSize?: string) => void;
  removeFromCart: (id: string) => void;
  updateCartQuantity: (id: string, quantity: number) => void;
  cartTotal: number;
  cartCount: number;
  isCartOpen: boolean;
  setIsCartOpen: (v: boolean) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (v: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (v: boolean) => void;
  isNotificationsOpen: boolean;
  setIsNotificationsOpen: (v: boolean) => void;
  notifications: AppNotification[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  clearNotifications: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  selectedProductId: string | null;
  selectedProduct: Product | null;
  selectProduct: (id: string) => void;
  reviews: Review[];
  addReview: (review: Omit<Review, 'id' | 'date' | 'helpfulCount'>) => void;
  isReviewModalOpen: boolean;
  setIsReviewModalOpen: (v: boolean) => void;
  notification: { message: string; type: 'success' | 'info' | 'warning' } | null;
  showToast: (message: string, type?: 'success' | 'info' | 'warning') => void;
  filters: FilterState;
  setFilter: (arg: Partial<FilterState> | ((prev: FilterState) => FilterState) | keyof FilterState, value?: any) => void;
  resetFilters: () => void;
  isFlutterwaveOpen: boolean;
  setIsFlutterwaveOpen: (v: boolean) => void;
  pendingCheckoutOrder: Order | null;
  initiateCheckout: (customer: CustomerInfo, deliveryFee: number, discount: number, fulfillmentType: 'pickup' | 'delivery', serviceFee: number) => void;
  handleFlutterwaveSuccess: (reference: string) => void;
  whatsappNumber: string;
  storeAddress: string;
  updateStoreAddress: (addr: string) => void;
  addCustomProduct: (p: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  updateProductStock: (id: string, stockCount: number, inStock?: boolean) => void;
  deleteProduct: (id: string) => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  formatPrice: (amount: number) => string;
  activeCurrency: 'NGN' | 'USD';
  exchangeRate: number | null;
  exchangeRateLoading: boolean;
  mounted: boolean;
  // ── Settings ──
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (v: boolean) => void;
  updateProfile: (data: { fullName: string; phone?: string }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  // ── Analytics ──
  track: (eventType: string, extras?: {
    tab?: string; productId?: string; productName?: string;
    category?: string; searchQuery?: string; valueNgn?: number; meta?: unknown;
  }) => void;
};

const ShopContext = createContext<ShopContextType | undefined>(undefined);

// ─── localStorage keys ────────────────────────────────────────────────────────
const LS = {
  PRODUCTS:   'fl_products_v2',
  ORDERS:     'fl_orders_v2',
  REVIEWS:    'fl_reviews_v2',
  CART:       'fl_cart_v2',
  WISHLIST:   'fl_wishlist_v2',
  NOTIFS:     'fl_notifs_v2',
  USER:       'fl_user_v2',
  ADMIN:      'fl_admin_v2',
  STORE_ADDR: 'fl_store_addr_v2',
  SETTINGS:   'fl_settings_v2',
};

const DEFAULT_SETTINGS: UserSettings = {
  theme:                'light',
  fontSize:             'normal',
  currency:             'NGN',
  defaultSort:          'featured',
  showOutOfStock:       true,
  notificationsEnabled: true,
  promoAlertsEnabled:   true,
  orderAlertsEnabled:   true,
};

const DEFAULT_FILTERS: FilterState = {
  category: 'all',
  minPriceNGN: 0,
  maxPriceNGN: 500000,
  selectedColors: [],
  inStockOnly: false,
  onSaleOnly: false,
  minRating: 0,
  searchQuery: '',
  sortBy: 'featured',
};

const WELCOME_NOTIF: AppNotification = {
  id: 'welcome',
  title: 'Welcome to Folsey Limited! 🎉',
  message: 'Discover our premium fashion collection. Style. Elevated.',
  type: 'system' as const,
  timestamp: '', // set to real date on the client in hydration useEffect
  read: false,
  linkTab: 'shop' as ActiveTab,
};

function lsGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}

// ── Module-level analytics bridge ────────────────────────────────────────────
// AppShell sets this after mounting useAnalytics. ShopContext reads from it.
// This avoids prop-drilling while keeping the hook co-located with activeTab.
let _analyticsTrack: ((eventType: string, extras?: Record<string, any>) => void) | null = null;
export function setAnalyticsTrack(fn: (eventType: string, extras?: Record<string, any>) => void) {
  _analyticsTrack = fn;
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // ── Start with safe server-side defaults; hydrate from localStorage after mount ──
  const [mounted,     setMounted]     = useState(false);
  const [products,    setProducts]    = useState<Product[]>(SAMPLE_PRODUCTS);
  const [orders,      setOrders]      = useState<Order[]>([]);
  const [reviews,     setReviews]     = useState<Review[]>([]);
  const [cart,        setCart]        = useState<CartItem[]>([]);
  const [wishlist,    setWishlist]    = useState<string[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([WELCOME_NOTIF]);
  const [currentUser,            setCurrentUser]            = useState<UserAccount | null>(null);
  const [isManagerAuthenticated, setIsManagerAuthenticated] = useState<boolean>(false);
  const [storeAddress,           setStoreAddressState]      = useState('Lagos, Nigeria');
  const [settings,               setSettings]               = useState<UserSettings>(DEFAULT_SETTINGS);
  const [isSettingsOpen,         setIsSettingsOpen]         = useState(false);
  const [exchangeRate,           setExchangeRate]           = useState<number | null>(null);
  const [exchangeRateLoading,    setExchangeRateLoading]    = useState(false);

  // ── Flag: true while a login() call is in flight — prevents hydration overwriting it ──
  const loginInProgress = useRef(false);
  // ── Analytics track — delegates to module-level bridge set by AppShell ───────
  const track = (eventType: string, extras?: Record<string, any>) => {
    if (_analyticsTrack) _analyticsTrack(eventType, extras);
  };

  // ── Hydrate from localStorage once mounted on client ─────────────────────────
  useEffect(() => {
    setMounted(true);
    // Skip hydration of auth state if a login just happened
    if (loginInProgress.current) return;
    try {
      const savedProducts = lsGet<Product[]>(LS.PRODUCTS, SAMPLE_PRODUCTS);
      const savedOrders   = lsGet<Order[]>(LS.ORDERS, []);
      const savedReviews  = lsGet<Review[]>(LS.REVIEWS, []);
      const savedCart     = lsGet<CartItem[]>(LS.CART, []);
      const savedWishlist = lsGet<string[]>(LS.WISHLIST, []);
      const savedNotifs   = lsGet<AppNotification[]>(LS.NOTIFS, [WELCOME_NOTIF]);
      const savedUser     = lsGet<UserAccount | null>(LS.USER, null);
      const savedAdmin    = localStorage.getItem(LS.ADMIN) === 'true';
      const savedAddr     = localStorage.getItem(LS.STORE_ADDR) || 'Lagos, Nigeria';
      const savedSettings = lsGet<UserSettings>(LS.SETTINGS, DEFAULT_SETTINGS);

      setProducts(savedProducts);
      setOrders(savedOrders);
      setReviews(savedReviews);
      setCart(savedCart);
      setWishlist(savedWishlist);
      // Patch welcome notif timestamp now that we are on the client
      const patchedNotifs = savedNotifs.map((n: AppNotification) =>
        n.id === 'welcome' && !n.timestamp
          ? { ...n, timestamp: new Date().toLocaleDateString() }
          : n
      );
      setNotifications(patchedNotifs);
      setCurrentUser(savedUser);
      setIsManagerAuthenticated(savedAdmin);
      setStoreAddressState(savedAddr);
      setSettings(savedSettings);
      // Sync filters with saved settings so they are consistent on first render
      _setFilters(prev => ({
        ...prev,
        sortBy:      savedSettings.defaultSort,
        inStockOnly: !savedSettings.showOutOfStock,
      }));
    } catch {}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Fetch products from DB on mount — single source of truth for all devices ─
  // This ensures the admin's product additions/edits are visible everywhere instantly
  useEffect(() => {
    if (!mounted) return;
    const fetchProductsFromDB = async () => {
      try {
        const res  = await fetch('/api/products');
        const data = await res.json();
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          // Map DB snake_case columns to Product interface camelCase
          const mapped: Product[] = data.data.map((p: any) => ({
            id:                   p.id,
            name:                 p.name,
            category:             p.category             as ProductCategory,
            categoryName:         p.category_name,
            description:          p.description          || '',
            shortDescription:     p.short_description    || '',
            priceNGN:             Number(p.price_ngn)    || 0,
            priceUSD:             p.price_usd            ? Number(p.price_usd) : undefined,
            originalPriceNGN:     p.original_price_ngn   ? Number(p.original_price_ngn) : undefined,
            images:               Array.isArray(p.images) ? p.images : [],
            cloudinaryPublicIds:  Array.isArray(p.cloudinary_public_ids) ? p.cloudinary_public_ids : [],
            inStock:              p.in_stock             ?? true,
            stockCount:           Number(p.stock_count)  || 0,
            colorOptions:         Array.isArray(p.color_options) ? p.color_options : [],
            sizeOptions:          Array.isArray(p.size_options)  ? p.size_options  : [],
            tags:                 Array.isArray(p.tags)           ? p.tags          : [],
            features:             Array.isArray(p.features)       ? p.features      : [],
            rating:               Number(p.rating)       || 5,
            reviewCount:          Number(p.review_count) || 0,
            isBestSeller:         p.is_best_seller       || false,
            isNewArrival:         p.is_new_arrival       || false,
            isFlashDeal:          p.is_flash_deal        || false,
            flashDiscountPercent: p.flash_discount_pct   ? Number(p.flash_discount_pct) : undefined,
            material:             p.material             || undefined,
            careInstructions:     p.care_instructions    || undefined,
            sku:                  p.sku                  || undefined,
            author:               p.author               || undefined,
            pages:                p.pages                ? Number(p.pages) : undefined,
            createdAt:            p.created_at           || undefined,
          }));
          setProducts(mapped);
          // Also sync to localStorage so offline works
          try { localStorage.setItem(LS.PRODUCTS, JSON.stringify(mapped)); } catch {}
        }
      } catch (err) {
        // DB unavailable — keep localStorage products (already set above)
        console.warn('[ShopContext] Could not fetch products from DB:', err);
      }
    };
    fetchProductsFromDB();
  }, [mounted]); // eslint-disable-line react-hooks/exhaustive-deps

  const [lastPlacedOrder,     setLastPlacedOrder]     = useState<Order | null>(null);
  const [isCartOpen,          setIsCartOpen]          = useState(false);
  const [activeTab,           setActiveTab]           = useState<ActiveTab>('home');
  const [isSearchOpen,        setIsSearchOpen]        = useState(false);
  const [isAuthModalOpen,     setIsAuthModalOpen]     = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [selectedProductId,   setSelectedProductId]   = useState<string | null>(null);
  const [isReviewModalOpen,   setIsReviewModalOpen]   = useState(false);
  const [isFlutterwaveOpen,   setIsFlutterwaveOpen]   = useState(false);
  const [pendingCheckoutOrder, setPendingCheckoutOrder] = useState<Order | null>(null);
  const [filters,             _setFilters]            = useState<FilterState>(DEFAULT_FILTERS);
  const [notification,        setNotification]        = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Persist to localStorage ───────────────────────────────────────────────────
  useEffect(() => { if (mounted) try { localStorage.setItem(LS.PRODUCTS, JSON.stringify(products)); } catch {} }, [products, mounted]);
  useEffect(() => { if (mounted) try { localStorage.setItem(LS.ORDERS,   JSON.stringify(orders));   } catch {} }, [orders, mounted]);
  useEffect(() => { if (mounted) try { localStorage.setItem(LS.REVIEWS,  JSON.stringify(reviews));  } catch {} }, [reviews, mounted]);
  useEffect(() => { if (mounted) try { localStorage.setItem(LS.CART,     JSON.stringify(cart));     } catch {} }, [cart, mounted]);
  useEffect(() => { if (mounted) try { localStorage.setItem(LS.WISHLIST, JSON.stringify(wishlist)); } catch {} }, [wishlist, mounted]);
  useEffect(() => { if (mounted) try { localStorage.setItem(LS.NOTIFS,   JSON.stringify(notifications)); } catch {} }, [notifications, mounted]);
  useEffect(() => { if (mounted) try { localStorage.setItem(LS.USER,     JSON.stringify(currentUser)); } catch {} }, [currentUser, mounted]);
  useEffect(() => { if (mounted) localStorage.setItem(LS.ADMIN, isManagerAuthenticated ? 'true' : 'false'); }, [isManagerAuthenticated, mounted]);
  useEffect(() => { if (mounted) try { localStorage.setItem(LS.SETTINGS, JSON.stringify(settings)); } catch {} }, [settings, mounted]);

  // ── Apply theme to <html> element — with system preference listener ─────────
  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    const mq   = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const isDark = settings.theme === 'dark' || (settings.theme === 'system' && mq.matches);
      root.classList.toggle('dark', isDark);
    };
    apply();
    // Listen for OS theme changes when in system mode
    if (settings.theme === 'system') {
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [settings.theme, mounted]);

  // ── Apply font size to <html> element ────────────────────────────────────────
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.style.fontSize = settings.fontSize === 'large' ? '18px' : '16px';
  }, [settings.fontSize, mounted]);

  // ── Fetch live exchange rate on mount (and whenever currency switches to USD) ─
  useEffect(() => {
    if (!mounted) return;
    if (settings.currency === 'NGN' && exchangeRate !== null) return; // already have it, no need to refetch just for NGN

    const fetchRate = async () => {
      setExchangeRateLoading(true);
      try {
        const res  = await fetch('/api/exchange-rate');
        const data = await res.json();
        if (data.rate) setExchangeRate(data.rate);
      } catch {
        // Silently fall back — formatPrice will use NGN if rate is null
      } finally {
        setExchangeRateLoading(false);
      }
    };

    fetchRate();
  }, [mounted, settings.currency]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Toast ─────────────────────────────────────────────────────────────────────
  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    if (!settings.notificationsEnabled) return;
    setNotification({ message, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setNotification(null), 3500);
  };

  // ── Computed ──────────────────────────────────────────────────────────────────
  const cartTotal  = useMemo(() => cart.reduce((s, i) => s + i.product.priceNGN * i.quantity, 0), [cart]);
  const cartCount  = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);
  const unreadNotificationsCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);
  const selectedProduct = useMemo(() => products.find(p => p.id === selectedProductId) ?? null, [products, selectedProductId]);

  const filteredProducts = useMemo(() => {
    let items = [...products];
    const q = filters.searchQuery.trim().toLowerCase();
    if (filters.category !== 'all') items = items.filter(p => p.category === filters.category);
    if (filters.onSaleOnly)         items = items.filter(p => Boolean(p.isFlashDeal || p.flashDiscountPercent));
    if (filters.inStockOnly)        items = items.filter(p => p.inStock && p.stockCount > 0);
    if (filters.minRating > 0)      items = items.filter(p => p.rating >= filters.minRating);
    if (filters.selectedColors.length > 0) {
      const sel = new Set(filters.selectedColors);
      items = items.filter(p => p.colorOptions.some(c => sel.has(c.name)));
    }
    if (q) {
      items = items.filter(p =>
        [p.name, p.categoryName, p.description, p.shortDescription, ...(p.tags || [])].join(' ').toLowerCase().includes(q)
      );
    }
    items = items.filter(p => p.priceNGN <= filters.maxPriceNGN);
    switch (filters.sortBy) {
      case 'price-low':  items.sort((a, b) => a.priceNGN - b.priceNGN); break;
      case 'price-high': items.sort((a, b) => b.priceNGN - a.priceNGN); break;
      case 'rating':     items.sort((a, b) => b.rating - a.rating); break;
      case 'newest':     items.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0)); break;
      default:
        items.sort((a, b) => {
          const s = (p: Product) => (p.isBestSeller ? 3 : 0) + (p.isFlashDeal ? 2 : 0) + (p.isNewArrival ? 1 : 0);
          return s(b) - s(a) || b.rating - a.rating;
        });
    }
    return items;
  }, [products, filters]);

  // ── Auth — wired to /api/auth ─────────────────────────────────────────────────
  const login = async (email: string, password: string) => {
    if (!email || !password) throw new Error('Email and password are required.');

    // Mark that a real login is happening so hydration won't overwrite the result
    loginInProgress.current = true;

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Invalid email or password.');
      }

      const user: UserAccount = {
        id:           data.user.id,
        fullName:     data.user.fullName,
        email:        data.user.email,
        rewardPoints: data.user.rewardPoints ?? 0,
        isAdmin:      data.user.isAdmin ?? false,
        createdAt:    new Date().toISOString(),
      };

      const isAdminUser = data.user.isAdmin === true;

      // Wipe any previous session first, then write the new one atomically
      try {
        localStorage.removeItem(LS.USER);
        localStorage.removeItem(LS.ADMIN);
        localStorage.removeItem('fl_token');
        localStorage.setItem(LS.USER,  JSON.stringify(user));
        localStorage.setItem(LS.ADMIN, isAdminUser ? 'true' : 'false');
        if (data.token) localStorage.setItem('fl_token', data.token);
      } catch {}

      // Set all auth state in one batch — React 18 batches these automatically
      setCurrentUser(user);
      setIsManagerAuthenticated(isAdminUser);
      setIsAuthModalOpen(false);

      if (isAdminUser) {
        setActiveTab('admin');
        showToast('Welcome back, Admin! ✨', 'success');
      } else {
        showToast('Signed in successfully!', 'success');
      }
    } finally {
      setTimeout(() => { loginInProgress.current = false; }, 500);
    }
  };

  const signup = async (data: { fullName: string; email: string; phone?: string }, password: string) => {
    if (!data.email || !password) throw new Error('Email and password are required.');

    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'signup', ...data, password }),
    });

    const result = await res.json();
    if (!res.ok || !result.success) {
      throw new Error(result.error || 'Failed to create account.');
    }

    const newUser: UserAccount = {
      id:           result.user.id,
      fullName:     result.user.fullName,
      email:        result.user.email,
      phone:        data.phone,
      rewardPoints: result.user.rewardPoints ?? 50,
      createdAt:    new Date().toISOString(),
    };

    try {
      localStorage.setItem(LS.USER,  JSON.stringify(newUser));
      localStorage.setItem(LS.ADMIN, 'false');
      if (result.token) localStorage.setItem('fl_token', result.token);
    } catch {}

    setCurrentUser(newUser);
    setIsAuthModalOpen(false);
    showToast('Account created! Welcome to Folsey Limited 🎉 (+50 reward points)', 'success');
  };

  const loginWithGoogle = async (credential: string) => {
    loginInProgress.current = true;
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'google', credential }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Google sign-in failed.');
      }

      const user: UserAccount = {
        id:           data.user.id,
        fullName:     data.user.fullName,
        email:        data.user.email,
        rewardPoints: data.user.rewardPoints ?? 50,
        isAdmin:      false,
        createdAt:    new Date().toISOString(),
      };

      try {
        localStorage.removeItem(LS.USER);
        localStorage.removeItem(LS.ADMIN);
        localStorage.removeItem('fl_token');
        localStorage.setItem(LS.USER,  JSON.stringify(user));
        localStorage.setItem(LS.ADMIN, 'false');
        if (data.token) localStorage.setItem('fl_token', data.token);
      } catch {}

      setCurrentUser(user);
      setIsManagerAuthenticated(false);
      setIsAuthModalOpen(false);
      showToast(`Welcome, ${user.fullName}! 🎉`, 'success');
    } finally {
      setTimeout(() => { loginInProgress.current = false; }, 500);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setIsManagerAuthenticated(false);
    try {
      localStorage.removeItem(LS.USER);
      localStorage.setItem(LS.ADMIN, 'false');
      localStorage.removeItem('fl_token');
    } catch {}
    showToast('Signed out successfully', 'info');
  };

  const deauthenticateAdmin = () => {
    setIsManagerAuthenticated(false);
    setCurrentUser(null);
    try {
      localStorage.removeItem(LS.USER);
      localStorage.setItem(LS.ADMIN, 'false');
      localStorage.removeItem('fl_token');
    } catch {}
    showToast('Admin signed out', 'info');
  };

  // ── Cart ──────────────────────────────────────────────────────────────────────
  const addToCart = (product: Product, quantity = 1, selectedColor?: string, selectedSize?: string) => {
    const id = `${product.id}-${selectedColor ?? 'default'}-${selectedSize ?? 'onesize'}`;
    setCart(prev => {
      const exists = prev.find(i => i.id === id);
      if (exists) return prev.map(i => i.id === id ? { ...i, quantity: i.quantity + quantity } : i);
      return [{ id, product, quantity, selectedColor, selectedSize }, ...prev];
    });
    showToast(`${product.name} added to cart 🛍️`, 'success');
    // Track silently
    track('add_to_cart', { productId: product.id, productName: product.name, category: product.category, valueNgn: product.priceNGN });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
    showToast('Removed from cart', 'info');
  };

  const updateCartQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) { removeFromCart(id); return; }
    setCart(prev => prev.map(i => i.id === id ? { ...i, quantity } : i));
  };

  // ── Wishlist ──────────────────────────────────────────────────────────────────
  const toggleWishlist = (productId: string) => {
    const adding = !wishlist.includes(productId);
    setWishlist(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [productId, ...prev]
    );
    showToast(wishlist.includes(productId) ? 'Removed from wishlist' : 'Added to wishlist ♥', 'info');
    if (adding) {
      const p = products.find(prod => prod.id === productId);
      track('wishlist', { productId, productName: p?.name, category: p?.category });
    }
  };
  const isInWishlist = (productId: string) => wishlist.includes(productId);

  // ── Notifications ─────────────────────────────────────────────────────────────
  const markNotificationAsRead   = (id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  const markAllNotificationsAsRead = ()           => setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  const clearNotifications         = ()           => setNotifications([]);

  // ── Reviews ───────────────────────────────────────────────────────────────────
  const addReview = (review: Omit<Review, 'id' | 'date' | 'helpfulCount'>) => {
    const newReview: Review = { ...review, id: `rev-${Date.now()}`, date: new Date().toISOString(), helpfulCount: 0 };
    setReviews(prev => {
      const all = [newReview, ...prev];
      setProducts(prods => prods.map(p => {
        if (p.id !== review.productId) return p;
        const pRevs = all.filter(r => r.productId === p.id);
        return { ...p, rating: parseFloat((pRevs.reduce((s, r) => s + r.rating, 0) / pRevs.length).toFixed(1)), reviewCount: pRevs.length };
      }));
      return all;
    });
    showToast('Review submitted, thank you! ✨', 'success');
    setIsReviewModalOpen(false);

    // Persist to Neon DB in background — non-blocking
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('fl_token') : null;
      fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          id:               newReview.id,
          productId:        newReview.productId,
          userName:         newReview.userName,
          rating:           newReview.rating,
          title:            newReview.title,
          comment:          newReview.comment,
          verifiedPurchase: newReview.verifiedPurchase ?? false,
        }),
      }).catch(err => console.warn('Could not save review to DB:', err));

      // Notify admin about the new review (non-blocking)
      const reviewedProduct = products.find(p => p.id === review.productId);
      const internalSecret  = process.env.NEXT_PUBLIC_INTERNAL_API_SECRET || '';
      fetch('/api/notify', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', 'x-internal-secret': internalSecret },
        body: JSON.stringify({
          type: 'review',
          data: {
            productName: reviewedProduct?.name || review.productId,
            userName:    newReview.userName,
            rating:      newReview.rating,
            title:       newReview.title,
            comment:     newReview.comment,
          },
        }),
      }).catch(() => {});

      fetch('/api/email', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', 'x-internal-secret': internalSecret },
        body: JSON.stringify({
          type: 'review',
          data: {
            productName: reviewedProduct?.name || review.productId,
            userName:    newReview.userName,
            rating:      newReview.rating,
            title:       newReview.title,
            comment:     newReview.comment,
          },
        }),
      }).catch(() => {});
    } catch (err) {
      console.warn('Could not save review to DB:', err);
    }
  };

  // ── Filters ───────────────────────────────────────────────────────────────────
  const setFilter = (arg: Partial<FilterState> | ((prev: FilterState) => FilterState) | keyof FilterState, value?: any) => {
    if (typeof arg === 'function') { _setFilters(arg as (p: FilterState) => FilterState); return; }
    if (typeof arg === 'string') {
      _setFilters(prev => ({ ...prev, [arg]: value }));
      // Track search queries silently
      if (arg === 'searchQuery' && typeof value === 'string' && value.trim().length > 1) {
        track('search', { searchQuery: value.trim() });
      }
      return;
    }
    if ((arg as Partial<FilterState>).searchQuery && typeof (arg as any).searchQuery === 'string') {
      const q = (arg as any).searchQuery.trim();
      if (q.length > 1) track('search', { searchQuery: q });
    }
    _setFilters(prev => ({ ...prev, ...(arg as Partial<FilterState>) }));
  };
  const resetFilters = () => _setFilters({ ...DEFAULT_FILTERS, sortBy: settings.defaultSort, inStockOnly: !settings.showOutOfStock });

  const selectProduct = (id: string) => {
    setSelectedProductId(id);
    setActiveTab('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Track product view silently
    const p = products.find(prod => prod.id === id);
    if (p) track('product_view', { productId: p.id, productName: p.name, category: p.category, valueNgn: p.priceNGN });
  };

  // ── Helper: get stored JWT for authenticated API calls ───────────────────────
  const getAuthHeaders = (): Record<string, string> => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('fl_token') : null;
      return token
        ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
        : { 'Content-Type': 'application/json' };
    } catch {
      return { 'Content-Type': 'application/json' };
    }
  };

  // ── Helper: fetch latest products from DB and update state ───────────────────
  const refreshProductsFromDB = async () => {
    try {
      const res  = await fetch('/api/products');
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        const mapped: Product[] = data.data.map((p: any) => ({
          id:                   p.id,
          name:                 p.name,
          category:             p.category             as ProductCategory,
          categoryName:         p.category_name,
          description:          p.description          || '',
          shortDescription:     p.short_description    || '',
          priceNGN:             Number(p.price_ngn)    || 0,
          priceUSD:             p.price_usd            ? Number(p.price_usd) : undefined,
          originalPriceNGN:     p.original_price_ngn   ? Number(p.original_price_ngn) : undefined,
          images:               Array.isArray(p.images) ? p.images : [],
          cloudinaryPublicIds:  Array.isArray(p.cloudinary_public_ids) ? p.cloudinary_public_ids : [],
          inStock:              p.in_stock             ?? true,
          stockCount:           Number(p.stock_count)  || 0,
          colorOptions:         Array.isArray(p.color_options) ? p.color_options : [],
          sizeOptions:          Array.isArray(p.size_options)  ? p.size_options  : [],
          tags:                 Array.isArray(p.tags)           ? p.tags          : [],
          features:             Array.isArray(p.features)       ? p.features      : [],
          rating:               Number(p.rating)       || 5,
          reviewCount:          Number(p.review_count) || 0,
          isBestSeller:         p.is_best_seller       || false,
          isNewArrival:         p.is_new_arrival       || false,
          isFlashDeal:          p.is_flash_deal        || false,
          flashDiscountPercent: p.flash_discount_pct   ? Number(p.flash_discount_pct) : undefined,
          material:             p.material             || undefined,
          careInstructions:     p.care_instructions    || undefined,
          sku:                  p.sku                  || undefined,
          author:               p.author               || undefined,
          pages:                p.pages                ? Number(p.pages) : undefined,
          createdAt:            p.created_at           || undefined,
        }));
        setProducts(mapped);
        try { localStorage.setItem(LS.PRODUCTS, JSON.stringify(mapped)); } catch {}
      }
    } catch (err) {
      console.warn('[ShopContext] Could not refresh products from DB:', err);
    }
  };

  // ── Admin product ops — also sync to Neon DB ──────────────────────────────────
  const addCustomProduct = async (p: Omit<Product, 'id'>) => {
    const newP: Product = { ...p, id: `fl-${Date.now()}` };
    setProducts(prev => [newP, ...prev]);
    showToast('Product added ✓', 'success');
    try {
      await fetch('/api/products', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newP),
      });
      // Re-fetch from DB so all devices see the new product
      await refreshProductsFromDB();
    } catch (err) {
      console.warn('Could not save product to DB:', err);
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    showToast('Product updated ✓', 'success');
    try {
      await fetch('/api/products', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ id, ...updates }),
      });
      await refreshProductsFromDB();
    } catch (err) {
      console.warn('Could not update product in DB:', err);
    }
  };

  const updateProductStock = async (id: string, stockCount: number, inStock?: boolean) => {
    setProducts(prev => prev.map(p =>
      p.id === id ? { ...p, stockCount, inStock: inStock ?? stockCount > 0 } : p
    ));
    showToast('Stock updated ✓', 'info');
    try {
      await fetch('/api/products', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ id, stockCount, inStock: inStock ?? stockCount > 0 }),
      });
      await refreshProductsFromDB();
    } catch (err) {
      console.warn('Could not update stock in DB:', err);
    }
  };

  const deleteProduct = async (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setCart(prev => prev.filter(i => i.product.id !== id));
    setWishlist(prev => prev.filter(pid => pid !== id));
    if (selectedProductId === id) setSelectedProductId(null);
    showToast('Product deleted', 'info');
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('fl_token') : null;
      await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      await refreshProductsFromDB();
    } catch (err) {
      console.warn('Could not delete product from DB:', err);
    }
  };

  const updateOrderStatus = async (id: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    showToast(`Order updated → ${status}`, 'success');
    try {
      await fetch('/api/orders', {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ id, status }),
      });
    } catch (err) {
      console.warn('Could not update order status in DB:', err);
    }
  };

  const updateStoreAddress = (addr: string) => {
    setStoreAddressState(addr);
    try { localStorage.setItem(LS.STORE_ADDR, addr); } catch {}
    showToast('Store address updated', 'success');
  };

  // ── Checkout / Flutterwave ────────────────────────────────────────────────────
  const initiateCheckout = async (
    customer: CustomerInfo,
    deliveryFee: number,
    discount: number,
    fulfillmentType: 'pickup' | 'delivery',
    serviceFee: number,
  ) => {
    if (cart.length === 0) { showToast('Your cart is empty', 'warning'); return; }

    const subtotal = cart.reduce((s, i) => s + i.product.priceNGN * i.quantity, 0);
    const total    = subtotal - discount + deliveryFee + serviceFee;

    const order: Order = {
      id: `FL-${Date.now()}`,
      date: new Date().toISOString(),
      items: [...cart],
      customer,
      subtotalNGN:    subtotal,
      discountNGN:    discount,
      shippingNGN:    deliveryFee,
      serviceFeeNGN:  serviceFee,
      totalNGN:       total,
      totalUSD:       exchangeRate ? parseFloat((total * exchangeRate).toFixed(2)) : undefined,
      currency:       'NGN',
      fulfillmentType,
      status:         'placed',
      paymentMethod:  'flutterwave_card',
      trackingNumber: `FL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      estimatedDeliveryDate: new Date(Date.now() + 3 * 86_400_000).toISOString(),
      whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '2348000000000',
      userId:         currentUser?.id,
    };

    // Save to local state immediately so UI is responsive
    setOrders(prev => [order, ...prev]);
    setLastPlacedOrder(order);
    setPendingCheckoutOrder(order);
    setCart([]);
    setIsFlutterwaveOpen(true);
    showToast('Almost there! Complete your payment 🎉', 'success');

    // Persist to Neon DB in background — non-blocking
    try {
      await fetch('/api/orders', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(order),
      });
    } catch (err) {
      console.warn('Could not save order to DB:', err);
    }
  };

  const handleFlutterwaveSuccess = async (reference: string) => {
    if (!pendingCheckoutOrder) return;
    const confirmed = { ...pendingCheckoutOrder, flwRef: reference, status: 'processing' as const };
    setOrders(prev => prev.map(o => o.id === confirmed.id ? confirmed : o));
    setLastPlacedOrder(confirmed);
    setIsFlutterwaveOpen(false);
    setPendingCheckoutOrder(null);
    setActiveTab('order-confirmation');
    // Only push notification if order alerts are enabled
    if (settings.notificationsEnabled && settings.orderAlertsEnabled) {
      setNotifications(prev => [{
        id: `order-${Date.now()}`,
        title: 'Order Confirmed! 🎊',
        message: `Your order ${confirmed.id} is being processed. We'll contact you via WhatsApp.`,
        type: 'order' as const,
        timestamp: new Date().toLocaleDateString(),
        read: false,
        linkTab: 'account' as ActiveTab,
      }, ...prev]);
    }
    showToast('Payment confirmed! Order placed 🎊', 'success');
    // Track purchase silently — one event per item
    confirmed.items.forEach(item => {
      track('purchase', {
        productId:   item.product.id,
        productName: item.product.name,
        category:    item.product.category,
        valueNgn:    item.product.priceNGN * item.quantity,
        meta:        { quantity: item.quantity, orderId: confirmed.id },
      });
    });

    // Update the order in Neon DB with the Flutterwave reference and new status
    try {
      await fetch('/api/orders', {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ id: confirmed.id, status: 'processing', flwRef: reference }),
      });
    } catch (err) {
      console.warn('Could not update order in DB after payment:', err);
    }

    // Client-side fallback: fire admin notifications in case webhook hasn't fired yet
    // The webhook is the primary channel — this is a safety net only
    try {
      const baseUrl        = process.env.NEXT_PUBLIC_APP_URL || '';
      const internalSecret = process.env.NEXT_PUBLIC_INTERNAL_API_SECRET || '';
      Promise.allSettled([
        fetch(`${baseUrl}/api/notify`, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json', 'x-internal-secret': internalSecret },
          body:    JSON.stringify({ type: 'order', data: confirmed }),
        }),
        fetch(`${baseUrl}/api/email`, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json', 'x-internal-secret': internalSecret },
          body:    JSON.stringify({ type: 'order', data: confirmed }),
        }),
      ]);
    } catch { /* silently ignore — non-critical */ }
  };

  // ── Settings ──────────────────────────────────────────────────────────────────
  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...patch }));
  };

  // ── Account management ────────────────────────────────────────────────────────
  const updateProfile = async (data: { fullName: string; phone?: string }) => {
    if (!currentUser) throw new Error('Not logged in');
    if (!data.fullName.trim()) throw new Error('Full name is required');
    const updated: UserAccount = { ...currentUser, fullName: data.fullName.trim(), phone: data.phone };
    setCurrentUser(updated);
    try { localStorage.setItem(LS.USER, JSON.stringify(updated)); } catch {}
    // Persist to DB in background — non-blocking
    try {
      const token = localStorage.getItem('fl_token');
      await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ action: 'update-profile', email: currentUser.email, fullName: data.fullName.trim(), phone: data.phone }),
      });
    } catch { /* silently continue — state already updated locally */ }
    showToast('Profile updated ✓', 'success');
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!currentUser) throw new Error('Not logged in');
    if (newPassword.length < 6) throw new Error('New password must be at least 6 characters');
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'change-password', email: currentUser.email, password: currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || 'Could not update password');
    showToast('Password changed successfully ✓', 'success');
  };

  const deleteAccount = async () => {
    if (!currentUser) throw new Error('Not logged in');
    // Call server to delete from DB (best effort — don't block on failure)
    try {
      await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-account', email: currentUser.email }),
      });
    } catch { /* silently continue */ }
    // Clear ALL local state
    setCurrentUser(null);
    setIsManagerAuthenticated(false);
    setCart([]);
    setWishlist([]);
    setOrders([]);
    setNotifications([WELCOME_NOTIF]);
    setSettings(DEFAULT_SETTINGS);
    // Clear ALL localStorage keys
    try {
      Object.values(LS).forEach(key => localStorage.removeItem(key));
      localStorage.removeItem('fl_token');
    } catch {}
    showToast('Account deleted. Sorry to see you go 👋', 'info');
  };

  // ── Currency-aware price formatter ───────────────────────────────────────────
  const activeCurrency = settings.currency;

  const formatPrice = (amountNGN: number): string => {
    if (activeCurrency === 'USD' && exchangeRate !== null) {
      const usd = amountNGN * exchangeRate;
      return `$${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `₦${amountNGN.toLocaleString('en-NG')}`;
  };

  const value: ShopContextType = {
    products, filteredProducts, orders, lastPlacedOrder,
    currentUser, isManagerAuthenticated,
    login, signup, loginWithGoogle, logout, deauthenticateAdmin,
    cart, addToCart, removeFromCart, updateCartQuantity, cartTotal, cartCount,
    isCartOpen, setIsCartOpen, activeTab, setActiveTab,
    isSearchOpen, setIsSearchOpen, isAuthModalOpen, setIsAuthModalOpen,
    isNotificationsOpen, setIsNotificationsOpen,
    notifications, unreadNotificationsCount,
    markNotificationAsRead, markAllNotificationsAsRead, clearNotifications,
    wishlist, toggleWishlist, isInWishlist,
    selectedProductId, selectedProduct, selectProduct,
    reviews, addReview, isReviewModalOpen, setIsReviewModalOpen,
    notification, showToast,
    filters, setFilter, resetFilters,
    isFlutterwaveOpen, setIsFlutterwaveOpen,
    pendingCheckoutOrder, initiateCheckout, handleFlutterwaveSuccess,
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '2348000000000',
    storeAddress, updateStoreAddress,
    addCustomProduct, updateProduct, updateProductStock, deleteProduct, updateOrderStatus,
    formatPrice, activeCurrency, exchangeRate, exchangeRateLoading,
    mounted,
    settings, updateSettings, isSettingsOpen, setIsSettingsOpen,
    updateProfile, changePassword, deleteAccount,
    track,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export const useShop = () => {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used within ShopProvider');
  return ctx;
};
