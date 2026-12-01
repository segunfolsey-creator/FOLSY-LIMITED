'use client';

import React from 'react';
import { X, Bell, Check, Trash2, Package, Tag, Info, RefreshCw } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export const NotificationsDrawer: React.FC = () => {
  const { isNotificationsOpen, setIsNotificationsOpen, notifications, markNotificationAsRead, markAllNotificationsAsRead, clearNotifications, setActiveTab, unreadNotificationsCount } = useShop();

  const iconMap = { order: Package, promo: Tag, system: Info, restock: RefreshCw };
  const colorMap = {
    order:   'bg-red-100 text-[#C0392B]',
    promo:   'bg-amber-100 text-amber-700',
    system:  'bg-blue-100 text-blue-700',
    restock: 'bg-green-100 text-green-700',
  };

  return (
    <>
      <div className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${isNotificationsOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsNotificationsOpen(false)} aria-hidden="true" />
      <div
        role="dialog"
        aria-label="Notifications"
        className={`fixed top-0 right-0 h-full w-full sm:w-[400px] bg-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-out ${isNotificationsOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-[#922B21] to-[#C0392B] text-white flex-shrink-0">
          <div className="flex items-center gap-2">
            <Bell size={20} />
            <h2 className="font-heading font-bold text-lg">Notifications</h2>
            {unreadNotificationsCount > 0 && (
              <span className="bg-[#F5A623] text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">{unreadNotificationsCount}</span>
            )}
          </div>
          <button onClick={() => setIsNotificationsOpen(false)} className="hover:bg-white/20 p-1.5 rounded-full transition-colors" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {/* Actions */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between px-5 py-3 border-b border-red-50 bg-red-50/50">
            <button
              onClick={markAllNotificationsAsRead}
              className="flex items-center gap-2 text-xs font-semibold text-[#C0392B] hover:text-[#922B21] transition-colors py-2 px-3 rounded-xl hover:bg-red-100 active:scale-95"
            >
              <Check size={14} /> Mark all read
            </button>
            <button
              onClick={clearNotifications}
              className="flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-600 transition-colors py-2 px-3 rounded-xl hover:bg-red-50 active:scale-95"
            >
              <Trash2 size={14} /> Clear all
            </button>
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {notifications.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10">
              <Bell size={48} className="text-red-200 mb-4" />
              <h3 className="font-heading text-lg font-semibold text-gray-600 mb-1">All caught up!</h3>
              <p className="text-sm text-gray-400">No notifications yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {notifications.map(notif => {
                const Icon = iconMap[notif.type] || Info;
                const colorClass = colorMap[notif.type] || colorMap.system;
                return (
                  <button
                    key={notif.id}
                    onClick={() => {
                      markNotificationAsRead(notif.id);
                      if (notif.linkTab) { setActiveTab(notif.linkTab); setIsNotificationsOpen(false); }
                    }}
                    className={`w-full flex items-start gap-3 p-4 rounded-xl border transition-all text-left ${
                      notif.read ? 'border-gray-100 bg-white hover:bg-gray-50' : 'border-red-100 bg-[#fff8f8] hover:bg-red-50'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                      <Icon size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm font-semibold ${notif.read ? 'text-gray-700' : 'text-[#1A1A1A]'}`}>{notif.title}</p>
                        {!notif.read && <span className="w-2 h-2 rounded-full bg-[#C0392B] flex-shrink-0 mt-1.5" />}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{notif.message}</p>
                      <p className="text-[10px] text-gray-400 mt-1">{notif.timestamp}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
