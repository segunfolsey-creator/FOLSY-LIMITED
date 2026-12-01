'use client';

import React, { useState } from 'react';
import { ArrowLeft, ShoppingBag, Heart, Star, Share2, Shield, Truck, RotateCcw, CheckCircle } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export const ProductDetailPage: React.FC = () => {
  const { selectedProduct, addToCart, toggleWishlist, isInWishlist, setActiveTab, formatPrice, reviews, setIsReviewModalOpen } = useShop();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize,  setSelectedSize]  = useState('');
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);

  if (!selectedProduct) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => setActiveTab('shop')} className="text-[#C0392B] font-bold flex items-center gap-2"><ArrowLeft size={16} /> Back to Shop</button>
      </div>
    );
  }

  const p = selectedProduct;
  const inWishlist = isInWishlist(p.id);
  const productReviews = reviews.filter(r => r.productId === p.id);

  const handleAddToCart = () => {
    addToCart(p, quantity, selectedColor || p.colorOptions[0]?.name, selectedSize || p.sizeOptions?.[0]?.label);
  };

  return (
    <div className="min-h-screen bg-[#FFF8F8] py-6 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Back */}
        <button onClick={() => setActiveTab('shop')} className="flex items-center gap-2 text-[#C0392B] text-sm font-semibold mb-6 hover:gap-3 transition-all">
          <ArrowLeft size={16} /> Back to Shop
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Images */}
          <div className="space-y-3">
            <div className="aspect-square bg-gradient-to-br from-[#ffeaea] to-[#ffd5d5] rounded-3xl overflow-hidden">
              {p.images[selectedImage] && !imgError ? (
                <img src={p.images[selectedImage]} alt={p.name} className="w-full h-full object-cover" onError={() => setImgError(true)} />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl">👗</div>
              )}
            </div>
            {p.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {p.images.map((img, i) => (
                  <button key={i} onClick={() => { setSelectedImage(i); setImgError(false); }}
                    className={`w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${selectedImage === i ? 'border-[#C0392B]' : 'border-transparent hover:border-red-200'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-5">
            <div>
              <p className="text-[#F5A623] text-xs font-bold uppercase tracking-[3px] mb-2">{p.categoryName}</p>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1A1A1A] leading-tight mb-2">{p.name}</h1>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map(s => <Star key={s} size={14} className={s <= Math.round(p.rating) ? 'fill-[#F5A623] text-[#F5A623]' : 'text-gray-200'} />)}
                </div>
                <span className="text-sm text-gray-500">{p.rating} ({p.reviewCount} reviews)</span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="font-heading text-3xl font-bold text-[#C0392B]">{formatPrice(p.priceNGN)}</span>
              {p.originalPriceNGN && (
                <>
                  <span className="text-lg text-gray-400 line-through">{formatPrice(p.originalPriceNGN)}</span>
                  <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">
                    {Math.round((1 - p.priceNGN / p.originalPriceNGN) * 100)}% OFF
                  </span>
                </>
              )}
            </div>

            <p className="text-gray-600 text-sm leading-relaxed">{p.description}</p>

            {/* Colors */}
            {p.colorOptions.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">
                  Color {selectedColor && <span className="text-[#C0392B] normal-case font-normal">— {selectedColor}</span>}
                </p>
                <div className="flex gap-2 flex-wrap">
                  {p.colorOptions.map(c => (
                    <button key={c.name} title={c.name} onClick={() => setSelectedColor(c.name)}
                      className={`w-10 h-10 rounded-full border-4 transition-all active:scale-95 ${selectedColor === c.name ? 'border-[#C0392B] scale-110' : 'border-white shadow ring-1 ring-gray-200 hover:scale-105'}`}
                      style={{ backgroundColor: c.hex }}
                      aria-label={c.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {p.sizeOptions && p.sizeOptions.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">Size</p>
                <div className="flex gap-2 flex-wrap">
                  {p.sizeOptions.map(s => (
                    <button key={s.label} onClick={() => s.available && setSelectedSize(s.label)} disabled={!s.available}
                      className={`px-4 py-2 rounded-xl border-2 text-sm font-bold transition-all ${
                        !s.available ? 'border-gray-100 text-gray-300 cursor-not-allowed line-through'
                        : selectedSize === s.label ? 'border-[#C0392B] bg-[#ffeaea] text-[#C0392B]'
                        : 'border-gray-200 text-gray-700 hover:border-[#C0392B]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">Quantity</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-11 h-11 rounded-full border-2 border-[#C0392B] text-[#C0392B] flex items-center justify-center hover:bg-[#C0392B] hover:text-white transition-colors font-bold active:scale-95">−</button>
                <span className="text-lg font-bold w-8 text-center">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(p.stockCount, q + 1))} className="w-11 h-11 rounded-full border-2 border-[#C0392B] text-[#C0392B] flex items-center justify-center hover:bg-[#C0392B] hover:text-white transition-colors font-bold active:scale-95">+</button>
                <span className="text-xs text-gray-400 ml-2">{p.stockCount} in stock</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex gap-3">
              <button onClick={handleAddToCart} disabled={!p.inStock}
                className={`flex-1 flex items-center justify-center gap-2 font-bold py-3.5 rounded-full transition-all text-sm ${
                  p.inStock ? 'bg-[#C0392B] hover:bg-[#922B21] text-white hover:shadow-lg hover:shadow-red-300' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <ShoppingBag size={18} /> {p.inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>
              <button onClick={() => toggleWishlist(p.id)}
                className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all ${
                  inWishlist ? 'border-red-500 bg-red-500 text-white' : 'border-gray-200 text-gray-500 hover:border-red-400 hover:text-red-500'
                }`}
                aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart size={18} className={inWishlist ? 'fill-current' : ''} />
              </button>
              <button onClick={() => navigator.share?.({ title: p.name, url: window.location.href })}
                className="w-12 h-12 rounded-full border-2 border-gray-200 text-gray-500 hover:border-[#C0392B] hover:text-[#C0392B] flex items-center justify-center transition-all"
                aria-label="Share"
              >
                <Share2 size={18} />
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-1 xs:grid-cols-3 gap-3 pt-2">
              {[
                { icon: Shield, label: 'Secure Payment' },
                { icon: Truck, label: 'Fast Delivery' },
                { icon: RotateCcw, label: 'Easy Returns' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex xs:flex-col flex-row items-center gap-2 xs:gap-1.5 p-3 bg-red-50 rounded-xl text-center">
                  <Icon size={18} className="text-[#C0392B] flex-shrink-0" />
                  <span className="text-xs font-semibold text-gray-600">{label}</span>
                </div>
              ))}
            </div>

            {/* Features */}
            {p.features && p.features.length > 0 && (
              <div className="bg-white rounded-2xl p-4 border border-red-50">
                <h3 className="font-heading font-semibold text-[#1A1A1A] mb-3 text-sm">Product Details</h3>
                <ul className="space-y-2">
                  {p.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle size={14} className="text-[#F5A623] flex-shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading text-xl font-bold text-[#1A1A1A]">Customer Reviews ({productReviews.length})</h2>
            <button onClick={() => setIsReviewModalOpen(true)} className="text-sm font-bold text-[#C0392B] border border-[#C0392B] px-4 py-2 rounded-full hover:bg-[#C0392B] hover:text-white transition-all">
              Write a Review
            </button>
          </div>
          {productReviews.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-2xl border border-red-50">
              <p className="text-gray-500">No reviews yet. Be the first to review this product!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {productReviews.map(review => (
                <div key={review.id} className="bg-white rounded-2xl p-5 border border-red-50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C0392B] to-[#F5A623] flex items-center justify-center text-white text-xs font-bold">
                        {review.userName.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-sm text-[#1A1A1A]">{review.userName}</span>
                    </div>
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(s => <Star key={s} size={11} className={s <= review.rating ? 'fill-[#F5A623] text-[#F5A623]' : 'text-gray-200'} />)}
                    </div>
                  </div>
                  {review.title && <p className="font-semibold text-sm text-[#1A1A1A] mb-1">{review.title}</p>}
                  <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                  <p className="text-xs text-gray-400 mt-2">{new Date(review.date).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
