'use client';

import React, { useState } from 'react';
import { Package, Star, Heart, LogOut, User, ChevronDown, ChevronUp } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export const AccountDashboard: React.FC = () => {
  const { currentUser, orders, logout, setActiveTab, formatPrice, setIsAuthModalOpen } = useShop();
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  if (!currentUser) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center py-12">
        <User size={56} className="text-red-200 mb-4" />
        <h2 className="font-heading text-2xl font-bold text-[#1A1A1A] mb-2">Sign in to your account</h2>
        <p className="text-gray-500 mb-6">Track your orders, manage your wishlist and more.</p>
        <button onClick={() => setIsAuthModalOpen(true)} className="bg-[#C0392B] text-white px-8 py-3 rounded-full font-bold hover:bg-[#922B21] transition-colors">
          Sign In / Register
        </button>
      </div>
    );
  }

  const userOrders = orders.filter(o => o.userId === currentUser.id || o.customer.email === currentUser.email);

  const statusColors: Record<string, string> = {
    placed:     'bg-blue-100 text-blue-700',
    processing: 'bg-amber-100 text-amber-700',
    shipped:    'bg-orange-100 text-orange-700',
    delivered:  'bg-green-100 text-green-700',
    cancelled:  'bg-red-100 text-red-700',
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile header */}
      <div className="bg-gradient-to-r from-[#922B21] to-[#C0392B] rounded-3xl p-6 mb-6 text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#F5A623] to-[#ffd080] flex items-center justify-center text-[#1A1A1A] text-2xl font-bold font-heading shadow-lg">
            {currentUser.fullName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="font-heading text-2xl font-bold">{currentUser.fullName}</h1>
            <p className="text-white/70 text-sm">{currentUser.email}</p>
            {currentUser.phone && <p className="text-white/70 text-sm mt-0.5">{currentUser.phone}</p>}
          </div>
          <div className="text-right">
            <p className="text-[#F5A623] font-bold text-xl font-heading">{currentUser.rewardPoints}</p>
            <p className="text-white/70 text-xs uppercase tracking-wide">Reward Points</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Orders', value: userOrders.length,                                           icon: Package, color: 'text-[#C0392B]' },
          { label: 'Completed',    value: userOrders.filter(o => o.status === 'delivered').length,     icon: Star,    color: 'text-green-600' },
          { label: 'Reward Pts',   value: currentUser.rewardPoints,                                    icon: Heart,   color: 'text-[#F5A623]' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl p-4 border border-red-50 shadow-sm text-center">
            <Icon size={20} className={`mx-auto mb-1.5 ${color}`} />
            <p className={`font-heading text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Orders */}
      <div className="bg-white rounded-2xl border border-red-50 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-red-50">
          <h2 className="font-heading font-semibold text-[#1A1A1A]">My Orders</h2>
        </div>
        {userOrders.length === 0 ? (
          <div className="text-center py-12">
            <Package size={48} className="text-red-200 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No orders yet. Start shopping!</p>
            <button onClick={() => setActiveTab('shop')} className="bg-[#C0392B] text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-[#922B21] transition-colors">
              Browse Collection
            </button>
          </div>
        ) : (
          <div className="divide-y divide-red-50">
            {userOrders.map(order => (
              <div key={order.id} className="p-5">
                <div
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <p className="font-bold text-sm text-[#C0392B]">{order.id}</p>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${statusColors[order.status] || 'bg-gray-100 text-gray-600'}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{new Date(order.date).toLocaleDateString('en-NG')} · {order.items.length} item(s) · {formatPrice(order.totalNGN)}</p>
                  </div>
                  {expandedOrder === order.id ? <ChevronUp size={16} className="text-gray-400 flex-shrink-0" /> : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />}
                </div>
                {expandedOrder === order.id && (
                  <div className="mt-4 space-y-3 animate-fade-in">
                    {order.items.map(item => (
                      <div key={item.id} className="flex items-center gap-3 bg-red-50 rounded-xl p-3">
                        <div className="w-10 h-10 rounded-lg bg-white overflow-hidden flex-shrink-0">
                          {item.product.images[0]
                            ? <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" loading="lazy" />
                            : <div className="w-full h-full flex items-center justify-center text-base">👗</div>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#1A1A1A] truncate">{item.product.name}</p>
                          <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-xs font-bold text-[#C0392B]">{formatPrice(item.product.priceNGN * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sign out */}
      <button onClick={logout} className="mt-6 flex items-center gap-2 text-red-500 hover:text-red-700 text-sm font-semibold transition-colors">
        <LogOut size={16} /> Sign Out
      </button>
    </div>
  );
};
