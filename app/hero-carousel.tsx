'use client';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

export type HeroLink = { label: string; href: string; external?: boolean };
export type HeroSlide = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  text: string;
  image: string;
  imageAlt: string;
  primary: HeroLink;
  secondary?: HeroLink;
  note?: ReactNode;
};

/** Lama tiap slide saat diputar otomatis. Juga durasi animasi progres pada titik aktif. */
const INTERVAL_MS = 6500;
const SWIPE_PX = 50;

function Cta({ link, className, icon }: { link: HeroLink; className: string; icon?: boolean }) {
  const ext = link.external ? { target: '_blank', rel: 'noreferrer' } : {};
  return (
    <a className={className} href={link.href} {...ext}>
      {link.label} {icon && <ArrowRight size={17} />}
    </a>
  );
}

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const swipeStart = useRef<number | null>(null);

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setReducedMotion(mq.matches);
    const onVisibility = () => setTabHidden(document.hidden);
    onMotion();
    mq.addEventListener('change', onMotion);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      mq.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const autoplay = count > 1 && !reducedMotion && !userPaused;
  const running = autoplay && !hovering && !focusInside && !tabHidden;
  const barRef = useRef<HTMLSpanElement | null>(null);
  const elapsed = useRef(0);

  useEffect(() => {
    elapsed.current = 0;
    if (barRef.current) barRef.current.style.transform = 'scaleX(0)';
  }, [index]);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - last;
      last = now;
      const progress = Math.min(elapsed.current / INTERVAL_MS, 1);
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
      if (progress >= 1) go(index + 1);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, index, go]);

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
  }

  return (
    <section
      className="hero hc"
      data-parallax-box
      aria-roledescription="carousel"
      aria-label="Sorotan Daihatsu"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocusInside(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusInside(false); }}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => { if (e.pointerType !== 'mouse') swipeStart.current = e.clientX; }}
      onPointerUp={(e) => {
        if (swipeStart.current === null) return;
        const dx = e.clientX - swipeStart.current;
        swipeStart.current = null;
        if (Math.abs(dx) > SWIPE_PX) go(index + (dx < 0 ? 1 : -1));
      }}
      onPointerCancel={() => { swipeStart.current = null; }}
    >
      {/* Lapisan latar dekoratif dengan kedalaman parallax berbeda */}
      <div className="hc-ambient hc-ambient-1" data-parallax="-0.15" data-parallax-x="0.06" aria-hidden="true" />
      <div className="hc-ambient hc-ambient-2" data-parallax="0.12" data-parallax-x="-0.05" aria-hidden="true" />

      <div className="hc-track" aria-live={running ? 'off' : 'polite'}>
        {slides.map((s, i) => {
          const active = i === index;
          return (
            <div
              key={s.id}
              className={`hc-slide${active ? ' is-active' : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} dari ${count}`}
              aria-hidden={!active}
              inert={!active}
            >
              <div className="hc-media">
                <div className="hc-parallax" data-parallax="0.22" data-parallax-scale="0.05">
                  <img src={s.image} alt={s.imageAlt} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} decoding="async" />
                </div>
              </div>
              <div className="hc-copy" data-parallax="-0.04">
                <p className="eyebrow">{s.eyebrow}</p>
                {i === 0 ? <h1 className="hc-title">{s.title}</h1> : <h2 className="hc-title">{s.title}</h2>}
                <p className="hc-text">{s.text}</p>
                <div className="heroactions">
                  <Cta link={s.primary} className="primary" icon />
                  {s.secondary && <Cta link={s.secondary} className="secondary" />}
                </div>
                {s.note && <div className="trustline">{s.note}</div>}
              </div>
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="hc-controls">
          <button type="button" className="hc-arrow" onClick={() => go(index - 1)} aria-label="Slide sebelumnya"><ChevronLeft /></button>
          <div className="hc-dots">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={`hc-dot${i === index ? ' is-active' : ''}`}
                onClick={() => go(i)}
                aria-label={`Tampilkan slide ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
              >
                {i === index && <span ref={autoplay ? barRef : undefined} className={`hc-bar${autoplay ? '' : ' is-static'}`} />}
              </button>
            ))}
          </div>
          <button type="button" className="hc-arrow" onClick={() => go(index + 1)} aria-label="Slide berikutnya"><ChevronRight /></button>
          {!reducedMotion && (
            <button type="button" className="hc-arrow hc-toggle" onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? 'Putar otomatis' : 'Jeda putar otomatis'}>
              {userPaused ? <Play /> : <Pause />}
            </button>
          )}
          <span className="hc-count" aria-hidden="true">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
        </div>
      )}
    </section>
  );
}
