'use client';

import React from 'react';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export const WishlistPage: React.FC = () => {
  const { wishlist, products, toggleWishlist, addToCart, selectProduct, setActiveTab, formatPrice } = useShop();
  const wishlistProducts = products.filter(p => wishlist.includes(p.id));

  if (wishlistProducts.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center py-12">
        <Heart size={56} className="text-red-200 mb-4" />
        <h2 className="font-heading text-2xl font-bold text-[#1A1A1A] mb-2">Your wishlist is empty</h2>
        <p className="text-gray-500 mb-6">Save items you love and shop them later.</p>
        <button onClick={() => setActiveTab('shop')} className="bg-[#C0392B] text-white px-8 py-3 rounded-full font-bold hover:bg-[#922B21] transition-colors">
          Browse Collection
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-[#F5A623] text-xs font-bold tracking-[3px] uppercase mb-1">Saved Items</p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
            My Wishlist <span className="text-[#C0392B]">({wishlistProducts.length})</span>
          </h1>
        </div>
        <button
          onClick={() => { wishlistProducts.forEach(p => p.inStock && addToCart(p)); }}
          className="flex items-center gap-2 bg-[#C0392B] text-white px-5 py-2.5 rounded-full text-sm font-bold hover:bg-[#922B21] transition-colors active:scale-95"
        >
          <ShoppingBag size={16} /> Add All to Cart
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {wishlistProducts.map(product => (
          <div key={product.id} className="group bg-white rounded-2xl overflow-hidden border border-red-50 hover:border-red-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            {/* Image */}
            <div
              className="relative h-48 bg-gradient-to-br from-[#ffeaea] to-[#ffd5d5] cursor-pointer overflow-hidden"
              onClick={() => selectProduct(product.id)}
            >
              {product.images[0] ? (
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-5xl">👗</div>
              )}
              {!product.inStock && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <span className="bg-white text-gray-700 text-xs font-bold px-3 py-1 rounded-full">Out of Stock</span>
                </div>
              )}
              {/* Remove */}
              <button
                onClick={e => { e.stopPropagation(); toggleWishlist(product.id); }}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600"
                aria-label="Remove from wishlist"
              >
                <Trash2 size={13} />
              </button>
            </div>
            {/* Info */}
            <div className="p-4">
              <p className="text-[10px] font-bold text-[#F5A623] uppercase tracking-[2px] mb-1">{product.categoryName}</p>
              <h3 className="font-heading text-sm font-semibold text-[#1A1A1A] mb-3 line-clamp-2 cursor-pointer hover:text-[#C0392B] transition-colors" onClick={() => selectProduct(product.id)}>
                {product.name}
              </h3>
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading font-bold text-[#C0392B]">{formatPrice(product.priceNGN)}</span>
                <button
                  onClick={() => product.inStock ? addToCart(product) : undefined}
                  disabled={!product.inStock}
                  className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full transition-all ${
                    product.inStock
                      ? 'bg-[#C0392B] text-white hover:bg-[#922B21]'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <ShoppingBag size={12} /> {product.inStock ? 'Add' : 'Sold Out'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
