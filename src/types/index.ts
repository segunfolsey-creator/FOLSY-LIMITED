export type ProductCategory =
  | 'all'
  | 'women-clothing'
  | 'men-clothing'
  | 'shoes'
  | 'bags'
  | 'accessories'
  | 'kids';

export type ActiveTab =
  | 'home' | 'shop' | 'product-detail' | 'checkout'
  | 'order-confirmation' | 'account' | 'wishlist'
  | 'admin' | 'about' | 'contact' | 'privacy-policy';

export type OrderStatus = 'placed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface ColorOption { name: string; hex: string; }
export interface SizeOption  { label: string; available: boolean; }

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  categoryName: string;
  description: string;
  shortDescription: string;
  priceNGN: number;
  priceUSD?: number;
  originalPriceNGN?: number;
  images: string[];
  cloudinaryPublicIds?: string[];
  inStock: boolean;
  stockCount: number;
  colorOptions: ColorOption[];
  sizeOptions?: SizeOption[];
  tags?: string[];
  features?: string[];
  rating: number;
  reviewCount: number;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isFlashDeal?: boolean;
  flashDiscountPercent?: number;
  weight?: string;
  material?: string;
  careInstructions?: string;
  sku?: string;
  variants?: string[];
  createdAt?: string;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export interface CustomerInfo {
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
  notes?: string;
}

export interface Order {
  id: string;
  flwRef?: string;
  date: string;
  items: CartItem[];
  customer: CustomerInfo;
  subtotalNGN: number;
  discountNGN: number;
  shippingNGN: number;
  serviceFeeNGN: number;
  totalNGN: number;
  totalUSD?: number;
  currency: 'NGN';
  fulfillmentType: 'pickup' | 'delivery';
  status: OrderStatus;
  paymentMethod: 'flutterwave_card' | 'flutterwave_bank' | 'flutterwave_ussd' | 'whatsapp';
  trackingNumber?: string;
  estimatedDeliveryDate?: string;
  whatsappNumber?: string;
  userId?: string;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  avatar?: string;
  address?: string;
  isAdmin?: boolean;
  rewardPoints: number;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId?: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  date: string;
  helpfulCount: number;
  verifiedPurchase?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'promo' | 'system' | 'restock';
  timestamp: string;
  read: boolean;
  linkTab?: ActiveTab;
}

export interface FilterState {
  category: ProductCategory;
  minPriceNGN: number;
  maxPriceNGN: number;
  selectedColors: string[];
  inStockOnly: boolean;
  onSaleOnly: boolean;
  minRating: number;
  searchQuery: string;
  sortBy: 'featured' | 'price-low' | 'price-high' | 'rating' | 'newest';
}

// ─── User Settings ────────────────────────────────────────────────────────────
export interface UserSettings {
  // Appearance
  theme: 'light' | 'dark' | 'system';
  fontSize: 'normal' | 'large';
  // Shopping
  currency: 'NGN' | 'USD';
  defaultSort: 'featured' | 'price-low' | 'price-high' | 'rating' | 'newest';
  showOutOfStock: boolean;
  // Notifications
  notificationsEnabled: boolean;
  promoAlertsEnabled: boolean;
  orderAlertsEnabled: boolean;
}
