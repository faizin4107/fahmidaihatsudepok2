'use client';
import { useState } from 'react';
import { Calculator, MessageCircle } from 'lucide-react';
import type { Variant } from '../../../lib/catalog';
import { waLink } from '../../../lib/contact';
import { formatRupiah, monthlyInstallment, totalDownPayment } from '../../../lib/pricing';
import CreditSimulator from '../../credit-simulator';

// Angka "Kredit mulai" di panel: uang muka minimum dan tenor terpanjang dari simulasi.
const DP_OPTIONS = [20, 30, 40, 50, 60, 70];
const TENOR_OPTIONS = [12, 24, 36, 48, 60];
const MIN_DP = DP_OPTIONS[0];
const MAX_TENOR = TENOR_OPTIONS[TENOR_OPTIONS.length - 1];

type Transmission = 'Manual' | 'Otomatis';

/** Transmisi ditebak dari nama varian (MT / AT / CVT); null bila tidak tertulis. */
function transmissionOf(variant: string): Transmission | null {
  if (/\b(MT|M\/T|manual)\b/i.test(variant)) return 'Manual';
  if (/\b(AT|A\/T|CVT|otomatis|automatic)\b/i.test(variant)) return 'Otomatis';
  return null;
}

type PanelProps = { name: string; category: string; variants: Variant[]; basePrice: number | null };

export function BuyPanel({ name, category, variants, basePrice }: PanelProps) {
  const transmissions = (['Manual', 'Otomatis'] as const).filter((t) => variants.some((v) => transmissionOf(v.name) === t));
  const [transmission, setTransmission] = useState<Transmission | null>(null);
  const [selected, setSelected] = useState(0);

  const shown = variants
    .map((v, i) => ({ ...v, i }))
    .filter((v) => !transmission || [transmission, null].includes(transmissionOf(v.name)));
  const variant = variants[selected];
  const price = variant ? variant.price : basePrice;
  const offerText = `Halo Fahmi, saya ingin minta penawaran Daihatsu ${name}${variant ? ` ${variant.name}` : ''}.`;

  const chooseTransmission = (t: Transmission) => {
    const next = transmission === t ? null : t;
    setTransmission(next);
    const first = variants.findIndex((v) => !next || [next, null].includes(transmissionOf(v.name)));
    if (first >= 0) setSelected(first);
  };

  return (
    <aside className="car-panel" aria-label={`Harga Daihatsu ${name}`}>
      <span className="car-detail-cat">{category}</span>
      <h1>Daihatsu {name}</h1>

      <div className="car-panel-price">
        <span>{variant ? `Harga OTR ${variant.name}` : 'Harga OTR mulai'}</span>
        <strong>{price ? formatRupiah(price) : 'Hubungi sales'}</strong>
        {price ? (
          <p>
            Kredit mulai <b>{formatRupiah(monthlyInstallment(price * (1 - MIN_DP / 100), MAX_TENOR))}</b>/bln ×{' '}
            {MAX_TENOR} · TDP mulai {formatRupiah(totalDownPayment(price, price * (MIN_DP / 100)))}
          </p>
        ) : null}
      </div>

      {transmissions.length > 1 && (
        <div className="car-panel-group">
          <h3>Pilih transmisi</h3>
          <div className="car-chips">
            {transmissions.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={transmission === t}
                className={transmission === t ? 'is-active' : undefined}
                onClick={() => chooseTransmission(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {variants.length > 0 && (
        <div className="car-panel-group">
          <h3>Pilih tipe</h3>
          <div className="car-variant-list" role="radiogroup" aria-label="Pilih tipe">
            {shown.map((v) => (
              <button
                key={v.i}
                type="button"
                role="radio"
                aria-checked={v.i === selected}
                className={v.i === selected ? 'is-active' : undefined}
                onClick={() => setSelected(v.i)}
              >
                <span>{v.name}</span>
                <b>{v.price ? formatRupiah(v.price) : 'Hubungi sales'}</b>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="car-panel-actions">
        <a href={waLink(offerText)} target="_blank" rel="noopener noreferrer" className="wa">
          <MessageCircle size={18} /> Minta Penawaran
        </a>
        <a href={price ? '#simulasi-kredit' : '/#simulasi'} className="secondary">
          <Calculator size={17} /> Simulasi Kredit
        </a>
      </div>
      <small className="car-panel-note">Harga OTR dapat berubah sewaktu-waktu; konfirmasi harga terbaru ke sales.</small>
    </aside>
  );
}

type SimulationProps = { slug: string; name: string; fallbackImage?: string; variants: Variant[]; basePrice: number | null };

export function CreditSimulation({ slug, name, fallbackImage, variants, basePrice }: SimulationProps) {
  const priced = variants.filter((v): v is { name: string; price: number } => v.price !== null && v.price > 0);
  if (!priced.length && !basePrice) return null;

  return (
    <section className="car-detail-block car-credit" id="simulasi-kredit" data-reveal>
      <h2>Simulasi kredit {name}</h2>
      <CreditSimulator
        filterSlug={slug}
        carName={name}
        fallbackImage={fallbackImage}
        customVariants={priced.length ? priced : basePrice ? [{ name, price: basePrice }] : []}
      />
    </section>
  );
}
