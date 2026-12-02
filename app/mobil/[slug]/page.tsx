import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react';
import { getActiveCar } from '../../../lib/catalog';
import { OFFICIAL_ACCOUNTS, waLink } from '../../../lib/contact';
import ScrollEffects from '../../scroll-effects';

// Data diambil per request agar mobil baru/yang diubah di admin langsung tampil.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };
const money = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const car = await getActiveCar((await params).slug);
  if (!car) return { title: 'Mobil tidak ditemukan' };
  return {
    title: `Daihatsu ${car.name} | Harga & Konsultasi`,
    description: `${car.description} Konsultasikan harga, promo dan simulasi Daihatsu ${car.name} melalui WhatsApp.`,
    openGraph: car.image_url ? { images: [car.image_url] } : undefined,
  };
}

export default async function CarPage({ params }: Props) {
  const car = await getActiveCar((await params).slug);
  if (!car) notFound();
  const wa = waLink(`Halo Fahmi, saya tertarik dengan Daihatsu ${car.name}. Mohon info harga dan promo.`);
  // Harga mulai: harga OTR mobil, atau harga varian termurah bila harga OTR belum diisi.
  const variantPrices = car.variants.map((v) => v.price).filter((p): p is number => p !== null && p > 0);
  const startPrice = car.price !== null && car.price > 0 ? car.price : variantPrices.length ? Math.min(...variantPrices) : null;

  return (
    <main className="car-detail-page">
      <div className="scroll-progress" aria-hidden="true" />
      <ScrollEffects />

      <div className="car-detail-nav">
        <Link href="/" className="car-detail-back">
          <ArrowLeft size={16} /> Kembali ke katalog
        </Link>
        <span className="car-detail-cat">{car.category}</span>
      </div>

      <section className="car-detail-hero" data-reveal>
        <div className="car-detail-info">
          <p className="eyebrow">DAIHATSU DEPOK</p>
          <h1>Daihatsu {car.name}</h1>
          <p className="car-detail-desc">{car.description}</p>

          {startPrice !== null && (
            <div className="car-detail-price">
              <span>Harga OTR mulai</span>
              <strong>{money(startPrice)}</strong>
              <small>OTR dapat berubah sewaktu-waktu</small>
            </div>
          )}

          <div className="car-detail-actions">
            <a href={wa} target="_blank" rel="noopener noreferrer" className="wa">
              <MessageCircle size={18} /> Konsultasi WhatsApp
            </a>
            <Link href="/#simulasi" className="secondary">
              Simulasi Kredit
            </Link>
          </div>
        </div>

        {car.image_url && (
          <figure className="car-detail-figure" data-parallax-box>
            <div className="car-detail-frame">
              <div className="car-detail-img-wrap" data-parallax="0.12" data-parallax-scale="0.05">
                {/* Foto berukuran 960x600 (8:5), sama dengan bingkai katalog di home */}
                <img src={car.image_url} alt={`Daihatsu ${car.name}`} width={960} height={600} />
              </div>
            </div>
            {car.image_credit && (
              <figcaption className="car-detail-credit">
                Foto:{' '}
                {car.image_credit_url ? (
                  <a href={car.image_credit_url} target="_blank" rel="noreferrer">
                    {car.image_credit}
                  </a>
                ) : (
                  car.image_credit
                )}
              </figcaption>
            )}
          </figure>
        )}
      </section>

      {car.features.length > 0 && (
        <section className="car-detail-block" data-reveal>
          <h2>Informasi kendaraan</h2>
          <ul className="car-detail-features">
            {car.features.map((f) => (
              <li key={f}>
                <CheckCircle2 size={17} />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {car.variants.length > 0 && (
        <section className="car-detail-block" data-reveal>
          <h2>Pilihan varian &amp; harga</h2>
          <div className="car-detail-table-wrap">
            <table className="car-detail-table">
              <thead>
                <tr>
                  <th>Varian</th>
                  <th>Harga OTR</th>
                </tr>
              </thead>
              <tbody>
                {car.variants.map((v) => (
                  <tr key={v.name}>
                    <td>{v.name}</td>
                    <td>{v.price ? money(v.price) : 'Hubungi sales'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="car-detail-disclaimer">
            Harga, varian, spesifikasi dan promo dapat berubah; konfirmasi informasi terbaru dengan sales.
          </p>
        </section>
      )}

      <div className="car-detail-notice" data-reveal>
        <ShieldCheck size={20} />
        <p>
          <b>Pembayaran aman:</b> tanda jadi, DP, dan pelunasan hanya ke rekening resmi atas nama{' '}
          <b>{OFFICIAL_ACCOUNTS.holder}</b>, bukan rekening pribadi.{' '}
          <Link href="/#pembayaran">Lihat nomor rekening resmi</Link>.
        </p>
      </div>
    </main>
  );
}
