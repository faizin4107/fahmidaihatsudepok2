'use client';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { CarFront, CheckCircle2, ChevronLeft, ChevronRight, Pause, Play, Quote } from 'lucide-react';
import type { PublicTestimonial } from '../lib/catalog';

const fmtMonth = (m: string) =>
  new Date(`${m}-01T00:00:00`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'D';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AUTOPLAY_MS = 5500;

/** Testimoni pelanggan asli dalam carousel interaktif. Tidak dirender bila kosong. */
export default function Testimonials({ items }: { items: PublicTestimonial[] }) {
  const count = items.length;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const programmaticUntil = useRef(0);

  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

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

  const go = useCallback(
    (next: number) => {
      if (count === 0) return;
      const idx = ((next % count) + count) % count;
      setActive(idx);
      const track = trackRef.current;
      const card = cardRefs.current[idx];
      if (!track || !card) return;
      programmaticUntil.current = performance.now() + 650;
      const maxLeft = Math.max(0, track.scrollWidth - track.clientWidth);
      const targetLeft = Math.min(maxLeft, Math.max(0, card.offsetLeft));
      track.scrollTo({ left: targetLeft, behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [count, reducedMotion],
  );

  const running = count > 1 && !reducedMotion && !userPaused && !hovering && !focusInside && !tabHidden;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      go(active + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [running, active, go]);

  const handleScroll = () => {
    if (performance.now() < programmaticUntil.current) return;
    const track = trackRef.current;
    if (!track || count <= 1) return;
    const scrollLeft = track.scrollLeft;
    let closest = 0;
    let minDist = Infinity;
    for (let i = 0; i < count; i++) {
      const card = cardRefs.current[i];
      if (!card) continue;
      const dist = Math.abs(card.offsetLeft - scrollLeft);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    }
    setActive(closest);
  };

  function onKeyDown(e: KeyboardEvent) {
    if (count <= 1) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(active - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(active + 1);
    }
  }

  if (!count) return null;

  return (
    <section
      className="tm-band"
      id="testimoni"
      data-reveal
      data-parallax-box
      aria-roledescription={count > 1 ? 'carousel' : undefined}
      aria-label="Testimoni pelanggan"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocusInside(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusInside(false);
      }}
      onKeyDown={onKeyDown}
    >
      <div className="tm-orb tm-orb-1" data-parallax="-0.14" data-parallax-x="0.04" aria-hidden="true" />
      <div className="tm-orb tm-orb-2" data-parallax="0.12" data-parallax-x="-0.04" aria-hidden="true" />

      <div className="section tm">
        <div className="sectionhead tm-head">
          <div>
            <p className="eyebrow">CERITA PELANGGAN</p>
            <h2>Terima kasih atas kepercayaannya</h2>
            <p>Pengalaman nyata pelanggan yang telah menerima unit Daihatsu bersama kami.</p>
          </div>
          <div className="tm-head-right">
            <span className="tm-trust-pill">
              <CheckCircle2 size={15} /> Serah Terima Resmi
            </span>
            {count > 1 && (
              <div className="tm-nav" aria-label="Kontrol carousel testimoni">
                <button
                  type="button"
                  className="tm-nav-btn"
                  onClick={() => go(active - 1)}
                  aria-label="Testimoni sebelumnya"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="tm-nav-btn"
                  onClick={() => go(active + 1)}
                  aria-label="Testimoni berikutnya"
                >
                  <ChevronRight size={18} />
                </button>
                {!reducedMotion && (
                  <button
                    type="button"
                    className="tm-nav-btn"
                    onClick={() => setUserPaused((p) => !p)}
                    aria-label={userPaused ? 'Putar otomatis testimoni' : 'Jeda putar otomatis testimoni'}
                  >
                    {userPaused ? <Play size={15} /> : <Pause size={15} />}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div
          ref={trackRef}
          onScroll={handleScroll}
          className={`tm-track${count === 1 ? ' is-single' : ''}`}
          aria-live={running ? 'off' : 'polite'}
        >
          {items.map((t, i) => {
            const meta = [
              t.city,
              !t.image_url && t.car_model ? `Daihatsu ${t.car_model}` : '',
              t.purchase_month ? fmtMonth(t.purchase_month) : '',
            ]
              .filter(Boolean)
              .join(' · ');

            return (
              <figure
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className={`tm-card${i === active && count > 1 ? ' is-active' : ''}`}
                key={t.id}
                role={count > 1 ? 'group' : undefined}
                aria-roledescription={count > 1 ? 'slide' : undefined}
                aria-label={count > 1 ? `Testimoni ${i + 1} dari ${count}` : undefined}
              >
                {t.image_url && (
                  <div className="tm-photo">
                    <img
                      src={t.image_url}
                      alt={`Serah terima ${t.car_model || 'unit'} kepada ${t.customer_name}`}
                      loading="lazy"
                    />
                    <div className="tm-photo-scrim" aria-hidden="true" />
                    <span className="tm-model-badge">
                      <CarFront size={13} /> {t.car_model ? `Daihatsu ${t.car_model}` : 'Serah Terima Unit'}
                    </span>
                  </div>
                )}

                <div className="tm-body">
                  <div className="tm-quote-badge" aria-hidden="true">
                    <Quote size={16} />
                  </div>
                  <blockquote>
                    <p>{t.quote}</p>
                  </blockquote>
                  <figcaption>
                    <div className="tm-avatar" aria-hidden="true">
                      {getInitials(t.customer_name)}
                    </div>
                    <div className="tm-author">
                      <b>
                        {t.customer_name} <CheckCircle2 size={14} className="tm-verified" aria-hidden="true" />
                      </b>
                      {meta && <span>{meta}</span>}
                    </div>
                  </figcaption>
                </div>
              </figure>
            );
          })}
        </div>

        {count > 1 && (
          <div className="tm-footer">
            <div className="tm-dots" role="tablist" aria-label="Pilih testimoni">
              {items.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Tampilkan testimoni ${i + 1}`}
                  className={`tm-dot${i === active ? ' is-active' : ''}`}
                  onClick={() => go(i)}
                />
              ))}
            </div>
            <span className="tm-counter" aria-hidden="true">
              {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
