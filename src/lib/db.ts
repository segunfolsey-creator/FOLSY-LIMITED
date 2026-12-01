import { neon } from '@neondatabase/serverless';

// Single connection instance — reused across all requests in the same
// serverless function instance (Neon uses HTTP, so this is a persistent
// HTTP client, not a TCP pool).
const sql = neon(process.env.DATABASE_URL!);
export default sql;

// ─── Schema + Indexes ─────────────────────────────────────────────────────────
export const CREATE_TABLES = `
  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    full_name     TEXT NOT NULL,
    email         TEXT UNIQUE NOT NULL,
    phone         TEXT,
    password      TEXT,
    is_admin      BOOLEAN DEFAULT FALSE,
    reward_points INT DEFAULT 0,
    created_at    TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS products (
    id                    TEXT PRIMARY KEY,
    name                  TEXT NOT NULL,
    category              TEXT NOT NULL,
    category_name         TEXT NOT NULL,
    description           TEXT,
    short_description     TEXT,
    price_ngn             INT NOT NULL,
    price_usd             NUMERIC(10,2),
    original_price_ngn    INT,
    images                TEXT[],
    cloudinary_public_ids TEXT[],
    in_stock              BOOLEAN DEFAULT TRUE,
    stock_count           INT DEFAULT 0,
    color_options         JSONB DEFAULT '[]',
    size_options          JSONB DEFAULT '[]',
    tags                  TEXT[],
    features              TEXT[],
    rating                NUMERIC(3,1) DEFAULT 5.0,
    review_count          INT DEFAULT 0,
    is_best_seller        BOOLEAN DEFAULT FALSE,
    is_new_arrival        BOOLEAN DEFAULT FALSE,
    is_flash_deal         BOOLEAN DEFAULT FALSE,
    flash_discount_pct    INT,
    material              TEXT,
    care_instructions     TEXT,
    sku                   TEXT,
    created_at            TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS orders (
    id                 TEXT PRIMARY KEY,
    flw_ref            TEXT,
    date               TIMESTAMPTZ DEFAULT NOW(),
    items              JSONB NOT NULL,
    customer           JSONB NOT NULL,
    subtotal_ngn       INT NOT NULL,
    discount_ngn       INT DEFAULT 0,
    shipping_ngn       INT DEFAULT 0,
    service_fee_ngn    INT DEFAULT 0,
    total_ngn          INT NOT NULL,
    fulfillment_type   TEXT NOT NULL,
    status             TEXT DEFAULT 'placed',
    payment_method     TEXT,
    tracking_number    TEXT,
    estimated_delivery TIMESTAMPTZ,
    user_id            TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id                TEXT PRIMARY KEY,
    product_id        TEXT NOT NULL,
    user_id           TEXT,
    user_name         TEXT NOT NULL,
    rating            INT NOT NULL,
    title             TEXT,
    comment           TEXT NOT NULL,
    helpful_count     INT DEFAULT 0,
    verified_purchase BOOLEAN DEFAULT FALSE,
    created_at        TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id            TEXT PRIMARY KEY,
    email         TEXT UNIQUE NOT NULL,
    subscribed_at TIMESTAMPTZ DEFAULT NOW()
  );

  -- ── Analytics ─────────────────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS analytics_sessions (
    id           TEXT PRIMARY KEY,
    started_at   TIMESTAMPTZ DEFAULT NOW(),
    ended_at     TIMESTAMPTZ,
    duration_sec INT,           -- total seconds on site
    page_count   INT DEFAULT 0, -- number of tab switches
    is_bounce    BOOLEAN DEFAULT TRUE -- left without navigating
  );

  CREATE TABLE IF NOT EXISTS analytics_events (
    id           BIGSERIAL PRIMARY KEY,
    session_id   TEXT NOT NULL,
    event_type   TEXT NOT NULL, -- 'page_view' | 'product_view' | 'add_to_cart' | 'search' | 'purchase' | 'wishlist'
    tab          TEXT,          -- activeTab value
    product_id   TEXT,          -- product involved (if any)
    product_name TEXT,
    category     TEXT,
    search_query TEXT,
    value_ngn    INT,           -- monetary value (order total, product price)
    meta         JSONB,         -- anything extra
    created_at   TIMESTAMPTZ DEFAULT NOW()
  );

  -- Indexes for analytics queries
  CREATE INDEX IF NOT EXISTS idx_events_type       ON analytics_events(event_type);
  CREATE INDEX IF NOT EXISTS idx_events_product_id ON analytics_events(product_id);
  CREATE INDEX IF NOT EXISTS idx_events_created    ON analytics_events(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_events_session    ON analytics_events(session_id);
  CREATE INDEX IF NOT EXISTS idx_sessions_started  ON analytics_sessions(started_at DESC);

  -- Performance indexes (safe to run multiple times)
  CREATE INDEX IF NOT EXISTS idx_orders_user_id     ON orders(user_id);
  CREATE INDEX IF NOT EXISTS idx_orders_date        ON orders(date DESC);
  CREATE INDEX IF NOT EXISTS idx_orders_status      ON orders(status);
  CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews(product_id);
  CREATE INDEX IF NOT EXISTS idx_reviews_user_id    ON reviews(user_id);
  CREATE INDEX IF NOT EXISTS idx_products_category  ON products(category);
  CREATE INDEX IF NOT EXISTS idx_products_created   ON products(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_products_in_stock  ON products(in_stock);
`;

// ─── Users ────────────────────────────────────────────────────────────────────
export async function getUserByEmail(email: string) {
  const rows = await sql`SELECT * FROM users WHERE email = ${email.toLowerCase()} LIMIT 1`;
  return rows[0] || null;
}

export async function createUser(data: {
  id: string; fullName: string; email: string;
  phone?: string; passwordHash?: string; isAdmin?: boolean;
}) {
  return await sql`
    INSERT INTO users (id, full_name, email, phone, password, is_admin, reward_points)
    VALUES (
      ${data.id},
      ${data.fullName},
      ${data.email.toLowerCase()},
      ${data.phone   || null},
      ${data.passwordHash || null},
      ${data.isAdmin || false},
      ${data.isAdmin ? 9999 : 50}
    )
    ON CONFLICT (email) DO NOTHING
    RETURNING *
  `;
}

// ─── Products ─────────────────────────────────────────────────────────────────
// Paginated fetch — limit defaults to 100 which is more than enough for this store
export async function getProducts(limit = 200, offset = 0) {
  return await sql`
    SELECT * FROM products
    ORDER BY created_at DESC
    LIMIT ${limit} OFFSET ${offset}
  `;
}

export async function getProductById(id: string) {
  const rows = await sql`SELECT * FROM products WHERE id = ${id} LIMIT 1`;
  return rows[0] || null;
}

export async function saveProduct(data: {
  id: string; name: string; category: string; categoryName: string;
  description?: string; shortDescription?: string;
  priceNGN: number; priceUSD?: number; originalPriceNGN?: number;
  images?: string[]; cloudinaryPublicIds?: string[];
  inStock?: boolean; stockCount?: number;
  colorOptions?: unknown[]; sizeOptions?: unknown[];
  tags?: string[]; features?: string[];
  rating?: number; reviewCount?: number;
  isBestSeller?: boolean; isNewArrival?: boolean;
  isFlashDeal?: boolean; flashDiscountPercent?: number;
  material?: string; careInstructions?: string;
  sku?: string;
}) {
  return await sql`
    INSERT INTO products (
      id, name, category, category_name, description, short_description,
      price_ngn, price_usd, original_price_ngn,
      images, cloudinary_public_ids,
      in_stock, stock_count,
      color_options, size_options, tags, features,
      rating, review_count,
      is_best_seller, is_new_arrival, is_flash_deal, flash_discount_pct,
      material, care_instructions, sku
    ) VALUES (
      ${data.id}, ${data.name}, ${data.category}, ${data.categoryName},
      ${data.description || null}, ${data.shortDescription || null},
      ${data.priceNGN}, ${data.priceUSD || null}, ${data.originalPriceNGN || null},
      ${data.images || []}, ${data.cloudinaryPublicIds || []},
      ${data.inStock ?? true}, ${data.stockCount ?? 0},
      ${JSON.stringify(data.colorOptions || [])}::jsonb,
      ${JSON.stringify(data.sizeOptions  || [])}::jsonb,
      ${data.tags || []}, ${data.features || []},
      ${data.rating ?? 5.0}, ${data.reviewCount ?? 0},
      ${data.isBestSeller ?? false}, ${data.isNewArrival ?? false},
      ${data.isFlashDeal ?? false}, ${data.flashDiscountPercent || null},
      ${data.material || null}, ${data.careInstructions || null},
      ${data.sku || null}
    )
    ON CONFLICT (id) DO UPDATE SET
      name                  = EXCLUDED.name,
      category              = EXCLUDED.category,
      category_name         = EXCLUDED.category_name,
      description           = EXCLUDED.description,
      short_description     = EXCLUDED.short_description,
      price_ngn             = EXCLUDED.price_ngn,
      price_usd             = EXCLUDED.price_usd,
      original_price_ngn    = EXCLUDED.original_price_ngn,
      images                = EXCLUDED.images,
      cloudinary_public_ids = EXCLUDED.cloudinary_public_ids,
      in_stock              = EXCLUDED.in_stock,
      stock_count           = EXCLUDED.stock_count,
      color_options         = EXCLUDED.color_options,
      size_options          = EXCLUDED.size_options,
      tags                  = EXCLUDED.tags,
      features              = EXCLUDED.features,
      rating                = EXCLUDED.rating,
      review_count          = EXCLUDED.review_count,
      is_best_seller        = EXCLUDED.is_best_seller,
      is_new_arrival        = EXCLUDED.is_new_arrival,
      is_flash_deal         = EXCLUDED.is_flash_deal,
      flash_discount_pct    = EXCLUDED.flash_discount_pct,
      material              = EXCLUDED.material,
      care_instructions     = EXCLUDED.care_instructions,
      sku                   = EXCLUDED.sku
    RETURNING *
  `;
}

export async function updateProductInDb(id: string, updates: {
  name?: string; category?: string; categoryName?: string;
  description?: string; shortDescription?: string;
  priceNGN?: number; originalPriceNGN?: number;
  images?: string[]; inStock?: boolean; stockCount?: number;
  isBestSeller?: boolean; isNewArrival?: boolean;
  isFlashDeal?: boolean; flashDiscountPercent?: number;
  material?: string; sku?: string;
}) {
  return await sql`
    UPDATE products SET
      name               = COALESCE(${updates.name               ?? null}, name),
      category           = COALESCE(${updates.category           ?? null}, category),
      category_name      = COALESCE(${updates.categoryName       ?? null}, category_name),
      description        = COALESCE(${updates.description        ?? null}, description),
      short_description  = COALESCE(${updates.shortDescription   ?? null}, short_description),
      price_ngn          = COALESCE(${updates.priceNGN           ?? null}, price_ngn),
      original_price_ngn = COALESCE(${updates.originalPriceNGN  ?? null}, original_price_ngn),
      images             = COALESCE(${updates.images             ?? null}, images),
      in_stock           = COALESCE(${updates.inStock            ?? null}, in_stock),
      stock_count        = COALESCE(${updates.stockCount         ?? null}, stock_count),
      is_best_seller     = COALESCE(${updates.isBestSeller       ?? null}, is_best_seller),
      is_new_arrival     = COALESCE(${updates.isNewArrival       ?? null}, is_new_arrival),
      is_flash_deal      = COALESCE(${updates.isFlashDeal        ?? null}, is_flash_deal),
      flash_discount_pct = COALESCE(${updates.flashDiscountPercent ?? null}, flash_discount_pct),
      material           = COALESCE(${updates.material           ?? null}, material),
      sku                = COALESCE(${updates.sku                ?? null}, sku)
    WHERE id = ${id}
    RETURNING *
  `;
}

export async function deleteProductFromDb(id: string) {
  return await sql`DELETE FROM products WHERE id = ${id} RETURNING id`;
}

// ─── Orders ───────────────────────────────────────────────────────────────────
// Paginated — admin sees latest 500 by default
export async function getOrders(limit = 500, offset = 0) {
  return await sql`SELECT * FROM orders ORDER BY date DESC LIMIT ${limit} OFFSET ${offset}`;
}

export async function getOrdersByUser(userId: string) {
  return await sql`SELECT * FROM orders WHERE user_id = ${userId} ORDER BY date DESC`;
}

export async function saveOrder(data: {
  id: string; flwRef?: string; items: unknown; customer: unknown;
  subtotalNGN: number; discountNGN: number; shippingNGN: number;
  serviceFeeNGN: number; totalNGN: number; fulfillmentType: string;
  status: string; paymentMethod: string;
  trackingNumber?: string; estimatedDeliveryDate?: string; userId?: string;
}) {
  return await sql`
    INSERT INTO orders (
      id, flw_ref, items, customer,
      subtotal_ngn, discount_ngn, shipping_ngn, service_fee_ngn, total_ngn,
      fulfillment_type, status, payment_method,
      tracking_number, estimated_delivery, user_id
    ) VALUES (
      ${data.id},
      ${data.flwRef || null},
      ${JSON.stringify(data.items)}::jsonb,
      ${JSON.stringify(data.customer)}::jsonb,
      ${data.subtotalNGN}, ${data.discountNGN}, ${data.shippingNGN},
      ${data.serviceFeeNGN}, ${data.totalNGN},
      ${data.fulfillmentType}, ${data.status}, ${data.paymentMethod},
      ${data.trackingNumber || null},
      ${data.estimatedDeliveryDate || null},
      ${data.userId || null}
    )
    ON CONFLICT (id) DO UPDATE SET
      flw_ref        = EXCLUDED.flw_ref,
      status         = EXCLUDED.status,
      payment_method = EXCLUDED.payment_method
    RETURNING *
  `;
}

export async function updateOrderStatus(orderId: string, status: string) {
  return await sql`UPDATE orders SET status = ${status} WHERE id = ${orderId} RETURNING *`;
}

// ─── Reviews ──────────────────────────────────────────────────────────────────
export async function getReviewsByProduct(productId: string) {
  return await sql`
    SELECT * FROM reviews WHERE product_id = ${productId} ORDER BY created_at DESC
  `;
}

export async function saveReview(data: {
  id: string; productId: string; userId?: string; userName: string;
  rating: number; title?: string; comment: string; verifiedPurchase?: boolean;
}) {
  return await sql`
    INSERT INTO reviews (id, product_id, user_id, user_name, rating, title, comment, verified_purchase)
    VALUES (
      ${data.id}, ${data.productId}, ${data.userId || null}, ${data.userName},
      ${data.rating}, ${data.title || null}, ${data.comment}, ${data.verifiedPurchase ?? false}
    )
    ON CONFLICT (id) DO NOTHING
    RETURNING *
  `;
}

// ─── Newsletter ───────────────────────────────────────────────────────────────
export async function saveNewsletterSubscriber(email: string) {
  // Use crypto.randomUUID for collision-free IDs under concurrency
  const id = crypto.randomUUID();
  return await sql`
    INSERT INTO newsletter_subscribers (id, email)
    VALUES (${id}, ${email.toLowerCase().trim()})
    ON CONFLICT (email) DO NOTHING
    RETURNING *
  `;
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export async function upsertSession(data: {
  id: string; endedAt?: string; durationSec?: number;
  pageCount?: number; isBounce?: boolean;
}) {
  return await sql`
    INSERT INTO analytics_sessions (id, ended_at, duration_sec, page_count, is_bounce)
    VALUES (
      ${data.id},
      ${data.endedAt || null},
      ${data.durationSec ?? null},
      ${data.pageCount ?? 0},
      ${data.isBounce ?? true}
    )
    ON CONFLICT (id) DO UPDATE SET
      ended_at     = COALESCE(EXCLUDED.ended_at,     analytics_sessions.ended_at),
      duration_sec = COALESCE(EXCLUDED.duration_sec, analytics_sessions.duration_sec),
      page_count   = COALESCE(EXCLUDED.page_count,   analytics_sessions.page_count),
      is_bounce    = COALESCE(EXCLUDED.is_bounce,     analytics_sessions.is_bounce)
    RETURNING *
  `;
}

export async function insertEvent(data: {
  sessionId: string; eventType: string; tab?: string;
  productId?: string; productName?: string; category?: string;
  searchQuery?: string; valueNgn?: number; meta?: unknown;
}) {
  return await sql`
    INSERT INTO analytics_events
      (session_id, event_type, tab, product_id, product_name, category, search_query, value_ngn, meta)
    VALUES (
      ${data.sessionId},
      ${data.eventType},
      ${data.tab        || null},
      ${data.productId  || null},
      ${data.productName|| null},
      ${data.category   || null},
      ${data.searchQuery|| null},
      ${data.valueNgn   ?? null},
      ${data.meta ? JSON.stringify(data.meta) : null}::jsonb
    )
    RETURNING id
  `;
}

export async function getAnalyticsReport(days = 30) {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();

  const [
    sessionStats,
    topProducts,
    leastProducts,
    topSearches,
    salesByDay,
    categoryBreakdown,
    cartAbandon,
    fulfillmentSplit,
    reviewStats,
    bounceRate,
  ] = await Promise.all([

    // Average session duration + total sessions
    sql`
      SELECT
        COUNT(*)                             AS total_sessions,
        ROUND(AVG(duration_sec))             AS avg_duration_sec,
        ROUND(AVG(page_count), 1)            AS avg_pages,
        SUM(CASE WHEN is_bounce THEN 1 ELSE 0 END) AS bounces
      FROM analytics_sessions
      WHERE started_at >= ${since}
    `,

    // Most viewed products
    sql`
      SELECT product_id, product_name, category,
             COUNT(*) AS views,
             COUNT(DISTINCT session_id) AS unique_views
      FROM analytics_events
      WHERE event_type = 'product_view'
        AND product_id IS NOT NULL
        AND created_at >= ${since}
      GROUP BY product_id, product_name, category
      ORDER BY views DESC
      LIMIT 10
    `,

    // Least purchased products (has views but fewest purchases)
    sql`
      SELECT v.product_id, v.product_name, v.category,
             v.views,
             COALESCE(p.purchases, 0) AS purchases
      FROM (
        SELECT product_id, product_name, category, COUNT(*) AS views
        FROM analytics_events
        WHERE event_type = 'product_view' AND product_id IS NOT NULL AND created_at >= ${since}
        GROUP BY product_id, product_name, category
      ) v
      LEFT JOIN (
        SELECT product_id, COUNT(*) AS purchases
        FROM analytics_events
        WHERE event_type = 'purchase' AND product_id IS NOT NULL AND created_at >= ${since}
        GROUP BY product_id
      ) p ON v.product_id = p.product_id
      ORDER BY purchases ASC, v.views DESC
      LIMIT 10
    `,

    // Top search queries
    sql`
      SELECT search_query, COUNT(*) AS count
      FROM analytics_events
      WHERE event_type = 'search'
        AND search_query IS NOT NULL
        AND search_query != ''
        AND created_at >= ${since}
      GROUP BY search_query
      ORDER BY count DESC
      LIMIT 10
    `,

    // Revenue by day
    sql`
      SELECT
        DATE_TRUNC('day', date)::date AS day,
        COUNT(*)                      AS order_count,
        SUM(total_ngn)                AS revenue
      FROM orders
      WHERE status != 'cancelled'
        AND date >= ${since}
      GROUP BY day
      ORDER BY day ASC
    `,

    // Category breakdown
    sql`
      SELECT category, COUNT(*) AS views
      FROM analytics_events
      WHERE event_type = 'product_view'
        AND category IS NOT NULL
        AND created_at >= ${since}
      GROUP BY category
      ORDER BY views DESC
    `,

    // Cart abandonment (added to cart but no purchase in same session)
    sql`
      SELECT
        COUNT(DISTINCT a.session_id) AS carts_started,
        COUNT(DISTINCT p.session_id) AS carts_purchased
      FROM (
        SELECT DISTINCT session_id FROM analytics_events
        WHERE event_type = 'add_to_cart' AND created_at >= ${since}
      ) a
      LEFT JOIN (
        SELECT DISTINCT session_id FROM analytics_events
        WHERE event_type = 'purchase' AND created_at >= ${since}
      ) p ON a.session_id = p.session_id
    `,

    // Delivery vs pickup split from orders
    sql`
      SELECT fulfillment_type, COUNT(*) AS count
      FROM orders
      WHERE date >= ${since}
      GROUP BY fulfillment_type
    `,

    // Review stats
    sql`
      SELECT
        COUNT(*)             AS total_reviews,
        ROUND(AVG(rating),1) AS avg_rating
      FROM reviews
      WHERE created_at >= ${since}
    `,

    // Bounce rate
    sql`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN is_bounce THEN 1 ELSE 0 END) AS bounces
      FROM analytics_sessions
      WHERE started_at >= ${since}
    `,
  ]);

  return {
    days,
    sessionStats:       sessionStats[0]     || {},
    topProducts:        topProducts         || [],
    leastProducts:      leastProducts       || [],
    topSearches:        topSearches         || [],
    salesByDay:         salesByDay          || [],
    categoryBreakdown:  categoryBreakdown   || [],
    cartAbandon:        cartAbandon[0]       || {},
    fulfillmentSplit:   fulfillmentSplit     || [],
    reviewStats:        reviewStats[0]       || {},
    bounceRate:         bounceRate[0]        || {},
  };
}
