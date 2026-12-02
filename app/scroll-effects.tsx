'use client';
import { useEffect } from 'react';

type ParallaxItem = {
  el: HTMLElement;
  anchor: HTMLElement;
  speedY: number;
  speedX: number;
  speedRotate: number;
  scaleAmt: number;
  curY: number;
  curX: number;
  curR: number;
  curS: number;
  initialized: boolean;
};

/**
 * Efek scroll & parallax halus halaman publik:
 * - [data-reveal]          : muncul halus (fade + naik) saat masuk layar; kartu di dalamnya bergantian.
 * - [data-parallax]        : bergeser vertikal terhadap pusat viewport dengan interpolasi lerp (halus tanpa patah).
 * - [data-parallax-x]      : pergeseran horizontal opsional.
 * - [data-parallax-rotate] : rotasi ringan opsional (derajat).
 * - [data-parallax-scale]  : pembesaran ringan opsional saat melintasi viewport.
 * - [data-parallax-box]    : elemen induk acuan posisi agar gerakan tidak bergetar.
 * Otomatis berhenti saat animasi selesai agar hemat CPU, dan nonaktif jika `prefers-reduced-motion: reduce`.
 */
export default function ScrollEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateScrollMeta = () => {
      const y = window.scrollY;
      root.classList.toggle('is-scrolled', y > 24);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      root.style.setProperty('--scroll-progress', Math.min(1, Math.max(0, y / maxScroll)).toFixed(4));
    };
    updateScrollMeta();

    if (reduced) {
      window.addEventListener('scroll', updateScrollMeta, { passive: true });
      return () => {
        window.removeEventListener('scroll', updateScrollMeta);
        root.classList.remove('is-scrolled');
        root.style.removeProperty('--scroll-progress');
      };
    }

    root.classList.add('fx');

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

    const items: ParallaxItem[] = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]')).map((el) => ({
      el,
      anchor: (el.closest('[data-parallax-box]') as HTMLElement | null) ?? el.parentElement ?? el,
      speedY: Number(el.dataset.parallax) || 0,
      speedX: Number(el.dataset.parallaxX) || 0,
      speedRotate: Number(el.dataset.parallaxRotate) || 0,
      scaleAmt: Number(el.dataset.parallaxScale) || 0,
      curY: 0,
      curX: 0,
      curR: 0,
      curS: 1,
      initialized: false,
    }));

    let frame = 0;
    const ease = 0.14;

    const tick = () => {
      frame = 0;
      const vh = window.innerHeight || 1;
      let moving = false;

      for (const item of items) {
        const box = item.anchor.getBoundingClientRect();
        if (box.bottom < -360 || box.top > vh + 360) continue;

        const delta = box.top + box.height / 2 - vh / 2;
        const norm = Math.max(-1.2, Math.min(1.2, delta / vh));
        const targetY = -delta * item.speedY;
        const targetX = -delta * item.speedX;
        const targetR = norm * item.speedRotate;
        const targetS = 1 + (1 - Math.min(1, Math.abs(norm))) * item.scaleAmt;

        if (!item.initialized) {
          item.curY = targetY;
          item.curX = targetX;
          item.curR = targetR;
          item.curS = targetS;
          item.initialized = true;
        } else {
          item.curY += (targetY - item.curY) * ease;
          item.curX += (targetX - item.curX) * ease;
          item.curR += (targetR - item.curR) * ease;
          item.curS += (targetS - item.curS) * ease;
        }

        if (
          Math.abs(targetY - item.curY) > 0.12 ||
          Math.abs(targetX - item.curX) > 0.12 ||
          Math.abs(targetR - item.curR) > 0.02 ||
          Math.abs(targetS - item.curS) > 0.001
        ) {
          moving = true;
        } else {
          item.curY = targetY;
          item.curX = targetX;
          item.curR = targetR;
          item.curS = targetS;
        }

        item.el.style.setProperty('--py', `${item.curY.toFixed(2)}px`);
        if (item.speedX !== 0) item.el.style.setProperty('--px', `${item.curX.toFixed(2)}px`);
        if (item.speedRotate !== 0) item.el.style.setProperty('--pr', `${item.curR.toFixed(2)}deg`);
        if (item.scaleAmt !== 0) item.el.style.setProperty('--ps', item.curS.toFixed(4));
      }

      if (moving) frame = requestAnimationFrame(tick);
    };

    const schedule = () => {
      updateScrollMeta();
      if (!frame) frame = requestAnimationFrame(tick);
    };

    tick();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      root.classList.remove('fx', 'is-scrolled');
      root.style.removeProperty('--scroll-progress');
    };
  }, []);

  return null;
}
