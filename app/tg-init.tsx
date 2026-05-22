'use client';
import { useEffect } from 'react';

declare global { interface Window { Telegram?: any } }

export default function TgInit() {
  useEffect(() => {
    const wait = setInterval(() => {
      const tg = window.Telegram?.WebApp;
      if (!tg) return;
      clearInterval(wait);
      tg.ready(); tg.expand();
      const initData = tg.initData || '';
      if (initData) document.cookie = `tg_init=${encodeURIComponent(initData)}; path=/; max-age=86400; SameSite=None; Secure`;
    }, 50);
    return () => clearInterval(wait);
  }, []);
  return null;
}
