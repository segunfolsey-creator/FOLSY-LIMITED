'use client';

import React, { useEffect } from 'react';
import { Header } from './Header';
import { HeroSection } from './HeroSection';
import { ProductGrid } from './ProductGrid';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { SearchModal } from './SearchModal';
import { AuthModal } from './AuthModal';
import { FlutterwaveModal } from './FlutterwaveModal';
import { CheckoutModal } from './CheckoutModal';
import { NotificationsDrawer } from './NotificationsDrawer';
import { WhatsAppButton } from './WhatsAppButton';
import { ProductDetailPage } from './ProductDetailPage';
import { OrderConfirmationPage } from './OrderConfirmationPage';
import { AccountDashboard } from './AccountDashboard';
import { WishlistPage } from './WishlistPage';
import { AdminPanel } from './AdminPanel';
import { AboutPage } from './AboutPage';
import { ContactPage } from './ContactPage';
import { SettingsDrawer } from './SettingsDrawer';
import { CookieBanner } from './CookieBanner';
import { PrivacyPolicyPage } from './PrivacyPolicyPage';
import { ReviewModal } from './ReviewModal';
import { useShop, setAnalyticsTrack } from '@/context/ShopContext';
import { useAnalytics } from '@/hooks/useAnalytics';

export function AppShell() {
  const { activeTab, notification, setActiveTab } = useShop();
  const { track } = useAnalytics(activeTab);

  // Inject analytics track into ShopContext's module-level bridge
  useEffect(() => {
    setAnalyticsTrack(track);
  }, [track]);

  // ── Browser back/forward button support ────────────────────────────────────
  useEffect(() => {
    if (activeTab === 'home') {
      window.history.replaceState({ tab: 'home' }, '', '/');
    } else {
      window.history.pushState({ tab: activeTab }, '', `#${activeTab}`);
    }
  }, [activeTab]);

  useEffect(() => {
    window.history.replaceState({ tab: 'home' }, '', '/');

    const handlePopState = (e: PopStateEvent) => {
      const tab = e.state?.tab;
      if (tab) {
        setActiveTab(tab);
      } else {
        setActiveTab('home');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [setActiveTab]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f0a0a] text-[#1A1A1A] dark:text-[#f0ecec] flex flex-col font-sans relative antialiased transition-colors duration-300">

      {/* Toast notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-[100] animate-bounce-short pointer-events-none">
          <div className={`px-5 py-3 rounded-2xl shadow-xl border text-sm font-semibold flex items-center gap-2 backdrop-blur-md ${
            notification.type === 'success'
              ? 'bg-emerald-900/95 border-emerald-700 text-white'
              : notification.type === 'warning'
              ? 'bg-amber-900/95 border-amber-700 text-white'
              : 'bg-[#1A1A1A]/95 border-gray-700 text-white'
          }`}>
            <span>{notification.type === 'success' ? '✓' : notification.type === 'warning' ? '⚠' : 'ℹ'}</span>
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      <Header />

      <main className="flex-1">
        {activeTab === 'home' && (
          <>
            <HeroSection />
            <div id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <ProductGrid />
            </div>
          </>
        )}
        {activeTab === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Shop page header */}
            <div className="mb-8 animate-fade-in">
              <div className="relative bg-gradient-to-r from-[#922B21] via-[#C0392B] to-[#E74C3C] rounded-3xl px-6 py-10 sm:py-14 overflow-hidden">
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)' }} />
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#F5A623]/10 rounded-full blur-3xl" />
                <div className="relative z-10 text-center">
                  <p className="text-[#F5A623] text-xs font-bold tracking-[4px] uppercase mb-3">Folsey Limited Collection</p>
                  <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4">
                    Shop <span className="text-[#F5A623]">Premium</span> Fashion
                  </h1>
                  <p className="text-white/70 text-sm sm:text-base max-w-xl mx-auto">
                    Clothes, shoes, bags and accessories — curated style for every occasion.
                  </p>
                </div>
              </div>
            </div>
            <ProductGrid />
          </div>
        )}
        {activeTab === 'product-detail'       && <ProductDetailPage />}
        {activeTab === 'checkout'             && <CheckoutModal />}
        {activeTab === 'order-confirmation'   && <OrderConfirmationPage />}
        {activeTab === 'account'              && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <AccountDashboard />
          </div>
        )}
        {activeTab === 'wishlist'             && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <WishlistPage />
          </div>
        )}
        {activeTab === 'admin'                && (
          <AdminPanel />
        )}
        {activeTab === 'about'                && <AboutPage />}
        {activeTab === 'contact'              && <ContactPage />}
        {activeTab === 'privacy-policy'       && <PrivacyPolicyPage />}
      </main>

      <Footer />

      {/* Global overlays */}
      <CartDrawer />
      <SearchModal />
      <AuthModal />
      <FlutterwaveModal />
      <NotificationsDrawer />
      <SettingsDrawer />
      <ReviewModal />
      <WhatsAppButton />
      <CookieBanner />
    </div>
  );
}
