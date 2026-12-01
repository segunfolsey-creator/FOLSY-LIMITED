/**
 * Folsey Limited — Database Seed Script
 *
 * Inserts 12 sample fashion products into the database.
 * Run from the project root:
 *   npx tsx src/scripts/seed.ts
 */

import { Product } from '../types';

export const SEED_PRODUCTS: Omit<Product, 'id'>[] = [
  // ── Women's Clothing ───────────────────────────────────────────────────────
  {
    name: 'Crimson Wrap Dress',
    category: 'women-clothing',
    categoryName: "Women's Clothing",
    description: 'A stunning wrap dress in deep crimson with a flattering V-neckline and adjustable waist tie. Crafted from premium silky fabric that drapes beautifully for every body type. Ideal for dinner dates, weddings, and smart-casual occasions.',
    shortDescription: 'Flattering crimson wrap dress in silky premium fabric.',
    priceNGN: 28000,
    originalPriceNGN: 35000,
    images: [
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&q=80',
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80',
    ],
    inStock: true,
    stockCount: 15,
    colorOptions: [
      { name: 'Crimson Red', hex: '#C0392B' },
      { name: 'Midnight Black', hex: '#1A1A1A' },
      { name: 'Blush Pink', hex: '#F4A7B9' },
    ],
    sizeOptions: [
      { label: 'XS', available: true },
      { label: 'S',  available: true },
      { label: 'M',  available: true },
      { label: 'L',  available: true },
      { label: 'XL', available: true },
    ],
    tags: ['dress', 'wrap', 'women', 'occasion', 'crimson'],
    features: ['Premium silky fabric', 'Adjustable wrap tie', 'V-neckline', 'Hidden zip', 'Fully lined'],
    isBestSeller: true,
    isNewArrival: false,
    isFlashDeal: false,
    rating: 4.8,
    reviewCount: 24,
    material: '100% Polyester Satin',
    sku: 'FS-WC-001',
    createdAt: new Date().toISOString(),
  },
  {
    name: 'Floral Midi Skirt',
    category: 'women-clothing',
    categoryName: "Women's Clothing",
    description: 'Effortlessly chic midi skirt with a vibrant tropical floral print. Features a comfortable elasticated waistband and a flowing A-line silhouette that sits below the knee. Pairs perfectly with a simple white blouse or a fitted crop top.',
    shortDescription: 'Vibrant floral midi skirt with elasticated waistband.',
    priceNGN: 18000,
    images: [
      'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&q=80',
      'https://images.unsplash.com/photo-1594938298603-c8148c4b4fb8?w=600&q=80',
    ],
    inStock: true,
    stockCount: 20,
    colorOptions: [
      { name: 'Tropical Floral', hex: '#E74C3C' },
      { name: 'Blue Floral',     hex: '#2980B9' },
    ],
    sizeOptions: [
      { label: 'S',  available: true },
      { label: 'M',  available: true },
      { label: 'L',  available: true },
      { label: 'XL', available: true },
    ],
    tags: ['skirt', 'midi', 'floral', 'women', 'casual'],
    features: ['Elasticated waistband', 'A-line silhouette', 'Floral print', 'Breathable fabric'],
    isBestSeller: false,
    isNewArrival: true,
    isFlashDeal: false,
    rating: 4.6,
    reviewCount: 11,
    material: 'Cotton Blend',
    sku: 'FS-WC-002',
    createdAt: new Date().toISOString(),
  },

  // ── Men's Clothing ─────────────────────────────────────────────────────────
  {
    name: 'Classic Oxford Shirt',
    category: 'men-clothing',
    categoryName: "Men's Clothing",
    description: 'Timeless Oxford button-down shirt in premium 100% cotton. Features a relaxed fit, button-down collar, and chest pocket. Available in white and light blue — the ultimate wardrobe staple that works for both office and casual settings.',
    shortDescription: 'Premium cotton Oxford button-down — a true wardrobe staple.',
    priceNGN: 22000,
    images: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80',
      'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600&q=80',
    ],
    inStock: true,
    stockCount: 25,
    colorOptions: [
      { name: 'White',      hex: '#FFFFFF' },
      { name: 'Light Blue', hex: '#AED6F1' },
      { name: 'Navy',       hex: '#1B2631' },
    ],
    sizeOptions: [
      { label: 'S',   available: true },
      { label: 'M',   available: true },
      { label: 'L',   available: true },
      { label: 'XL',  available: true },
      { label: 'XXL', available: true },
    ],
    tags: ['shirt', 'oxford', 'men', 'office', 'classic'],
    features: ['100% Premium Cotton', 'Button-down collar', 'Chest pocket', 'Regular fit', 'Machine washable'],
    isBestSeller: true,
    isNewArrival: false,
    isFlashDeal: false,
    rating: 4.7,
    reviewCount: 32,
    material: '100% Cotton',
    sku: 'FS-MC-001',
    createdAt: new Date().toISOString(),
  },
  {
    name: 'Slim Fit Chinos',
    category: 'men-clothing',
    categoryName: "Men's Clothing",
    description: 'Modern slim-fit chinos crafted from stretch twill fabric for all-day comfort. Features a mid-rise waist, tapered leg, and two side pockets with back welt pockets. The perfect bridge between casual and smart-casual dressing.',
    shortDescription: 'Stretch slim-fit chinos for comfort and sharp style.',
    priceNGN: 24000,
    originalPriceNGN: 30000,
    images: [
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80',
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80',
    ],
    inStock: true,
    stockCount: 18,
    colorOptions: [
      { name: 'Khaki',       hex: '#C4A882' },
      { name: 'Olive Green', hex: '#6B7C45' },
      { name: 'Navy Blue',   hex: '#1B2631' },
    ],
    sizeOptions: [
      { label: '28', available: true },
      { label: '30', available: true },
      { label: '32', available: true },
      { label: '34', available: true },
      { label: '36', available: true },
    ],
    tags: ['chinos', 'trousers', 'men', 'slim-fit', 'smart-casual'],
    features: ['Stretch twill fabric', 'Slim tapered fit', 'Mid-rise waist', 'Two side pockets', 'Belt loop waistband'],
    isBestSeller: false,
    isNewArrival: true,
    isFlashDeal: false,
    rating: 4.5,
    reviewCount: 19,
    material: '97% Cotton, 3% Elastane',
    sku: 'FS-MC-002',
    createdAt: new Date().toISOString(),
  },

  // ── Shoes ──────────────────────────────────────────────────────────────────
  {
    name: 'Block Heel Pumps',
    category: 'shoes',
    categoryName: 'Shoes',
    description: 'Elegant block heel pumps with a pointed toe and stable 7cm heel. Crafted from genuine leather upper with a cushioned insole for all-day wear comfort. A versatile pair that elevates any outfit from casual to formal.',
    shortDescription: 'Genuine leather block heel pumps with cushioned insole.',
    priceNGN: 38000,
    images: [
      'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80',
      'https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?w=600&q=80',
    ],
    inStock: true,
    stockCount: 12,
    colorOptions: [
      { name: 'Black',  hex: '#1A1A1A' },
      { name: 'Nude',   hex: '#D4A47C' },
      { name: 'Crimson', hex: '#C0392B' },
    ],
    sizeOptions: [
      { label: '36', available: true },
      { label: '37', available: true },
      { label: '38', available: true },
      { label: '39', available: true },
      { label: '40', available: true },
      { label: '41', available: false },
    ],
    tags: ['heels', 'pumps', 'shoes', 'women', 'formal', 'leather'],
    features: ['Genuine leather upper', 'Block heel 7cm', 'Pointed toe', 'Cushioned insole', 'Non-slip sole'],
    isBestSeller: true,
    isNewArrival: false,
    isFlashDeal: false,
    rating: 4.9,
    reviewCount: 41,
    material: 'Genuine Leather',
    sku: 'FS-SH-001',
    createdAt: new Date().toISOString(),
  },
  {
    name: 'White Leather Sneakers',
    category: 'shoes',
    categoryName: 'Shoes',
    description: 'Clean, minimalist white leather sneakers with a rubber vulcanised sole. Features a low-profile silhouette, padded ankle collar, and removable insole. A timeless sneaker that works with jeans, chinos, or even tailored trousers.',
    shortDescription: 'Minimalist white leather sneakers — endlessly versatile.',
    priceNGN: 32000,
    originalPriceNGN: 40000,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
      'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&q=80',
    ],
    inStock: true,
    stockCount: 22,
    colorOptions: [
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Cream', hex: '#FFF8E7' },
    ],
    sizeOptions: [
      { label: '38', available: true },
      { label: '39', available: true },
      { label: '40', available: true },
      { label: '41', available: true },
      { label: '42', available: true },
      { label: '43', available: true },
      { label: '44', available: true },
    ],
    tags: ['sneakers', 'white', 'leather', 'casual', 'unisex'],
    features: ['Leather upper', 'Rubber vulcanised sole', 'Padded collar', 'Removable insole', 'Lace-up closure'],
    isBestSeller: false,
    isNewArrival: false,
    isFlashDeal: true,
    flashDiscountPercent: 20,
    rating: 4.7,
    reviewCount: 56,
    material: 'Genuine Leather Upper, Rubber Sole',
    sku: 'FS-SH-002',
    createdAt: new Date().toISOString(),
  },

  // ── Bags ───────────────────────────────────────────────────────────────────
  {
    name: 'Structured Tote Bag',
    category: 'bags',
    categoryName: 'Bags',
    description: 'A sophisticated structured tote in premium pebbled leather with a spacious interior. Features two open compartments, a central zip compartment, and a detachable zip pouch. Double leather handles with 25cm drop for comfortable shoulder carry.',
    shortDescription: 'Premium pebbled leather structured tote with spacious interior.',
    priceNGN: 45000,
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80',
    ],
    inStock: true,
    stockCount: 8,
    colorOptions: [
      { name: 'Black',  hex: '#1A1A1A' },
      { name: 'Tan',    hex: '#C4956A' },
      { name: 'Crimson', hex: '#C0392B' },
    ],
    tags: ['tote', 'bag', 'leather', 'work', 'structured'],
    features: ['Pebbled leather exterior', 'Three internal compartments', 'Detachable zip pouch', 'Double handles', 'Gold-tone hardware'],
    isBestSeller: true,
    isNewArrival: false,
    isFlashDeal: false,
    rating: 4.9,
    reviewCount: 28,
    material: 'Premium Pebbled Leather',
    sku: 'FS-BG-001',
    createdAt: new Date().toISOString(),
  },
  {
    name: 'Mini Crossbody Bag',
    category: 'bags',
    categoryName: 'Bags',
    description: 'A compact yet stylish mini crossbody bag with an adjustable strap. The quilted exterior adds texture and depth, while the gold-tone chain detail elevates the look. Perfect for evenings out or when you want to travel light during the day.',
    shortDescription: 'Quilted mini crossbody bag with gold-tone chain detail.',
    priceNGN: 20000,
    images: [
      'https://images.unsplash.com/photo-1591561954555-607968c989ab?w=600&q=80',
      'https://images.unsplash.com/photo-1575032617751-6ddec2089882?w=600&q=80',
    ],
    inStock: true,
    stockCount: 14,
    colorOptions: [
      { name: 'Black',       hex: '#1A1A1A' },
      { name: 'Dusty Pink',  hex: '#E8B4B8' },
      { name: 'Amber',       hex: '#F5A623' },
    ],
    tags: ['crossbody', 'mini', 'bag', 'evening', 'quilted'],
    features: ['Quilted exterior', 'Adjustable crossbody strap', 'Gold-tone chain', 'Zip closure', 'Interior card slot'],
    isBestSeller: false,
    isNewArrival: true,
    isFlashDeal: false,
    rating: 4.6,
    reviewCount: 17,
    material: 'Faux Leather with Textile Lining',
    sku: 'FS-BG-002',
    createdAt: new Date().toISOString(),
  },

  // ── Accessories ────────────────────────────────────────────────────────────
  {
    name: 'Gold Layered Necklace',
    category: 'accessories',
    categoryName: 'Accessories',
    description: 'A delicate three-layer gold necklace set with varying chain lengths for an effortless layered look. Features a dainty pendant charm on the longest layer. Made with 18K gold-plated brass for a long-lasting lustrous finish.',
    shortDescription: 'Three-layer 18K gold-plated necklace with dainty pendant.',
    priceNGN: 12000,
    images: [
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80',
      'https://images.unsplash.com/photo-1573408301185-9519f94816b5?w=600&q=80',
    ],
    inStock: true,
    stockCount: 30,
    colorOptions: [
      { name: 'Gold',       hex: '#F5A623' },
      { name: 'Rose Gold',  hex: '#B76E79' },
      { name: 'Silver',     hex: '#C0C0C0' },
    ],
    tags: ['necklace', 'gold', 'layered', 'jewellery', 'accessories', 'women'],
    features: ['18K gold plating', 'Three-layer design', 'Dainty pendant', 'Lobster claw clasp', 'Adjustable length'],
    isBestSeller: false,
    isNewArrival: true,
    isFlashDeal: false,
    rating: 4.8,
    reviewCount: 22,
    material: '18K Gold-Plated Brass',
    sku: 'FS-AC-001',
    createdAt: new Date().toISOString(),
  },
  {
    name: 'Silk Scrunchie Set',
    category: 'accessories',
    categoryName: 'Accessories',
    description: 'A luxurious set of five 100% silk scrunchies in complementary colours. Silk scrunchies are gentler on hair than elastic bands, reducing breakage and frizz while creating beautiful high ponytails and buns. A must-have hair accessory.',
    shortDescription: '100% silk scrunchie set of 5 — gentle on hair, great for styling.',
    priceNGN: 8000,
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80',
      'https://images.unsplash.com/photo-1619451334792-150fd785ee74?w=600&q=80',
    ],
    inStock: true,
    stockCount: 50,
    colorOptions: [
      { name: 'Mixed Neutrals', hex: '#D4A47C' },
      { name: 'Mixed Brights',  hex: '#E74C3C' },
      { name: 'Mixed Pastels',  hex: '#F4A7B9' },
    ],
    tags: ['scrunchie', 'hair', 'silk', 'accessories', 'set'],
    features: ['100% Pure Silk', 'Set of 5', 'Reduces hair breakage', 'Multiple style options', 'Gift-ready packaging'],
    isBestSeller: false,
    isNewArrival: false,
    isFlashDeal: true,
    flashDiscountPercent: 15,
    rating: 4.7,
    reviewCount: 38,
    material: '100% Mulberry Silk',
    sku: 'FS-AC-002',
    createdAt: new Date().toISOString(),
  },

  // ── Kids ───────────────────────────────────────────────────────────────────
  {
    name: 'Kids Party Dress',
    category: 'kids',
    categoryName: 'Kids',
    description: 'A gorgeous tulle party dress for girls featuring a satin bodice and full layered skirt. The delicate bow detail at the back adds a touch of elegance. Machine washable and comfortable enough to wear for extended celebrations.',
    shortDescription: 'Satin bodice tulle party dress for girls with bow detail.',
    priceNGN: 15000,
    images: [
      'https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=80',
      'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=600&q=80',
    ],
    inStock: true,
    stockCount: 10,
    colorOptions: [
      { name: 'Blush Pink',  hex: '#F4A7B9' },
      { name: 'Ivory White', hex: '#FAFAFA' },
      { name: 'Crimson',     hex: '#C0392B' },
    ],
    sizeOptions: [
      { label: '2-3 yrs', available: true },
      { label: '4-5 yrs', available: true },
      { label: '6-7 yrs', available: true },
      { label: '8-9 yrs', available: true },
    ],
    tags: ['kids', 'dress', 'girls', 'party', 'tulle'],
    features: ['Satin bodice', 'Layered tulle skirt', 'Back bow detail', 'Zip closure', 'Machine washable'],
    isBestSeller: false,
    isNewArrival: true,
    isFlashDeal: false,
    rating: 4.8,
    reviewCount: 14,
    material: 'Satin Bodice, Tulle Skirt, Polyester Lining',
    sku: 'FS-KD-001',
    createdAt: new Date().toISOString(),
  },
  {
    name: 'Boys Polo Set',
    category: 'kids',
    categoryName: 'Kids',
    description: 'A smart two-piece polo shirt and chino shorts set for boys. The polo features a classic collar with contrast-tipped detail, while the matching shorts have an elasticated waist for easy dressing. Perfect for school events, family outings, and casual parties.',
    shortDescription: 'Smart two-piece polo and chino shorts set for boys.',
    priceNGN: 13500,
    images: [
      'https://images.unsplash.com/photo-1519278409-1f56fdda7fe5?w=600&q=80',
      'https://images.unsplash.com/photo-1543087903-1ac2364c7188?w=600&q=80',
    ],
    inStock: true,
    stockCount: 16,
    colorOptions: [
      { name: 'Navy / Khaki',  hex: '#1B2631' },
      { name: 'White / Navy',  hex: '#FFFFFF' },
      { name: 'Crimson / White', hex: '#C0392B' },
    ],
    sizeOptions: [
      { label: '2-3 yrs', available: true },
      { label: '4-5 yrs', available: true },
      { label: '6-7 yrs', available: true },
      { label: '8-9 yrs', available: true },
      { label: '10-11 yrs', available: false },
    ],
    tags: ['kids', 'boys', 'polo', 'set', 'smart-casual'],
    features: ['Two-piece set', 'Classic polo collar', 'Contrast-tipped detail', 'Elasticated waist shorts', 'Machine washable'],
    isBestSeller: true,
    isNewArrival: false,
    isFlashDeal: false,
    rating: 4.6,
    reviewCount: 9,
    material: '100% Cotton Pique',
    sku: 'FS-KD-002',
    createdAt: new Date().toISOString(),
  },
];

// ─── Seed runner ──────────────────────────────────────────────────────────────
// This block runs only when this file is executed directly (not imported)
async function runSeed() {
  console.log('🌱 Folsey Limited — Seeding database with sample products...\n');

  try {
    // Dynamic import to avoid issues when file is imported as a module
    const { neon } = await import('@neondatabase/serverless');

    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL environment variable is not set.');
    }

    const sql = neon(databaseUrl);

    for (const product of SEED_PRODUCTS) {
      const id = `fs-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await sql`
        INSERT INTO products (
          id, name, category, category_name, description, short_description,
          price_ngn, original_price_ngn, images, in_stock, stock_count,
          color_options, size_options, tags, features,
          is_best_seller, is_new_arrival, is_flash_deal, flash_discount_percent,
          rating, review_count, material, sku, created_at
        ) VALUES (
          ${id},
          ${product.name},
          ${product.category},
          ${product.categoryName},
          ${product.description},
          ${product.shortDescription},
          ${product.priceNGN},
          ${product.originalPriceNGN ?? null},
          ${JSON.stringify(product.images)},
          ${product.inStock},
          ${product.stockCount},
          ${JSON.stringify(product.colorOptions)},
          ${JSON.stringify(product.sizeOptions ?? [])},
          ${JSON.stringify(product.tags ?? [])},
          ${JSON.stringify(product.features ?? [])},
          ${product.isBestSeller ?? false},
          ${product.isNewArrival ?? false},
          ${product.isFlashDeal ?? false},
          ${product.flashDiscountPercent ?? null},
          ${product.rating},
          ${product.reviewCount},
          ${product.material ?? null},
          ${product.sku ?? null},
          ${product.createdAt ?? new Date().toISOString()}
        )
        ON CONFLICT (id) DO NOTHING
      `;
      console.log(`  ✓ Inserted: ${product.name}`);
    }

    console.log(`\n✅ Seed complete — ${SEED_PRODUCTS.length} products inserted.`);
  } catch (err: any) {
    console.error('\n❌ Seed failed:', err.message || err);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  void runSeed();
}
