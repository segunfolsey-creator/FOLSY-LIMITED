'use client';

import React, { useState, useEffect } from 'react';
import {
  X, Sun, Moon, Monitor, ShoppingBag, Bell,
  User, Lock, Trash2, ChevronRight, Check, Eye, EyeOff, RefreshCw,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';

// ── Reusable toggle switch ────────────────────────────────────────────────────
const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string }> = ({ checked, onChange, label }) => (
  <button
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex w-11 h-6 rounded-full transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#C0392B] focus-visible:ring-offset-2 flex-shrink-0 ${
      checked ? 'bg-[#C0392B]' : 'bg-gray-200'
    }`}
  >
    <span className={`inline-block w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform duration-200 mt-0.5 ${
      checked ? 'translate-x-5' : 'translate-x-0.5'
    }`} />
  </button>
);

// ── Section wrapper ───────────────────────────────────────────────────────────
const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
  <div className="mb-6">
    <div className="flex items-center gap-2 mb-3 px-1">
      <span className="text-[#C0392B]">{icon}</span>
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-[2px]">{title}</h3>
    </div>
    <div className="bg-white rounded-2xl border border-red-50 overflow-hidden shadow-sm">
      {children}
    </div>
  </div>
);

// ── Row wrapper ───────────────────────────────────────────────────────────────
const Row: React.FC<{ children: React.ReactNode; border?: boolean }> = ({ children, border = true }) => (
  <div className={`px-4 py-3.5 flex items-center justify-between gap-3 ${border ? 'border-b border-red-50/70 last:border-0' : ''}`}>
    {children}
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
export const SettingsDrawer: React.FC = () => {
  const {
    isSettingsOpen, setIsSettingsOpen,
    settings, updateSettings,
    currentUser, updateProfile, changePassword, deleteAccount,
    setFilter, showToast, setActiveTab,
    exchangeRate, exchangeRateLoading,
  } = useShop();

  // ── Profile edit state ────────────────────────────────────────────────────
  const [profileForm, setProfileForm] = useState({ fullName: currentUser?.fullName ?? '', phone: currentUser?.phone ?? '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError]     = useState('');

  useEffect(() => {
    if (isSettingsOpen && currentUser) {
      setProfileForm({ fullName: currentUser.fullName, phone: currentUser.phone ?? '' });
      setProfileError('');
    }
  }, [isSettingsOpen, currentUser]);

  // ── Password change state ─────────────────────────────────────────────────
  const [showPwSection, setShowPwSection]   = useState(false);
  const [pwForm, setPwForm]                 = useState({ current: '', next: '', confirm: '' });
  const [showPw, setShowPw]                 = useState({ current: false, next: false });
  const [pwLoading, setPwLoading]           = useState(false);
  const [pwError, setPwError]               = useState('');

  // ── Delete account confirmation ───────────────────────────────────────────
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!isSettingsOpen) return null;

  const handleProfileSave = async () => {
    setProfileError('');
    setProfileLoading(true);
    try {
      await updateProfile({ fullName: profileForm.fullName, phone: profileForm.phone });
    } catch (err: unknown) {
      setProfileError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    setPwError('');
    if (pwForm.next !== pwForm.confirm) { setPwError('New passwords do not match'); return; }
    if (pwForm.next.length < 6) { setPwError('Password must be at least 6 characters'); return; }
    setPwLoading(true);
    try {
      await changePassword(pwForm.current, pwForm.next);
      setPwForm({ current: '', next: '', confirm: '' });
      setShowPwSection(false);
    } catch (err: unknown) {
      setPwError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setPwLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    await deleteAccount();
    setIsSettingsOpen(false);
    setShowDeleteConfirm(false);
  };

  const handleDefaultSortChange = (val: typeof settings.defaultSort) => {
    updateSettings({ defaultSort: val });
    setFilter('sortBy', val);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm animate-fade-in"
        onClick={() => setIsSettingsOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed top-0 right-0 h-full w-full sm:w-[420px] bg-[#fff8f8] z-50 shadow-2xl flex flex-col animate-slide-in-right">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-[#922B21] to-[#C0392B] text-white flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <User size={16} />
            </div>
            <div>
              <h2 className="font-heading font-bold text-base leading-tight">Settings</h2>
              {currentUser && <p className="text-white/60 text-[10px] truncate max-w-[200px]">{currentUser.email}</p>}
            </div>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="p-2 rounded-full hover:bg-white/20 transition-colors active:scale-95"
            aria-label="Close settings"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-4 py-5 scrollbar-none">

          {/* ── APPEARANCE ─────────────────────────────────────────────────── */}
          <Section title="Appearance" icon={<Sun size={14} />}>
            {/* Theme */}
            <Row>
              <div>
                <p className="text-sm font-semibold text-[#1A1A1A]">Theme</p>
                <p className="text-xs text-gray-400 mt-0.5">Choose your preferred look</p>
              </div>
              <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                {([
                  { value: 'light',  icon: <Sun size={13} />,     label: 'Light'  },
                  { value: 'dark',   icon: <Moon size={13} />,    label: 'Dark'   },
                  { value: 'system', icon: <Monitor size={13} />, label: 'System' },
                ] as const).map(({ value, icon, label }) => (
                  <button
                    key={value}
                    onClick={() => updateSettings({ theme: value })}
                    title={label}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      settings.theme === value
                        ? 'bg-white text-[#C0392B] shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {icon}
                    <span className="hidden xs:inline">{label}</span>
                  </button>
                ))}
              </div>
            </Row>

            {/* Font size */}
            <Row border={false}>
              <div>
                <p className="text-sm font-semibold text-[#1A1A1A]">Font Size</p>
                <p className="text-xs text-gray-400 mt-0.5">Larger text for easier reading</p>
              </div>
              <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                {([
                  { value: 'normal', label: 'Normal' },
                  { value: 'large',  label: 'Large'  },
                ] as const).map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => updateSettings({ fontSize: value })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      settings.fontSize === value
                        ? 'bg-white text-[#C0392B] shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Row>
          </Section>

          {/* ── SHOPPING PREFERENCES ───────────────────────────────────────── */}
          <Section title="Shopping Preferences" icon={<ShoppingBag size={14} />}>
            {/* Currency — live NGN / USD toggle */}
            <Row>
              <div>
                <p className="text-sm font-semibold text-[#1A1A1A]">Currency</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {exchangeRateLoading
                    ? 'Fetching live rate...'
                    : exchangeRate
                    ? `Live rate: $1 = ₦${Math.round(1 / exchangeRate).toLocaleString('en-NG')}`
                    : 'Display prices in'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {exchangeRateLoading && (
                  <RefreshCw size={12} className="text-gray-400 animate-spin" />
                )}
                <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                  {(['NGN', 'USD'] as const).map(cur => (
                    <button
                      key={cur}
                      onClick={() => updateSettings({ currency: cur })}
                      disabled={cur === 'USD' && !exchangeRate && !exchangeRateLoading}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                        settings.currency === cur
                          ? 'bg-white text-[#C0392B] shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {cur === 'NGN' ? '₦ NGN' : '$ USD'}
                    </button>
                  ))}
                </div>
              </div>
            </Row>

            {/* Default sort */}
            <Row>
              <div>
                <p className="text-sm font-semibold text-[#1A1A1A]">Default Sort</p>
                <p className="text-xs text-gray-400 mt-0.5">How products are ordered by default</p>
              </div>
              <select
                value={settings.defaultSort}
                onChange={e => handleDefaultSortChange(e.target.value as typeof settings.defaultSort)}
                className="text-xs font-semibold text-[#C0392B] bg-red-50 border-none rounded-xl px-3 py-2 outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low → High</option>
                <option value="price-high">Price: High → Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </Row>

            {/* Show out of stock */}
            <Row border={false}>
              <div>
                <p className="text-sm font-semibold text-[#1A1A1A]">Show Out-of-Stock</p>
                <p className="text-xs text-gray-400 mt-0.5">Display sold-out products in listings</p>
              </div>
              <Toggle
                checked={settings.showOutOfStock}
                onChange={v => {
                  updateSettings({ showOutOfStock: v });
                  setFilter('inStockOnly', !v);
                }}
                label="Show out-of-stock products"
              />
            </Row>
          </Section>

          {/* ── NOTIFICATIONS ──────────────────────────────────────────────── */}
          <Section title="Notifications" icon={<Bell size={14} />}>
            <Row>
              <div>
                <p className="text-sm font-semibold text-[#1A1A1A]">In-App Notifications</p>
                <p className="text-xs text-gray-400 mt-0.5">Show notification badges and alerts</p>
              </div>
              <Toggle
                checked={settings.notificationsEnabled}
                onChange={v => updateSettings({ notificationsEnabled: v })}
                label="Enable in-app notifications"
              />
            </Row>
            <Row>
              <div>
                <p className={`text-sm font-semibold transition-colors ${!settings.notificationsEnabled ? 'text-gray-300' : 'text-[#1A1A1A]'}`}>
                  Promotional Alerts
                </p>
                <p className="text-xs text-gray-400 mt-0.5">Flash deals, new arrivals, discounts</p>
              </div>
              <Toggle
                checked={settings.promoAlertsEnabled && settings.notificationsEnabled}
                onChange={v => { if (settings.notificationsEnabled) updateSettings({ promoAlertsEnabled: v }); }}
                label="Enable promotional alerts"
              />
            </Row>
            <Row border={false}>
              <div>
                <p className={`text-sm font-semibold transition-colors ${!settings.notificationsEnabled ? 'text-gray-300' : 'text-[#1A1A1A]'}`}>
                  Order Updates
                </p>
                <p className="text-xs text-gray-400 mt-0.5">Order status and delivery updates</p>
              </div>
              <Toggle
                checked={settings.orderAlertsEnabled && settings.notificationsEnabled}
                onChange={v => { if (settings.notificationsEnabled) updateSettings({ orderAlertsEnabled: v }); }}
                label="Enable order update alerts"
              />
            </Row>
          </Section>

          {/* ── ACCOUNT (logged-in only) ───────────────────────────────────── */}
          {currentUser && (
            <Section title="Account" icon={<User size={14} />}>
              {/* Edit profile */}
              <div className="px-4 py-4 border-b border-red-50/70">
                <p className="text-sm font-semibold text-[#1A1A1A] mb-3">Edit Profile</p>
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profileForm.fullName}
                      onChange={e => setProfileForm(f => ({ ...f, fullName: e.target.value }))}
                      className="w-full border border-red-100 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#C0392B] focus:ring-2 focus:ring-red-100 transition-all"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Phone (optional)</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))}
                      className="w-full border border-red-100 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#C0392B] focus:ring-2 focus:ring-red-100 transition-all"
                      placeholder="+234..."
                    />
                  </div>
                  {profileError && <p className="text-xs text-red-500">{profileError}</p>}
                  <button
                    onClick={handleProfileSave}
                    disabled={profileLoading}
                    className="w-full bg-[#C0392B] hover:bg-[#922B21] text-white font-bold py-2.5 rounded-xl text-sm transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {profileLoading
                      ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      : <Check size={14} />}
                    {profileLoading ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </div>

              {/* Change password */}
              <div className="px-4 py-3.5 border-b border-red-50/70">
                <button
                  onClick={() => setShowPwSection(o => !o)}
                  className="w-full flex items-center justify-between text-sm font-semibold text-[#1A1A1A] hover:text-[#C0392B] transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Lock size={14} className="text-gray-400" />
                    Change Password
                  </div>
                  <ChevronRight size={14} className={`text-gray-400 transition-transform ${showPwSection ? 'rotate-90' : ''}`} />
                </button>

                {showPwSection && (
                  <div className="mt-3 space-y-3 animate-fade-in">
                    {/* Current password */}
                    <div className="relative">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Current Password</label>
                      <input
                        type={showPw.current ? 'text' : 'password'}
                        value={pwForm.current}
                        onChange={e => setPwForm(f => ({ ...f, current: e.target.value }))}
                        className="w-full border border-red-100 rounded-xl px-3 py-2.5 pr-10 text-sm outline-none focus:border-[#C0392B] focus:ring-2 focus:ring-red-100 transition-all"
                        placeholder="Current password"
                      />
                      <button type="button" onClick={() => setShowPw(p => ({ ...p, current: !p.current }))}
                        className="absolute right-3 top-[calc(50%+8px)] -translate-y-1/2 text-gray-400 hover:text-[#C0392B] p-1">
                        {showPw.current ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                    {/* New password */}
                    <div className="relative">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">New Password</label>
                      <input
                        type={showPw.next ? 'text' : 'password'}
                        value={pwForm.next}
                        onChange={e => setPwForm(f => ({ ...f, next: e.target.value }))}
                        className="w-full border border-red-100 rounded-xl px-3 py-2.5 pr-10 text-sm outline-none focus:border-[#C0392B] focus:ring-2 focus:ring-red-100 transition-all"
                        placeholder="New password (min 6 chars)"
                      />
                      <button type="button" onClick={() => setShowPw(p => ({ ...p, next: !p.next }))}
                        className="absolute right-3 top-[calc(50%+8px)] -translate-y-1/2 text-gray-400 hover:text-[#C0392B] p-1">
                        {showPw.next ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                    {/* Confirm password */}
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Confirm New Password</label>
                      <input
                        type="password"
                        value={pwForm.confirm}
                        onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))}
                        className="w-full border border-red-100 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#C0392B] focus:ring-2 focus:ring-red-100 transition-all"
                        placeholder="Confirm new password"
                      />
                    </div>
                    {pwError && <p className="text-xs text-red-500">{pwError}</p>}
                    <div className="flex gap-2">
                      <button
                        onClick={handlePasswordChange}
                        disabled={pwLoading}
                        className="flex-1 bg-[#C0392B] hover:bg-[#922B21] text-white font-bold py-2.5 rounded-xl text-sm transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
                      >
                        {pwLoading
                          ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          : <Lock size={13} />}
                        {pwLoading ? 'Updating...' : 'Update Password'}
                      </button>
                      <button
                        onClick={() => { setShowPwSection(false); setPwForm({ current: '', next: '', confirm: '' }); setPwError(''); }}
                        className="px-4 border border-gray-200 text-gray-500 font-semibold rounded-xl text-sm hover:bg-gray-50 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Delete account */}
              <div className="px-4 py-3.5">
                {!showDeleteConfirm ? (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="w-full flex items-center gap-2 text-sm font-semibold text-red-500 hover:text-red-600 transition-colors py-1"
                  >
                    <Trash2 size={14} />
                    Delete Account
                  </button>
                ) : (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-fade-in">
                    <p className="text-sm font-bold text-red-700 mb-1">Are you sure?</p>
                    <p className="text-xs text-red-600 mb-3">This will permanently delete your account and all your data. This cannot be undone.</p>
                    <div className="flex gap-2">
                      <button
                        onClick={handleDeleteAccount}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-2 rounded-xl text-sm transition-all active:scale-95"
                      >
                        Yes, Delete
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(false)}
                        className="flex-1 border border-gray-200 text-gray-600 font-semibold py-2 rounded-xl text-sm hover:bg-gray-50 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </Section>
          )}

          {/* ── About ──────────────────────────────────────────────────────── */}
          <div className="text-center py-4 text-xs text-gray-400 space-y-1">
            <p className="font-heading font-bold text-[#C0392B]">Folsey Limited</p>
            <p>Style. Elevated. · Lagos, Nigeria</p>
            <p>Version 1.0.0</p>
            <button
              onClick={() => { setIsSettingsOpen(false); setActiveTab('privacy-policy'); }}
              className="text-[#C0392B] hover:underline font-semibold mt-1 block mx-auto"
            >
              Privacy Policy &amp; Cookie Policy
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
