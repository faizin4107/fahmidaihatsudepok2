import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CarFront, CheckCircle2, ChevronRight, ShieldCheck } from 'lucide-react';
import { getCarMedia } from '../../../lib/car-media';
import { getActiveCar, listActiveCars, orEmpty } from '../../../lib/catalog';
import { OFFICIAL_ACCOUNTS } from '../../../lib/contact';
import { formatRupiah, startPrice } from '../../../lib/pricing';
import ScrollEffects from '../../scroll-effects';
import CarShowcase from './car-showcase';
import { BuyPanel, CreditSimulation } from './car-purchase';

// Data diambil per request agar mobil baru/yang diubah di admin langsung tampil.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const car = await getActiveCar((await params).slug);
  if (!car) return { title: 'Mobil tidak ditemukan' };
  return {
    title: `Daihatsu ${car.name} | Harga, Warna & Simulasi Kredit`,
    description: `${car.description} Cek pilihan warna, harga OTR tiap tipe, dan simulasi kredit Daihatsu ${car.name}.`,
    openGraph: car.image_url ? { images: [car.image_url] } : undefined,
  };
}

export default async function CarPage({ params }: Props) {
  const car = await getActiveCar((await params).slug);
  if (!car) notFound();
  const [media, allCars] = await Promise.all([getCarMedia(car.slug), orEmpty(listActiveCars)]);
  const basePrice = startPrice(car);
  const otherCars = allCars.filter((c) => c.slug !== car.slug);
  const hasShowcase = media.colors.length > 0 || media.gallery.length > 0 || Boolean(car.image_url);

  return (
    <main className="car-detail-page">
      <div className="scroll-progress" aria-hidden="true" />
      <ScrollEffects />

      <nav className="car-breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/">Beranda</Link>
          </li>
          <li>
            <ChevronRight size={14} aria-hidden="true" />
            <Link href="/#cars">Mobil Baru</Link>
          </li>
          <li aria-current="page">
            <ChevronRight size={14} aria-hidden="true" />
            {car.name}
          </li>
        </ol>
      </nav>

      <section className={`car-detail-hero${hasShowcase ? '' : ' is-single'}`}>
        {hasShowcase && (
          <CarShowcase
            name={car.name}
            colors={media.colors}
            gallery={media.gallery}
            fallbackImage={car.image_url}
            credit={car.image_credit ? { text: car.image_credit, url: car.image_credit_url } : null}
          />
        )}
        <BuyPanel name={car.name} category={car.category} variants={car.variants} basePrice={basePrice} />
      </section>

      <section className="car-detail-block" data-reveal>
        <h2>Informasi Daihatsu {car.name}</h2>
        <p className="car-detail-desc">{car.description}</p>
        {car.features.length > 0 && (
          <ul className="car-detail-features">
            {car.features.map((f) => (
              <li key={f}>
                <CheckCircle2 size={17} />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {car.variants.length > 0 && (
        <section className="car-detail-block" data-reveal>
          <h2>Pilihan tipe &amp; harga</h2>
          <div className="car-detail-table-wrap">
            <table className="car-detail-table">
              <thead>
                <tr>
                  <th>Tipe</th>
                  <th>Harga OTR</th>
                </tr>
              </thead>
              <tbody>
                {car.variants.map((v) => (
                  <tr key={v.name}>
                    <td>{v.name}</td>
                    <td>{v.price ? formatRupiah(v.price) : 'Hubungi sales'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="car-detail-disclaimer">
            Harga, tipe, spesifikasi dan promo dapat berubah; konfirmasi informasi terbaru dengan sales.
          </p>
        </section>
      )}

      <CreditSimulation slug={car.slug} name={car.name} fallbackImage={car.image_url} variants={car.variants} basePrice={basePrice} />

      <div className="car-detail-notice" data-reveal>
        <ShieldCheck size={20} />
        <p>
          <b>Pembayaran aman:</b> tanda jadi, DP, dan pelunasan hanya ke rekening resmi atas nama{' '}
          <b>{OFFICIAL_ACCOUNTS.holder}</b>, bukan rekening pribadi.{' '}
          <Link href="/#pembayaran">Lihat nomor rekening resmi</Link>.
        </p>
      </div>

      {otherCars.length > 0 && (
        <section className="car-others" data-reveal>
          <h2>Mobil Daihatsu lainnya</h2>
          <div className="car-others-list">
            {otherCars.map((c) => {
              const price = startPrice(c);
              return (
                <Link key={c.slug} href={`/mobil/${c.slug}`} className="car-other">
                  <div className="car-other-img">
                    {c.image_url ? <img src={c.image_url} alt="" loading="lazy" /> : <CarFront size={32} />}
                  </div>
                  <b>Daihatsu {c.name}</b>
                  <small>{price ? `Mulai ${formatRupiah(price)}` : c.category}</small>
                  <span className="car-other-link">
                    Lihat detail <ArrowRight size={14} />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
