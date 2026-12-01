'use client';

import React, { useEffect, useRef } from 'react';
import { X, Search } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export const SearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, filters, setFilter, filteredProducts, selectProduct } = useShop();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) setTimeout(() => inputRef.current?.focus(), 100);
  }, [isSearchOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsSearchOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [setIsSearchOpen]);

  if (!isSearchOpen) return null;

  const results = filters.searchQuery.trim() ? filteredProducts.slice(0, 8) : [];

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center pt-16 px-4 pb-safe" role="dialog" aria-label="Search">
      <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl animate-fade-in overflow-hidden">
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-red-50">
          <Search size={20} className="text-[#C0392B] flex-shrink-0" />
          <input
            ref={inputRef}
            type="search"
            placeholder="Search clothes, shoes, bags, accessories..."
            value={filters.searchQuery}
            onChange={e => setFilter('searchQuery', e.target.value)}
            className="flex-1 text-base outline-none text-[#1A1A1A] placeholder-gray-400 bg-transparent"
            aria-label="Search products"
          />
          <button onClick={() => { setIsSearchOpen(false); setFilter('searchQuery', ''); }} className="text-gray-400 hover:text-[#C0392B] transition-colors" aria-label="Close search">
            <X size={20} />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[55dvh] overflow-y-auto">
          {results.length > 0 ? (
            <div className="p-2">
              {results.map(product => (
                <button
                  key={product.id}
                  onClick={() => { selectProduct(product.id); setIsSearchOpen(false); setFilter('searchQuery', ''); }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 transition-colors text-left"
                >
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#fdeaea] to-[#fbd5d5] flex-shrink-0 overflow-hidden">
                    {product.images[0]
                      ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" loading="lazy" />
                      : <div className="w-full h-full flex items-center justify-center text-lg">👗</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#F5A623] uppercase tracking-wide">{product.categoryName}</p>
                    <p className="text-sm font-semibold text-[#1A1A1A] truncate">{product.name}</p>
                  </div>
                  <p className="text-sm font-bold text-[#C0392B] flex-shrink-0">₦{product.priceNGN.toLocaleString()}</p>
                </button>
              ))}
            </div>
          ) : filters.searchQuery.trim() ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">🔍</div>
              <p className="text-gray-600 font-semibold">No results for &ldquo;{filters.searchQuery}&rdquo;</p>
              <p className="text-gray-400 text-sm mt-1">Try searching for clothes, shoes, bags or accessories</p>
            </div>
          ) : (
            <div className="p-5">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Popular Categories</p>
              <div className="flex flex-wrap gap-2">
                {['Women', 'Men', 'Shoes', 'Bags', 'Accessories', 'Kids'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilter('searchQuery', cat)}
                    className="px-4 py-2.5 bg-red-50 text-[#C0392B] text-xs font-semibold rounded-full hover:bg-red-100 transition-colors active:scale-95 min-h-[44px]"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
