import { relations, sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

const id = () =>
  text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

/* ───────────────────────── Auth (Better Auth) ─────────────────────────
   Column names follow Better Auth's expected field names. The admin plugin
   adds role / banned / banReason / banExpires and session.impersonatedBy. */

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  phone: text('phone'),
  role: text('role').notNull().default('customer'),
  banned: boolean('banned').default(false),
  banReason: text('ban_reason'),
  banExpires: timestamp('ban_expires', { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    token: text('token').notNull().unique(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    impersonatedBy: text('impersonated_by'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('session_user_idx').on(t.userId)],
);

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    password: text('password'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('account_user_idx').on(t.userId)],
);

export const verification = pgTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('verification_identifier_idx').on(t.identifier)],
);

export const rateLimit = pgTable('rate_limit', {
  id: text('id').primaryKey(),
  key: text('key').notNull().unique(),
  count: integer('count').notNull(),
  lastRequest: bigint('last_request', { mode: 'number' }).notNull(),
});

/* ───────────────────────── Security: IP bans ───────────────────────── */

export const bannedIp = pgTable('banned_ip', {
  id: id(),
  ip: text('ip').notNull().unique(),
  reason: text('reason').notNull(),
  bannedBy: text('banned_by').references(() => user.id, { onDelete: 'set null' }),
  /** Null means the ban is permanent. */
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  createdAt: createdAt(),
});
/* Failed-attempt counters backing the automated checkout-abuse and
   credential-stuffing rules. Rows are written only when an attempt actually
   fails (never on success), and the middleware counts them per IP and window,
   so the shared database is the source of truth across instances. */
export const ipAttempt = pgTable(
  'ip_attempt',
  {
    id: id(),
    ip: text('ip').notNull(),
    kind: text('kind').notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('ip_attempt_lookup_idx').on(t.ip, t.kind, t.createdAt)],
);

/* ───────────────────────────── Catalog ───────────────────────────── */

export const productStatus = pgEnum('product_status', ['draft', 'active', 'archived']);
export const productCondition = pgEnum('product_condition', ['new', 'uk_used']);

export const category = pgTable('category', {
  id: id(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  image: text('image'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: createdAt(),
});

export type ProductImage = { url: string; alt: string };

export const product = pgTable(
  'product',
  {
    id: id(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    details: jsonb('details').$type<string[]>().notNull().default([]),
    brand: text('brand').notNull(),
    categoryId: text('category_id')
      .notNull()
      .references(() => category.id, { onDelete: 'restrict' }),
    /** Whole naira. */
    price: integer('price').notNull(),
    /** Original price when the item is on sale. */
    compareAtPrice: integer('compare_at_price'),
    /** When set, the sale price is a timed flash deal ending at this moment. */
    saleEndsAt: timestamp('sale_ends_at', { withTimezone: true }),
    images: jsonb('images').$type<ProductImage[]>().notNull().default([]),
    tags: text('tags').array().notNull().default(sql`'{}'::text[]`),
    status: productStatus('status').notNull().default('active'),
    condition: productCondition('condition').notNull().default('new'),
    featured: boolean('featured').notNull().default(false),
    ratingAvg: real('rating_avg').notNull().default(0),
    ratingCount: integer('rating_count').notNull().default(0),
    soldCount: integer('sold_count').notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('product_category_idx').on(t.categoryId),
    index('product_status_created_idx').on(t.status, t.createdAt),
    index('product_price_idx').on(t.price),
    index('product_brand_idx').on(t.brand),
  ],
);

export const productVariant = pgTable(
  'product_variant',
  {
    id: id(),
    productId: text('product_id')
      .notNull()
      .references(() => product.id, { onDelete: 'cascade' }),
    sku: text('sku').notNull().unique(),
    size: text('size').notNull(),
    color: text('color').notNull(),
    colorHex: text('color_hex').notNull().default('#000000'),
    stock: integer('stock').notNull().default(0),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (t) => [index('variant_product_idx').on(t.productId)],
);

/* ───────────────────────── Cart & wishlist ─────────────────────────
   A cart belongs to a signed-in user or to an anonymous visitor cookie.
   On sign-in the visitor cart is merged into the user's cart. */

export const cart = pgTable(
  'cart',
  {
    id: id(),
    userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
    visitorId: text('visitor_id'),
    couponCode: text('coupon_code'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('cart_user_uq').on(t.userId),
    uniqueIndex('cart_visitor_uq').on(t.visitorId),
  ],
);

export const cartItem = pgTable(
  'cart_item',
  {
    id: id(),
    cartId: text('cart_id')
      .notNull()
      .references(() => cart.id, { onDelete: 'cascade' }),
    variantId: text('variant_id')
      .notNull()
      .references(() => productVariant.id, { onDelete: 'cascade' }),
    quantity: integer('quantity').notNull().default(1),
    savedForLater: boolean('saved_for_later').notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('cart_item_uq').on(t.cartId, t.variantId)],
);

export const wishlistItem = pgTable(
  'wishlist_item',
  {
    id: id(),
    userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
    visitorId: text('visitor_id'),
    productId: text('product_id')
      .notNull()
      .references(() => product.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex('wishlist_user_uq').on(t.userId, t.productId),
    uniqueIndex('wishlist_visitor_uq').on(t.visitorId, t.productId),
  ],
);

/* ───────────────────────────── Customers ───────────────────────────── */

export const address = pgTable(
  'address',
  {
    id: id(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    label: text('label').notNull().default('Home'),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    line1: text('line1').notNull(),
    line2: text('line2'),
    city: text('city').notNull(),
    state: text('state').notNull(),
    isDefault: boolean('is_default').notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index('address_user_idx').on(t.userId)],
);

/* ───────────────────────────── Orders ───────────────────────────── */

export const orderStatus = pgEnum('order_status', [
  'pending_payment',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
  /** Held for manual fraud review by the store owner. */
  'flagged',
]);
export const paymentMethod = pgEnum('payment_method', ['flutterwave', 'pay_on_delivery']);
export const paymentStatus = pgEnum('payment_status', ['unpaid', 'paid', 'failed', 'refunded']);

export type ShippingAddress = {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
};

export type CustomerLocation = {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: string;
  sharingActive: boolean;
};

export type OrderMetadata = {
  customerLocation?: CustomerLocation;
  [key: string]: any;
};

export const order = pgTable(
  'order',
  {
    id: id(),
    number: text('number').notNull().unique(),
    userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
    email: text('email').notNull(),
    status: orderStatus('status').notNull().default('pending_payment'),
    paymentMethod: paymentMethod('payment_method').notNull(),
    paymentStatus: paymentStatus('payment_status').notNull().default('unpaid'),
    paymentReference: text('payment_reference'),
    deliveryMethod: text('delivery_method').notNull(),
    shippingAddress: jsonb('shipping_address').$type<ShippingAddress>().notNull(),
    metadata: jsonb('metadata').$type<OrderMetadata>(),
    subtotal: integer('subtotal').notNull(),
    discount: integer('discount').notNull().default(0),
    shippingFee: integer('shipping_fee').notNull().default(0),
    total: integer('total').notNull(),
    couponCode: text('coupon_code'),
    note: text('note'),
    /** Client IP that placed the order, for fraud velocity checks. */
    ip: text('ip'),
    /** Fraud score (0-100) recorded when the order was placed. */
    fraudScore: integer('fraud_score'),
    /** Random token that lets a guest view their own order confirmation. */
    accessToken: text('access_token')
      .notNull()
      .$defaultFn(() => crypto.randomUUID()),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('order_user_idx').on(t.userId, t.createdAt),
    index('order_status_idx').on(t.status, t.createdAt),
  ],
);

export const orderItem = pgTable(
  'order_item',
  {
    id: id(),
    orderId: text('order_id')
      .notNull()
      .references(() => order.id, { onDelete: 'cascade' }),
    productId: text('product_id').references(() => product.id, { onDelete: 'set null' }),
    variantId: text('variant_id').references(() => productVariant.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    image: text('image'),
    size: text('size').notNull(),
    color: text('color').notNull(),
    unitPrice: integer('unit_price').notNull(),
    quantity: integer('quantity').notNull(),
  },
  (t) => [index('order_item_order_idx').on(t.orderId)],
);

export const orderEvent = pgTable(
  'order_event',
  {
    id: id(),
    orderId: text('order_id')
      .notNull()
      .references(() => order.id, { onDelete: 'cascade' }),
    status: orderStatus('status').notNull(),
    note: text('note'),
    createdAt: createdAt(),
  },
  (t) => [index('order_event_order_idx').on(t.orderId, t.createdAt)],
);

/* ─────────────────────────── Delivery Tracking ─────────────────────────── */

export type DeliveryLocation = {
  latitude: number;
  longitude: number;
  address: string;
  timestamp: string;
};

export const deliveryTracking = pgTable(
  'delivery_tracking',
  {
    id: id(),
    orderId: text('order_id')
      .notNull()
      .references(() => order.id, { onDelete: 'cascade' })
      .unique(),
    trackingNumber: text('tracking_number').notNull().unique(),
    courierName: text('courier_name'),
    courierPhone: text('courier_phone'),
    courierVehicle: text('courier_vehicle'),
    currentLocation: jsonb('current_location').$type<DeliveryLocation>(),
    estimatedDeliveryTime: timestamp('estimated_delivery_time', { withTimezone: true }),
    actualDeliveryTime: timestamp('actual_delivery_time', { withTimezone: true }),
    pickupLocation: jsonb('pickup_location').$type<DeliveryLocation>(),
    dropoffLocation: jsonb('dropoff_location').$type<DeliveryLocation>(),
    status: text('status').notNull().default('pending'), // pending, picked_up, in_transit, out_for_delivery, delivered, failed
    notes: text('notes'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('delivery_tracking_order_idx').on(t.orderId),
    index('delivery_tracking_number_idx').on(t.trackingNumber),
  ],
);

export const deliveryLocationHistory = pgTable(
  'delivery_location_history',
  {
    id: id(),
    trackingId: text('tracking_id')
      .notNull()
      .references(() => deliveryTracking.id, { onDelete: 'cascade' }),
    location: jsonb('location').$type<DeliveryLocation>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('delivery_location_history_tracking_idx').on(t.trackingId, t.createdAt)],
);

/* ──────────────────────────── Promotions ──────────────────────────── */

export const couponType = pgEnum('coupon_type', ['percent', 'fixed', 'free_shipping']);

export const coupon = pgTable('coupon', {
  id: id(),
  code: text('code').notNull().unique(),
  description: text('description'),
  type: couponType('type').notNull(),
  /** Percent (1–100) or whole naira, depending on type. */
  value: integer('value').notNull().default(0),
  minSubtotal: integer('min_subtotal').notNull().default(0),
  maxRedemptions: integer('max_redemptions'),
  redemptions: integer('redemptions').notNull().default(0),
  startsAt: timestamp('starts_at', { withTimezone: true }),
  endsAt: timestamp('ends_at', { withTimezone: true }),
  active: boolean('active').notNull().default(true),
  createdAt: createdAt(),
});

/* ───────────────────────────── Reviews ───────────────────────────── */

export const reviewStatus = pgEnum('review_status', ['pending', 'approved', 'rejected']);

export const review = pgTable(
  'review',
  {
    id: id(),
    productId: text('product_id')
      .notNull()
      .references(() => product.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    fit: text('fit'),
    verifiedPurchase: boolean('verified_purchase').notNull().default(false),
    status: reviewStatus('status').notNull().default('pending'),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex('review_user_product_uq').on(t.userId, t.productId),
    index('review_product_idx').on(t.productId, t.status),
  ],
);

/* ─────────────────────────── Engagement ─────────────────────────── */

export const stockAlert = pgTable(
  'stock_alert',
  {
    email: text('email').notNull(),
    variantId: text('variant_id')
      .notNull()
      .references(() => productVariant.id, { onDelete: 'cascade' }),
    notifiedAt: timestamp('notified_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.email, t.variantId] })],
);

export const newsletterSubscriber = pgTable('newsletter_subscriber', {
  email: text('email').primaryKey(),
  createdAt: createdAt(),
});

/* ───────────────────────── Sourcing Requests ───────────────────────── */

export const serviceCategory = pgEnum('service_category', [
  'clothing',
  'general_merchandise',
  'electronics',
  'electricals',
  'importation',
  'exportation',
  'contracts',
  'supplies',
  'vehicles',
  'other',
]);

export const sourcingRequestStatus = pgEnum('sourcing_request_status', [
  'pending',
  'reviewing',
  'quoted',
  'negotiating',
  'confirmed',
  'completed',
  'cancelled',
]);

export type RequestAttachment = {
  url: string;
  name: string;
  size: number;
  type: string;
};

export const sourcingRequest = pgTable(
  'sourcing_request',
  {
    id: id(),
    requestNumber: text('request_number').notNull().unique(),
    userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
    email: text('email').notNull(),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    category: serviceCategory('category').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    quantity: text('quantity'),
    budgetMin: integer('budget_min'),
    budgetMax: integer('budget_max'),
    preferredTimeline: text('preferred_timeline'),
    deliveryLocation: text('delivery_location'),
    attachments: jsonb('attachments').$type<RequestAttachment[]>().notNull().default([]),
    status: sourcingRequestStatus('status').notNull().default('pending'),
    adminNotes: text('admin_notes'),
    /** Random token that lets a guest view their request. */
    accessToken: text('access_token')
      .notNull()
      .$defaultFn(() => crypto.randomUUID()),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('sourcing_request_user_idx').on(t.userId, t.createdAt),
    index('sourcing_request_status_idx').on(t.status, t.createdAt),
    index('sourcing_request_category_idx').on(t.category),
  ],
);

export const sourcingQuote = pgTable(
  'sourcing_quote',
  {
    id: id(),
    requestId: text('request_id')
      .notNull()
      .references(() => sourcingRequest.id, { onDelete: 'cascade' }),
    quotedPrice: integer('quoted_price').notNull(),
    breakdown: text('breakdown'),
    terms: text('terms'),
    deliveryTimeline: text('delivery_timeline'),
    validUntil: timestamp('valid_until', { withTimezone: true }),
    isAccepted: boolean('is_accepted'),
    acceptedAt: timestamp('accepted_at', { withTimezone: true }),
    createdBy: text('created_by')
      .notNull()
      .references(() => user.id, { onDelete: 'restrict' }),
    createdAt: createdAt(),
  },
  (t) => [index('sourcing_quote_request_idx').on(t.requestId)],
);

export const sourcingMessage = pgTable(
  'sourcing_message',
  {
    id: id(),
    requestId: text('request_id')
      .notNull()
      .references(() => sourcingRequest.id, { onDelete: 'cascade' }),
    userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
    senderName: text('sender_name').notNull(),
    senderEmail: text('sender_email').notNull(),
    isAdmin: boolean('is_admin').notNull().default(false),
    message: text('message').notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('sourcing_message_request_idx').on(t.requestId, t.createdAt)],
);

/* ───────────────────────────── Relations ───────────────────────────── */

export const categoryRelations = relations(category, ({ many }) => ({ products: many(product) }));

export const productRelations = relations(product, ({ one, many }) => ({
  category: one(category, { fields: [product.categoryId], references: [category.id] }),
  variants: many(productVariant),
  reviews: many(review),
}));

export const variantRelations = relations(productVariant, ({ one }) => ({
  product: one(product, { fields: [productVariant.productId], references: [product.id] }),
}));

export const cartRelations = relations(cart, ({ many }) => ({ items: many(cartItem) }));

export const cartItemRelations = relations(cartItem, ({ one }) => ({
  cart: one(cart, { fields: [cartItem.cartId], references: [cart.id] }),
  variant: one(productVariant, { fields: [cartItem.variantId], references: [productVariant.id] }),
}));

export const wishlistRelations = relations(wishlistItem, ({ one }) => ({
  product: one(product, { fields: [wishlistItem.productId], references: [product.id] }),
}));

export const orderRelations = relations(order, ({ one, many }) => ({
  user: one(user, { fields: [order.userId], references: [user.id] }),
  items: many(orderItem),
  events: many(orderEvent),
  deliveryTracking: one(deliveryTracking, { fields: [order.id], references: [deliveryTracking.orderId] }),
}));

export const orderItemRelations = relations(orderItem, ({ one }) => ({
  order: one(order, { fields: [orderItem.orderId], references: [order.id] }),
}));

export const orderEventRelations = relations(orderEvent, ({ one }) => ({
  order: one(order, { fields: [orderEvent.orderId], references: [order.id] }),
}));

export const reviewRelations = relations(review, ({ one }) => ({
  product: one(product, { fields: [review.productId], references: [product.id] }),
  user: one(user, { fields: [review.userId], references: [user.id] }),
}));

export const userRelations = relations(user, ({ many }) => ({
  orders: many(order),
  addresses: many(address),
}));

export const sourcingRequestRelations = relations(sourcingRequest, ({ one, many }) => ({
  user: one(user, { fields: [sourcingRequest.userId], references: [user.id] }),
  quotes: many(sourcingQuote),
  messages: many(sourcingMessage),
}));

export const sourcingQuoteRelations = relations(sourcingQuote, ({ one }) => ({
  request: one(sourcingRequest, { fields: [sourcingQuote.requestId], references: [sourcingRequest.id] }),
  createdBy: one(user, { fields: [sourcingQuote.createdBy], references: [user.id] }),
}));

export const sourcingMessageRelations = relations(sourcingMessage, ({ one }) => ({
  request: one(sourcingRequest, { fields: [sourcingMessage.requestId], references: [sourcingRequest.id] }),
  user: one(user, { fields: [sourcingMessage.userId], references: [user.id] }),
}));

export const deliveryTrackingRelations = relations(deliveryTracking, ({ one, many }) => ({
  order: one(order, { fields: [deliveryTracking.orderId], references: [order.id] }),
  locationHistory: many(deliveryLocationHistory),
}));

export const deliveryLocationHistoryRelations = relations(deliveryLocationHistory, ({ one }) => ({
  tracking: one(deliveryTracking, { fields: [deliveryLocationHistory.trackingId], references: [deliveryTracking.id] }),
}));

/* ───────────────────────────── Analytics ───────────────────────────── */

export const analyticsEvent = pgTable(
  'analytics_event',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    eventType: text('event_type').notNull(),
    path: text('path'),
    productId: text('product_id').references(() => product.id, { onDelete: 'set null' }),
    orderId: text('order_id').references(() => order.id, { onDelete: 'set null' }),
    userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
    sessionId: text('session_id').notNull(),
    country: text('country'),
    city: text('city'),
    ip: text('ip'),
    referrer: text('referrer'),
    metadata: jsonb('metadata'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('analytics_event_type_idx').on(t.eventType, t.createdAt),
    index('analytics_event_product_idx').on(t.productId),
    index('analytics_session_idx').on(t.sessionId),
    index('analytics_event_ip_idx').on(t.ip),
  ],
);

export const analyticsEventRelations = relations(analyticsEvent, ({ one }) => ({
  product: one(product, { fields: [analyticsEvent.productId], references: [product.id] }),
  order: one(order, { fields: [analyticsEvent.orderId], references: [order.id] }),
  user: one(user, { fields: [analyticsEvent.userId], references: [user.id] }),
}));

export type Product = typeof product.$inferSelect;
export type ProductVariant = typeof productVariant.$inferSelect;
export type Category = typeof category.$inferSelect;
export type Order = typeof order.$inferSelect;
export type OrderItem = typeof orderItem.$inferSelect;
export type OrderStatus = (typeof orderStatus.enumValues)[number];
export type Address = typeof address.$inferSelect;
export type Coupon = typeof coupon.$inferSelect;
export type SourcingRequest = typeof sourcingRequest.$inferSelect;
export type SourcingQuote = typeof sourcingQuote.$inferSelect;
export type SourcingMessage = typeof sourcingMessage.$inferSelect;
export type ServiceCategory = (typeof serviceCategory.enumValues)[number];
export type SourcingRequestStatus = (typeof sourcingRequestStatus.enumValues)[number];
export type DeliveryTracking = typeof deliveryTracking.$inferSelect;
export type BannedIp = typeof bannedIp.$inferSelect;
export type IpAttempt = typeof ipAttempt.$inferSelect;
export type DeliveryLocationHistory = typeof deliveryLocationHistory.$inferSelect;
