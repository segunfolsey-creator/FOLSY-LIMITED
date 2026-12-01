'use client';

import React, { useState, useEffect, useRef } from 'react';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { ProductCard } from './ProductCard';
import { ProductCategory } from '@/types';

const CATEGORIES: { value: ProductCategory; label: string; emoji: string }[] = [
  { value: 'all',             label: 'All Products',    emoji: '🛍️' },
  { value: 'women-clothing',  label: 'Women',           emoji: '👗' },
  { value: 'men-clothing',    label: 'Men',             emoji: '🧥' },
  { value: 'shoes',           label: 'Shoes',           emoji: '👠' },
  { value: 'bags',            label: 'Bags',            emoji: '👜' },
  { value: 'accessories',     label: 'Accessories',     emoji: '💍' },
  { value: 'kids',            label: 'Kids',            emoji: '🧒' },
];

// Background image or gradient per category
const CATEGORY_BACKGROUNDS: Record<ProductCategory, string | null> = {
  'all':            '/images/bg-all.jpg',
  'women-clothing': '/images/bg-women.jpg',
  'men-clothing':   '/images/bg-men.jpg',
  'shoes':          '/images/bg-shoes.jpg',
  'bags':           '/images/bg-bags.jpg',
  'accessories':    '/images/bg-accessories.jpg',
  'kids':           '/images/bg-kids.jpg',
};

// ── Skeleton card placeholder ────────────────────────────────────────────────
const SkeletonCard: React.FC = () => (
  <div className="bg-white rounded-2xl overflow-hidden border border-red-50 shadow-sm">
    <div className="h-52 sm:h-56 skeleton" />
    <div className="p-4 space-y-3">
      <div className="h-2.5 w-1/3 skeleton rounded-full" />
      <div className="h-4 w-4/5 skeleton rounded-full" />
      <div className="h-3 w-2/3 skeleton rounded-full" />
      <div className="flex justify-between items-center pt-1">
        <div className="h-5 w-1/3 skeleton rounded-full" />
        <div className="h-8 w-16 skeleton rounded-full" />
      </div>
    </div>
  </div>
);

export const ProductGrid: React.FC = () => {
  const { filteredProducts, filters, setFilter, resetFilters } = useShop();
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading]         = useState(false);
  const [revealKey, setRevealKey]     = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Show skeleton only when CHANGING category or sort (not on first render)
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setLoading(true);
    const t = setTimeout(() => {
      setLoading(false);
      setRevealKey(k => k + 1);
    }, 400);
    return () => clearTimeout(t);
  }, [filters.category, filters.sortBy]);

  // Scroll-reveal
  useEffect(() => {
    const container = gridRef.current;
    if (!container || loading) return;

    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }

    const setupReveal = setTimeout(() => {
      if (!gridRef.current) return;
      const targets = Array.from(
        gridRef.current.querySelectorAll<HTMLElement>('.reveal-ready')
      );
      if (targets.length === 0) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target as HTMLElement;
            const idx = targets.indexOf(el);
            el.style.animationDelay = `${idx * 55}ms`;
            el.classList.add('animate-scroll-reveal');
            el.classList.remove('reveal-ready');
            observer.unobserve(el);
          });
        },
        { threshold: 0.05, rootMargin: '0px' }
      );

      targets.forEach((el) => observer.observe(el));
      observerRef.current = observer;
    }, 80);

    return () => {
      clearTimeout(setupReveal);
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [revealKey, loading, filteredProducts.length]);

  const activeCount = [
    filters.category !== 'all',
    filters.inStockOnly,
    filters.onSaleOnly,
    filters.minRating > 0,
    filters.maxPriceNGN < 500000,
  ].filter(Boolean).length;

  const bgImage = CATEGORY_BACKGROUNDS[filters.category];

  return (
    <div
      className="relative rounded-3xl transition-all duration-700"
      style={bgImage ? {
        backgroundImage: `url(${bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      } : {}}
    >
      {/* Dark overlay so text and cards remain readable over the image */}
      {bgImage && (
        <div className="absolute inset-0 rounded-3xl bg-[#0a0000]/70 backdrop-blur-[1px]" />
      )}

      {/* All content sits above the overlay */}
      <div className={`relative z-10 ${bgImage ? 'p-6 sm:p-8' : ''}`}>
        {/* ── Header row ──────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in">
          <div>
            <p className="text-[#F5A623] text-xs font-bold tracking-[3px] uppercase mb-1">Our Collection</p>
            <h2 className={`font-heading text-2xl sm:text-3xl font-bold ${bgImage ? 'text-white' : 'text-[#1A1A1A]'}`}>
              Shop <span className="text-[#F5A623]">Fashion</span>
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <select
                value={filters.sortBy}
                onChange={e => setFilter('sortBy', e.target.value)}
                className="appearance-none bg-white border border-red-100 rounded-xl px-4 py-2 pr-8 text-sm font-semibold text-[#1A1A1A] outline-none focus:border-[#C0392B] cursor-pointer transition-all"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low → High</option>
                <option value="price-high">Price: High → Low</option>
                <option value="rating">Top Rated</option>
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            <button
              onClick={() => setShowFilters(o => !o)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                showFilters || activeCount > 0
                  ? 'bg-[#C0392B] text-white border-[#C0392B]'
                  : 'bg-white text-[#1A1A1A] border-red-100 hover:border-[#C0392B]'
              }`}
            >
              <SlidersHorizontal size={14} />
              Filters
              {activeCount > 0 && (
                <span className="bg-[#F5A623] text-[#1A1A1A] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {activeCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ── Category pills ──────────────────────────────────────────────────── */}
        <div className="flex gap-2 flex-wrap mb-6 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map(({ value, label, emoji }) => (
            <button
              key={value}
              onClick={() => setFilter('category', value)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border transition-all duration-200 whitespace-nowrap flex-shrink-0 hover:scale-105 active:scale-95 ${
                filters.category === value
                  ? 'bg-[#C0392B] text-white border-[#C0392B] shadow-md shadow-red-200'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-[#C0392B] hover:text-[#C0392B]'
              }`}
            >
              {emoji} {label}
            </button>
          ))}
        </div>

        {/* ── Filter panel ────────────────────────────────────────────────────── */}
        {showFilters && (
          <div className="bg-white rounded-2xl border border-red-100 p-5 mb-6 shadow-sm animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-semibold text-[#1A1A1A]">Filters</h3>
              <div className="flex items-center gap-3">
                {activeCount > 0 && (
                  <button onClick={resetFilters} className="text-xs text-[#C0392B] font-semibold hover:underline">Clear all</button>
                )}
                <button onClick={() => setShowFilters(false)}><X size={16} className="text-gray-400" /></button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Max Price</p>
                <input
                  type="range" min={1000} max={500000} step={500}
                  value={filters.maxPriceNGN}
                  onChange={e => setFilter('maxPriceNGN', Number(e.target.value))}
                  className="w-full accent-[#C0392B]"
                />
                <p className="text-sm font-semibold text-[#C0392B] mt-1">₦{filters.maxPriceNGN.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Min Rating</p>
                <div className="flex gap-1.5 flex-wrap">
                  {[0,3,4,5].map(r => (
                    <button
                      key={r}
                      onClick={() => setFilter('minRating', r)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all hover:scale-105 active:scale-95 ${
                        filters.minRating === r
                          ? 'bg-[#F5A623] text-[#1A1A1A] border-[#F5A623]'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-[#F5A623]'
                      }`}
                    >
                      {r === 0 ? 'All' : `${r}★+`}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Availability</p>
                <label className="flex items-center gap-2 cursor-pointer mb-2 group">
                  <input type="checkbox" checked={filters.inStockOnly} onChange={e => setFilter('inStockOnly', e.target.checked)} className="accent-[#C0392B] w-4 h-4" />
                  <span className="text-sm text-gray-700 group-hover:text-[#C0392B] transition-colors">In Stock Only</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" checked={filters.onSaleOnly} onChange={e => setFilter('onSaleOnly', e.target.checked)} className="accent-[#F5A623] w-4 h-4" />
                  <span className="text-sm text-gray-700 group-hover:text-[#F5A623] transition-colors">On Sale Only</span>
                </label>
              </div>
            </div>
          </div>
        )}

        <p className={`text-sm mb-5 ${bgImage ? 'text-white/70' : 'text-gray-500'}`}>
          Showing <span className={`font-bold ${bgImage ? 'text-[#F5A623]' : 'text-[#C0392B]'}`}>{filteredProducts.length}</span> products
        </p>

        {/* ── Product grid ────────────────────────────────────────────────────── */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="text-5xl mb-4">👗</div>
            <h3 className="font-heading text-xl font-semibold text-[#1A1A1A] mb-2">No products found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your filters.</p>
            <button
              onClick={resetFilters}
              className="bg-[#C0392B] text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-[#922B21] transition-all hover:scale-105 active:scale-95"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5"
          >
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="reveal-ready"
                style={{ animationFillMode: 'both' }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
