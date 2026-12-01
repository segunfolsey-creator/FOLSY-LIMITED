'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ShoppingBag, Search, User, Heart, Bell, Menu, X, LogOut, Shield, ChevronDown, Settings } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export const Header: React.FC = () => {
  const {
    cartCount, setIsCartOpen, setIsSearchOpen, setIsAuthModalOpen,
    setIsNotificationsOpen, unreadNotificationsCount,
    currentUser, logout, isManagerAuthenticated, setActiveTab,
    wishlist, activeTab, whatsappNumber, setIsSettingsOpen, mounted,
  } = useShop();

  const [scrolled,     setScrolled]     = useState(false);
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cartBounce,   setCartBounce]   = useState(false);
  const prevCartCount = useRef(cartCount);
  const dropdownRef   = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
      setDropdownOpen(false);
    }
  }, []);

  useEffect(() => {
    if (dropdownOpen) {
      document.addEventListener('pointerdown', handleClickOutside);
    } else {
      document.removeEventListener('pointerdown', handleClickOutside);
    }
    return () => document.removeEventListener('pointerdown', handleClickOutside);
  }, [dropdownOpen, handleClickOutside]);

  // Bounce cart icon on item add
  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setCartBounce(true);
      const t = setTimeout(() => setCartBounce(false), 600);
      prevCartCount.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCartCount.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile nav on tab change
  useEffect(() => { setMobileOpen(false); setDropdownOpen(false); }, [activeTab]);

  const navLinks = [
    { label: 'Home',    tab: 'home'    as const },
    { label: 'Shop',    tab: 'shop'    as const },
    { label: 'About',   tab: 'about'   as const },
    { label: 'Contact', tab: 'contact' as const },
  ];

  const whatsappLink = `https://wa.me/${whatsappNumber}?text=Hi%20Folsey%20Limited!%20I%20would%20like%20to%20know%20more%20about%20your%20products.`;

  return (
    <>
      {/* Announcement marquee */}
      <div className="bg-[#C0392B] text-white overflow-hidden py-2 relative z-50">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...Array(2)].map((_, i) => (
            <span key={i} className="inline-flex gap-10 px-6 text-xs font-semibold tracking-widest uppercase">
              <span>✦ Free delivery on orders above ₦30,000</span>
              <span>✦ Premium Fashion — Style. Elevated.</span>
              <span>✦ WhatsApp: +{whatsappNumber}</span>
              <span>✦ Clothes, Shoes, Bags &amp; Accessories</span>
              <span>✦ New arrivals every week</span>
              <span>✦ Shop women, men, kids &amp; more</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main navbar */}
      <header className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled ? 'bg-white/98 shadow-lg shadow-red-100/50 py-2' : 'bg-white/95 py-3'
      } backdrop-blur-md border-b border-red-50`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">

          {/* Logo — text only */}
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 flex-shrink-0 group"
            aria-label="Folsey Limited — Home"
          >
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="font-heading text-[#C0392B] font-bold text-xl tracking-wide">FOLSEY LIMITED</span>
              <span className="text-[#F5A623] text-[9px] font-bold tracking-[3px] uppercase">Style. Elevated.</span>
            </div>
            {/* Mobile: compact wordmark */}
            <span className="sm:hidden font-heading text-[#C0392B] font-bold text-lg tracking-wide">FOLSEY</span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
            {navLinks.map(({ label, tab }) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-sm font-semibold uppercase tracking-wide transition-colors relative pb-1 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-[#F5A623] after:transition-all after:duration-300 ${
                  activeTab === tab
                    ? 'text-[#C0392B] after:w-full'
                    : 'text-gray-700 hover:text-[#C0392B] after:w-0 hover:after:w-full'
                }`}
              >
                {label}
              </button>
            ))}
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm font-semibold text-[#25D366] hover:text-[#128C7E] transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              WhatsApp
            </a>
          </nav>

          {/* Action icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button onClick={() => setIsSearchOpen(true)} className="p-2.5 rounded-full hover:bg-red-50 text-gray-600 hover:text-[#C0392B] transition-colors" aria-label="Search">
              <Search size={20} />
            </button>

            <button onClick={() => setActiveTab('wishlist')} className="relative p-2.5 rounded-full hover:bg-red-50 text-gray-600 hover:text-[#C0392B] transition-colors hidden sm:flex" aria-label="Wishlist">
              <Heart size={20} />
              {mounted && wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#F5A623] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button onClick={() => setIsNotificationsOpen(true)} className="relative p-2.5 rounded-full hover:bg-red-50 text-gray-600 hover:text-[#C0392B] transition-colors hidden sm:flex" aria-label="Notifications">
              <Bell size={20} />
              {mounted && unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* User dropdown */}
            {!mounted ? (
              <button className="p-2.5 rounded-full hover:bg-red-50 text-gray-600 hover:text-[#C0392B] transition-colors" aria-label="Sign In">
                <User size={20} />
              </button>
            ) : currentUser ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(o => !o)}
                  className="flex items-center gap-1.5 p-1.5 rounded-full hover:bg-red-50 transition-colors"
                  aria-label="Account menu"
                  aria-expanded={dropdownOpen}
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C0392B] to-[#F5A623] flex items-center justify-center text-white text-xs font-bold ring-2 ring-red-200">
                    {currentUser.fullName.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown size={12} className={`text-gray-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-red-100 py-2 z-40 animate-fade-in">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-heading font-bold text-sm text-[#1A1A1A] truncate">{currentUser.fullName}</p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{currentUser.email}</p>
                      {currentUser.rewardPoints > 0 && (
                        <p className="text-xs text-[#F5A623] font-bold mt-1">⭐ {currentUser.rewardPoints} reward points</p>
                      )}
                    </div>
                    <button onClick={() => { setActiveTab('account'); setDropdownOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-red-50 hover:text-[#C0392B] flex items-center gap-2 transition-colors">
                      <User size={14} /> My Orders
                    </button>
                    <button onClick={() => { setActiveTab('wishlist'); setDropdownOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-red-50 hover:text-[#C0392B] flex items-center gap-2 transition-colors">
                      <Heart size={14} /> Wishlist
                    </button>
                    {isManagerAuthenticated && (
                      <button onClick={() => { setActiveTab('admin'); setDropdownOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-[#C0392B] font-bold hover:bg-red-50 flex items-center gap-2 transition-colors">
                        <Shield size={14} className="text-[#F5A623]" /> Dashboard
                      </button>
                    )}
                    <button
                      onClick={() => { setIsSettingsOpen(true); setDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-red-50 hover:text-[#C0392B] flex items-center gap-2 transition-colors"
                    >
                      <Settings size={14} /> Settings
                    </button>
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        onClick={() => { logout(); setDropdownOpen(false); setTimeout(() => setIsAuthModalOpen(true), 150); }}
                        className="w-full text-left px-4 py-2.5 text-sm text-gray-500 hover:bg-red-50 hover:text-[#C0392B] flex items-center gap-2 transition-colors"
                      >
                        <User size={14} /> Switch Account
                      </button>
                      <button onClick={() => { logout(); setDropdownOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2 transition-colors rounded-b-xl">
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => setIsAuthModalOpen(true)} className="p-2.5 rounded-full hover:bg-red-50 text-gray-600 hover:text-[#C0392B] transition-colors" aria-label="Sign In">
                <User size={20} />
              </button>
            )}

            {/* Cart button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className={`relative flex items-center gap-1.5 bg-[#C0392B] hover:bg-[#922B21] text-white px-3 py-2.5 rounded-full transition-all hover:scale-105 ml-1 shadow-md shadow-red-300/50 active:scale-95 ${cartBounce ? 'animate-cart-bounce' : ''}`}
              aria-label="Open cart"
            >
              <ShoppingBag size={18} />
              <span className="text-xs font-bold hidden sm:inline">Cart</span>
              {mounted && cartCount > 0 && (
                <span className={`absolute -top-1.5 -right-1.5 bg-[#F5A623] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center ${cartBounce ? 'animate-count-up' : ''}`}>
                  {cartCount}
                </span>
              )}
            </button>

            {/* Hamburger */}
            <button
              onClick={() => setMobileOpen(o => !o)}
              className="md:hidden p-2.5 rounded-full hover:bg-red-50 text-gray-600 transition-colors ml-1 active:scale-95"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-red-100 px-4 py-4 flex flex-col gap-1 animate-slide-down shadow-lg">
            {navLinks.map(({ label, tab }) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-left text-sm font-semibold uppercase tracking-wide py-3.5 px-4 rounded-xl ${
                  activeTab === tab ? 'bg-red-50 text-[#C0392B]' : 'text-gray-700 hover:bg-red-50 hover:text-[#C0392B]'
                } transition-colors`}
              >
                {label}
              </button>
            ))}
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-semibold text-[#25D366] py-3.5 px-4 rounded-xl hover:bg-green-50 transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              WhatsApp Business
            </a>
            <div className="border-t border-gray-100 pt-3 flex flex-col gap-1">
              {!currentUser ? (
                <button onClick={() => setIsAuthModalOpen(true)} className="text-left text-sm font-bold text-[#C0392B] py-3.5 px-4 rounded-xl hover:bg-red-50 transition-colors">
                  Sign In / Register
                </button>
              ) : (
                <>
                  <button onClick={() => setActiveTab('account')} className="text-left text-sm py-3.5 px-4 rounded-xl hover:bg-red-50 text-gray-700 transition-colors">My Orders</button>
                  <button onClick={() => setActiveTab('wishlist')} className="text-left text-sm py-3.5 px-4 rounded-xl hover:bg-red-50 text-gray-700 transition-colors">
                    Wishlist {mounted && wishlist.length > 0 ? `(${wishlist.length})` : ''}
                  </button>
                  <button onClick={() => { setIsSettingsOpen(true); setMobileOpen(false); }} className="text-left text-sm py-3.5 px-4 rounded-xl hover:bg-red-50 text-gray-700 transition-colors flex items-center gap-2">
                    <Settings size={15} className="text-gray-400" /> Settings
                  </button>
                  {mounted && isManagerAuthenticated && (
                    <button onClick={() => setActiveTab('admin')} className="text-left text-sm font-bold py-3.5 px-4 rounded-xl bg-red-50 text-[#C0392B] transition-colors">Dashboard</button>
                  )}
                  <button onClick={logout} className="text-left text-sm py-3.5 px-4 rounded-xl hover:bg-red-50 text-red-500 transition-colors">Sign Out</button>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
};
