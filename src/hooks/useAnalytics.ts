'use client';

import { useEffect, useRef, useCallback } from 'react';

// ── Session ID — persists for the browser tab lifetime ───────────────────────
function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  let sid = sessionStorage.getItem('fl_sid');
  if (!sid) {
    sid = `s-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem('fl_sid', sid);
  }
  return sid;
}

// ── Fire-and-forget beacon — uses sendBeacon when available ─────────────────
function beacon(data: object) {
  if (typeof window === 'undefined') return;
  const payload = JSON.stringify(data);
  // sendBeacon works even when page is unloading — perfect for session end
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/analytics', new Blob([payload], { type: 'application/json' }));
  } else {
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {}); // silently ignore errors
  }
}

// ── Main hook ─────────────────────────────────────────────────────────────────
export function useAnalytics(activeTab: string) {
  const sessionId      = useRef(getSessionId());
  const sessionStart   = useRef(Date.now());
  const pageCount      = useRef(0);
  const isBounce       = useRef(true);
  const lastTab        = useRef('');
  const tabStart       = useRef(Date.now());
  const initialized    = useRef(false);

  // ── Track a generic event ──────────────────────────────────────────────────
  const track = useCallback((
    eventType: string,
    extras: {
      tab?: string; productId?: string; productName?: string;
      category?: string; searchQuery?: string; valueNgn?: number; meta?: unknown;
    } = {}
  ) => {
    beacon({
      type: 'event',
      event: {
        sessionId:   sessionId.current,
        eventType,
        tab:         extras.tab         || activeTab,
        productId:   extras.productId,
        productName: extras.productName,
        category:    extras.category,
        searchQuery: extras.searchQuery,
        valueNgn:    extras.valueNgn,
        meta:        extras.meta,
      },
    });
  }, [activeTab]);

  // ── Save session to DB ─────────────────────────────────────────────────────
  const saveSession = useCallback((final = false) => {
    const durationSec = Math.round((Date.now() - sessionStart.current) / 1000);
    beacon({
      type: 'session',
      session: {
        id:          sessionId.current,
        endedAt:     final ? new Date().toISOString() : undefined,
        durationSec: durationSec > 0 ? durationSec : undefined,
        pageCount:   pageCount.current,
        isBounce:    isBounce.current,
      },
    });
  }, []);

  // ── Initialise session on first mount ─────────────────────────────────────
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    // Register this session in the DB
    saveSession(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Track tab/page changes ────────────────────────────────────────────────
  useEffect(() => {
    if (!activeTab || activeTab === lastTab.current) return;

    // Time spent on previous tab
    if (lastTab.current) {
      const tabDuration = Math.round((Date.now() - tabStart.current) / 1000);
      beacon({
        type: 'event',
        event: {
          sessionId:   sessionId.current,
          eventType:   'page_view',
          tab:         lastTab.current,
          meta:        { durationSec: tabDuration },
        },
      });
    }

    // Start tracking new tab
    lastTab.current = activeTab;
    tabStart.current = Date.now();
    pageCount.current += 1;

    // After 2 navigations, no longer a bounce
    if (pageCount.current >= 2) {
      isBounce.current = false;
    }

    // Heartbeat — update session every tab change
    saveSession(false);
  }, [activeTab, saveSession]);

  // ── Save session on page unload ───────────────────────────────────────────
  useEffect(() => {
    const handleUnload = () => saveSession(true);
    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('pagehide',     handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('pagehide',     handleUnload);
    };
  }, [saveSession]);

  // ── Periodic heartbeat every 60s (keeps duration accurate for long sessions)
  useEffect(() => {
    const interval = setInterval(() => saveSession(false), 60_000);
    return () => clearInterval(interval);
  }, [saveSession]);

  return { track };
}
