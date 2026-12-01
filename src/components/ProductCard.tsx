'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Heart, ShoppingBag, Star, Eye } from 'lucide-react';
import { Product } from '@/types';
import { useShop } from '@/context/ShopContext';

interface Props { product: Product; }

// Mini floating hearts that burst from the wishlist button
function HeartBurst({ active }: { active: boolean }) {
  if (!active) return null;
  const hearts = ['❤️', '🧡', '✨', '❤️', '🧡'];
  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible z-20" aria-hidden="true">
      {hearts.map((h, i) => (
        <span
          key={i}
          className="absolute text-xs select-none"
          style={{
            top: '50%',
            left: '50%',
            animation: `particle-float ${0.6 + i * 0.1}s ease-out forwards`,
            '--dur': `${0.6 + i * 0.1}s`,
            transform: `rotate(${i * 72}deg) translateY(-28px)`,
            opacity: 0,
            animationDelay: `${i * 40}ms`,
          } as React.CSSProperties}
        >
          {h}
        </span>
      ))}
    </div>
  );
}

// Ripple effect on add-to-cart click
interface RippleState { x: number; y: number; id: number; }

export const ProductCard: React.FC<Props> = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist, selectProduct, formatPrice } = useShop();

  const [imgError,    setImgError]    = useState(false);
  const [imgHovered,  setImgHovered]  = useState(false);
  const [heartBurst,  setHeartBurst]  = useState(false);
  const [ripples,     setRipples]     = useState<RippleState[]>([]);
  const [flyActive,   setFlyActive]   = useState(false);
  const [flyPos,      setFlyPos]      = useState({ x: 0, y: 0 });
  const cardRef       = useRef<HTMLDivElement>(null);
  const inWishlist    = isInWishlist(product.id);
  const hasSecondImg  = product.images.length > 1;

  // ── Wishlist toggle with heart burst ──────────────────────────────────────
  const handleWishlist = useCallback(() => {
    toggleWishlist(product.id);
    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 800);
  }, [toggleWishlist, product.id]);

  // ── Add to cart: ripple + mini image flies to cart ─────────────────────────
  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock) return;

    const btn   = e.currentTarget as HTMLElement;
    const rect  = btn.getBoundingClientRect();
    const x     = e.clientX - rect.left;
    const y     = e.clientY - rect.top;
    const id    = Date.now();
    setRipples(prev => [...prev, { x, y, id }]);
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 700);

    if (cardRef.current) {
      const cardRect = cardRef.current.getBoundingClientRect();
      const cartX = window.innerWidth - 80;
      const cartY = 60;
      setFlyPos({
        x: cartX - cardRect.left - cardRect.width / 2,
        y: cartY - cardRect.top  - cardRect.height / 2,
      });
      setFlyActive(true);
      setTimeout(() => setFlyActive(false), 800);
    }

    addToCart(product);
  }, [addToCart, product]);

  const currentImg   = imgHovered && hasSecondImg ? product.images[1] : product.images[0];
  const showFallback = !currentImg || imgError;

  return (
    <div
      ref={cardRef}
      className="group relative bg-white rounded-2xl overflow-hidden border border-red-50 hover:border-red-200 shadow-sm hover:shadow-xl hover:shadow-red-100 transition-all duration-300 hover:-translate-y-1.5"
    >
      {/* ── Badges ──────────────────────────────────────────────────────────── */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {product.isBestSeller && (
          <span className="bg-[#C0392B] text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">Best Seller</span>
        )}
        {product.isNewArrival && (
          <span className="bg-[#F5A623] text-[#1A1A1A] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">New Arrival</span>
        )}
        {product.flashDiscountPercent && (
          <span className="bg-red-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">-{product.flashDiscountPercent}%</span>
        )}
        {!product.inStock && (
          <span className="bg-gray-400 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">Sold Out</span>
        )}
      </div>

      {/* ── Wishlist button — 44px touch target ────────────────────────────── */}
      <div className="absolute top-2 right-2 z-10">
        <button
          onClick={handleWishlist}
          className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-md ${
            inWishlist
              ? 'bg-red-500 text-white scale-110 shadow-red-200'
              : 'bg-white/90 text-gray-400 hover:text-red-500 hover:bg-white hover:scale-110'
          }`}
          aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            size={16}
            className={`transition-all duration-300 ${inWishlist ? 'fill-current animate-heartbeat' : ''}`}
          />
          <HeartBurst active={heartBurst} />
        </button>
      </div>

      {/* ── Product image ────────────────────────────────────────────────────── */}
      <div
        className="relative h-52 sm:h-56 bg-gradient-to-br from-[#ffeaea] to-[#ffd5d5] overflow-hidden cursor-pointer"
        onClick={() => selectProduct(product.id)}
        onMouseEnter={() => setImgHovered(true)}
        onMouseLeave={() => setImgHovered(false)}
      >
        {!showFallback ? (
          <>
            {/* Primary image */}
            <img
              src={product.images[0]}
              alt={product.name}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                imgHovered && hasSecondImg
                  ? 'opacity-0 scale-105'
                  : 'opacity-100 scale-100 group-hover:scale-105'
              }`}
              onError={() => setImgError(true)}
              loading="lazy"
            />
            {/* Secondary image (swap on hover) */}
            {hasSecondImg && (
              <img
                src={product.images[1]}
                alt={`${product.name} — alternate view`}
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                  imgHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
                }`}
                loading="lazy"
              />
            )}
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#C0392B]">
            <span className="text-5xl mb-2">👗</span>
            <span className="text-xs font-semibold text-[#C0392B] tracking-wide uppercase">Fashion</span>
          </div>
        )}

        {/* Fly-to-cart particle */}
        {flyActive && !showFallback && (
          <img
            src={product.images[0]}
            alt=""
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 w-12 h-12 rounded-full object-cover shadow-lg border-2 border-[#F5A623] pointer-events-none z-30 animate-fly-to-cart"
            style={{
              '--fly-x': `${flyPos.x}px`,
              '--fly-y': `${flyPos.y}px`,
            } as React.CSSProperties}
          />
        )}

        {/* Hover overlay — desktop only */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#C0392B]/70 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 hidden sm:flex items-end justify-center gap-2 pb-4">
          <button
            onClick={e => { e.stopPropagation(); selectProduct(product.id); }}
            className="flex items-center gap-1.5 bg-white text-[#C0392B] text-xs font-bold px-3 py-2 rounded-full hover:bg-red-50 transition-colors shadow-md"
          >
            <Eye size={12} /> Quick View
          </button>
          {product.inStock && (
            <button
              onClick={handleAddToCart}
              className="relative flex items-center gap-1.5 bg-[#F5A623] text-[#1A1A1A] text-xs font-bold px-3 py-2 rounded-full hover:bg-[#d4901d] transition-colors shadow-md overflow-hidden"
            >
              <ShoppingBag size={12} /> Add to Cart
              {ripples.map(r => (
                <span
                  key={r.id}
                  className="absolute rounded-full bg-white/50 w-4 h-4 animate-ripple pointer-events-none"
                  style={{ left: r.x - 8, top: r.y - 8 }}
                />
              ))}
            </button>
          )}
        </div>

        {/* Mobile quick-view button */}
        <button
          onClick={e => { e.stopPropagation(); selectProduct(product.id); }}
          className="absolute bottom-2 left-2 sm:hidden flex items-center gap-1 bg-white/90 text-[#C0392B] text-[10px] font-bold px-2.5 py-1.5 rounded-full shadow-md backdrop-blur-sm"
        >
          <Eye size={11} /> View
        </button>
      </div>

      {/* ── Info ─────────────────────────────────────────────────────────────── */}
      <div className="p-4">
        <p className="text-[10px] font-bold text-[#F5A623] uppercase tracking-[2px] mb-1">{product.categoryName}</p>
        <h3
          className="font-heading text-sm font-semibold text-[#1A1A1A] leading-snug mb-2 cursor-pointer hover:text-[#C0392B] transition-colors line-clamp-2"
          onClick={() => selectProduct(product.id)}
        >
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <div className="flex gap-0.5">
            {[1,2,3,4,5].map(star => (
              <Star
                key={star}
                size={11}
                className={star <= Math.round(product.rating) ? 'fill-[#F5A623] text-[#F5A623]' : 'text-gray-200'}
              />
            ))}
          </div>
          <span className="text-[10px] text-gray-400">({product.reviewCount})</span>
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-heading font-bold text-[#C0392B] text-base">{formatPrice(product.priceNGN)}</span>
            {product.originalPriceNGN && (
              <span className="ml-1.5 text-xs text-gray-400 line-through">{formatPrice(product.originalPriceNGN)}</span>
            )}
          </div>

          {/* Bottom Add button */}
          <button
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className={`relative flex items-center gap-1 text-xs font-bold px-3 py-2.5 rounded-full transition-all overflow-hidden min-h-[44px] ${
              product.inStock
                ? 'bg-[#C0392B] hover:bg-[#922B21] text-white hover:-translate-y-0.5 hover:shadow-md hover:shadow-red-300 active:scale-95'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            <ShoppingBag size={12} />
            {product.inStock ? 'Add' : 'Sold Out'}
            {ripples.map(r => (
              <span
                key={r.id}
                className="absolute rounded-full bg-white/30 w-4 h-4 animate-ripple pointer-events-none"
                style={{ left: r.x - 8, top: r.y - 8 }}
              />
            ))}
          </button>
        </div>

        {/* Color swatches */}
        {product.colorOptions.length > 0 && (
          <div className="flex gap-2 mt-3">
            {product.colorOptions.slice(0, 5).map(c => (
              <button
                key={c.name}
                title={c.name}
                className="w-5 h-5 rounded-full border-2 border-white shadow-sm ring-1 ring-gray-200 hover:ring-[#C0392B] hover:scale-125 transition-all cursor-pointer"
                style={{ backgroundColor: c.hex }}
                aria-label={c.name}
              />
            ))}
            {product.colorOptions.length > 5 && (
              <span className="text-[9px] text-gray-400 self-center">+{product.colorOptions.length - 5}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
