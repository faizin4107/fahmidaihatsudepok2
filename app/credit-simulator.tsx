'use client';
import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import type { Variant } from '../lib/catalog';
import { waLink } from '../lib/contact';
import { ALL_OTR_VARIANTS, OTR_GROUPS, OTR_SOURCE_META, type OtrVariant } from '../lib/otr-catalog';
import {
  CREDIT_ADMIN_FEE,
  CREDIT_FLAT_RATE,
  CREDIT_INSURANCE_RATE,
  creditInsurance,
  monthlyInstallment,
  totalDownPayment,
} from '../lib/pricing';

const TENORS = [12, 24, 36, 48, 60] as const;
const DP_PRESETS = [20, 25, 30, 40, 50] as const;

const formatDots = (n: number) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Math.round(n));

const roundThousand = (n: number) => (n <= 0 ? 0 : Math.round(n / 1000) * 1000);

type CreditSimulatorProps = {
  filterSlug?: string;
  carName?: string;
  fallbackImage?: string;
  customVariants?: Variant[];
};

export default function CreditSimulator({ filterSlug, carName, fallbackImage, customVariants }: CreditSimulatorProps) {
  const groups = useMemo(() => {
    if (!filterSlug) return OTR_GROUPS;
    const matched = OTR_GROUPS.map((g) => ({
      group: g.group,
      items: g.items.filter((item) => item.modelSlug === filterSlug),
    })).filter((g) => g.items.length > 0);
    if (matched.length > 0) return matched;
    const pricedCustom = (customVariants || []).filter((v): v is { name: string; price: number } => v.price !== null && v.price > 0);
    if (pricedCustom.length > 0) {
      return [
        {
          group: (carName || filterSlug).toUpperCase(),
          items: pricedCustom.map((v, i) => ({
            id: `custom-${i}-${v.name}`,
            modelSlug: filterSlug,
            modelGroup: carName || filterSlug,
            name: `${carName ? `${carName} ` : ''}${v.name}`.toUpperCase(),
            price: v.price,
            image: fallbackImage || `/images/${filterSlug}/utama.png`,
          })),
        },
      ];
    }
    return OTR_GROUPS;
  }, [filterSlug, carName, fallbackImage, customVariants]);

  const flatOptions: OtrVariant[] = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  const defaultId = useMemo(() => {
    if (!filterSlug) {
      const xenia = ALL_OTR_VARIANTS.find((v) => v.name === 'ALL NEW XENIA 1.3 R CVT');
      return xenia?.id ?? flatOptions[0]?.id ?? '';
    }
    return flatOptions[0]?.id ?? '';
  }, [filterSlug, flatOptions]);

  const [selectedId, setSelectedId] = useState(defaultId);
  const selected = useMemo(
    () => flatOptions.find((v) => v.id === selectedId) ?? flatOptions[0],
    [flatOptions, selectedId],
  );

  const otr = selected?.price ?? 0;
  const insurance = creditInsurance(otr);
  const minTotalDp = insurance + CREDIT_ADMIN_FEE;
  const maxTotalDp = otr + minTotalDp;

  const [dpMurni, setDpMurni] = useState(() => Math.round(otr * 0.2));
  const [dpFocused, setDpFocused] = useState(false);
  const [dpInput, setDpInput] = useState(() => String(totalDownPayment(otr, Math.round(otr * 0.2))));
  const [selectedTenor, setSelectedTenor] = useState<number>(60);

  useEffect(() => {
    if (!selected) return;
    const nextDpMurni = Math.round(selected.price * 0.2);
    setDpMurni(nextDpMurni);
    setDpInput(String(totalDownPayment(selected.price, nextDpMurni)));
  }, [selected?.id, selected?.price]);

  if (!selected) return null;

  const safeDpMurni = Math.max(0, Math.min(dpMurni, otr));
  const totalDp = totalDownPayment(otr, safeDpMurni);
  const loan = Math.max(0, otr - safeDpMurni);
  const dpPercent = otr > 0 ? Math.round((safeDpMurni / otr) * 100) : 0;

  const installments = TENORS.map((months) => ({
    months,
    amount: roundThousand(monthlyInstallment(loan, months)),
  }));

  const activeInstallment = installments.find((x) => x.months === selectedTenor) ?? installments[installments.length - 1];

  const handleDpChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    setDpInput(digits);
    const parsedTotalDp = digits ? Math.min(Number(digits), maxTotalDp) : 0;
    const nextDpMurni = Math.max(0, Math.min(otr, parsedTotalDp - minTotalDp));
    setDpMurni(nextDpMurni);
  };

  const applyDpPreset = (pct: number) => {
    const nextDpMurni = Math.round(otr * (pct / 100));
    setDpMurni(nextDpMurni);
    setDpInput(String(totalDownPayment(otr, nextDpMurni)));
  };

  const waMessage = `Halo Fahmi, saya ingin konfirmasi simulasi kredit Daihatsu:\n• Type: ${selected.name}\n• Harga OTR: Rp ${formatDots(otr)}\n• DP murni (${dpPercent}%): Rp ${formatDots(safeDpMurni)}\n• Total DP bayar (incl. asuransi ${CREDIT_INSURANCE_RATE}% & admin 1 jt): Rp ${formatDots(totalDp)}\n• Pokok hutang: Rp ${formatDots(loan)}\n• Tenor: ${activeInstallment.months} bulan\n• Estimasi angsuran: Rp ${formatDots(activeInstallment.amount)}/bln`;

  return (
    <div className="sim-board">
      <div className="sim-topbar">
        <div className="sim-brand">
          <span className="sim-brand-mark" aria-hidden="true">
            <span />
          </span>
          <strong>Astra Daihatsu</strong>
          <span className="sim-brand-sub">Live simulasi</span>
        </div>
        <div className="sim-top-right">
          <span className="sim-branch">Depok · OTR Bekasi</span>
          <a
            className="sim-tradein-btn"
            href={waLink(`Halo Fahmi, saya ingin konsultasi Trade in untuk ${selected.name}.`)}
            target="_blank"
            rel="noreferrer"
          >
            Trade in
          </a>
        </div>
      </div>

      <div className="sim-main-grid">
        <div className="sim-car-card">
          <div className="sim-car-img-wrap">
            <img src={selected.image} alt={selected.name} loading="lazy" />
          </div>
          <div className="sim-car-title">
            <span>DAIHATSU</span>
            <strong>{selected.name}</strong>
          </div>
        </div>

        <div className="sim-controls">
          <label className="sim-row sim-row-select">
            <span className="sim-row-label">Type mobil</span>
            <span className="sim-select-wrap">
              <select
                value={selected.id}
                onChange={(e) => setSelectedId(e.target.value)}
                aria-label="Pilih tipe mobil Daihatsu"
              >
                {groups.map((g) => (
                  <optgroup key={g.group} label={g.group}>
                    {g.items.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} — Rp {formatDots(item.price)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <span className="sim-select-display" aria-hidden="true">
                <span>{selected.name}</span>
                <ChevronDown size={18} />
              </span>
            </span>
          </label>

          <div className="sim-row">
            <span className="sim-row-label">Harga OTR</span>
            <strong className="sim-row-value">{formatDots(otr)}</strong>
          </div>

          <div className="sim-row sim-row-dp">
            <div className="sim-dp-top">
              <label htmlFor={`sim-dp-${filterSlug || 'home'}`} className="sim-row-label">
                DP bayar <span className="sim-dp-pct">({dpPercent}%)</span>
              </label>
              <input
                id={`sim-dp-${filterSlug || 'home'}`}
                type="text"
                inputMode="numeric"
                className="sim-dp-input"
                value={dpFocused ? dpInput : formatDots(totalDp)}
                onFocus={() => {
                  setDpFocused(true);
                  setDpInput(String(totalDp));
                }}
                onBlur={() => setDpFocused(false)}
                onChange={(e) => handleDpChange(e.target.value)}
                aria-label="Nominal DP bayar dalam rupiah"
              />
            </div>
            <div className="sim-dp-meta">
              <span className="sim-dp-breakdown">
                DP murni {formatDots(safeDpMurni)} + asuransi {CREDIT_INSURANCE_RATE}% ({formatDots(insurance)}) + admin{' '}
                {formatDots(CREDIT_ADMIN_FEE)}
              </span>
              <div className="sim-dp-presets" role="group" aria-label="Pilihan cepat persentase DP">
                {DP_PRESETS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    className={`sim-dp-chip${dpPercent === pct ? ' is-active' : ''}`}
                    onClick={() => applyDpPreset(pct)}
                  >
                    DP {pct}%
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="sim-tenors" role="radiogroup" aria-label="Pilih jangka waktu kredit">
        {installments.map(({ months, amount }) => {
          const isSelected = months === selectedTenor;
          return (
            <button
              key={months}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`sim-tenor-card${isSelected ? ' is-active' : ''}`}
              onClick={() => setSelectedTenor(months)}
            >
              <span className="sim-tenor-label">{months} bulan</span>
              <strong className="sim-tenor-amount">{formatDots(amount)}</strong>
            </button>
          );
        })}
      </div>

      <div className="sim-strip">
        <span>
          Pilihan: <b>{selected.name}</b> · OTR <b>{formatDots(otr)}</b> · DP bayar <b>{formatDots(totalDp)}</b>
        </span>
        <span>Rate {CREDIT_FLAT_RATE.toFixed(2)}% · Angsuran per bulan, dalam rupiah</span>
      </div>

      <div className="sim-bottom">
        <p className="sim-disclaimer">
          Simulasi; persetujuan &amp; biaya akhir mengikuti leasing. Data OTR {OTR_SOURCE_META.region} (SK{' '}
          {OTR_SOURCE_META.effectiveDate}).
        </p>
        <a className="wa sim-wa-btn" href={waLink(waMessage)} target="_blank" rel="noreferrer">
          <MessageCircle size={17} /> Kirim simulasi ke WhatsApp
        </a>
      </div>
    </div>
  );
}
