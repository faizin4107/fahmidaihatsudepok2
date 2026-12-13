'use client';
import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgePercent,
  Calculator,
  CalendarCheck,
  CarFront,
  ChevronDown,
  Clock,
  Gift,
  Headset,
  Home,
  Info,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  RefreshCcw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { PublicCar, PublicPromo, PublicTestimonial } from '../lib/catalog';
import { DEALER, SALES, waLink } from '../lib/contact';
import { formatRupiah as fmtCurrency, startPrice as getStartPrice } from '../lib/pricing';
import CreditSimulator from './credit-simulator';
import HeroCarousel, { type HeroSlide } from './hero-carousel';
import SalesContact from './sales-contact';
import ScrollEffects from './scroll-effects';
import Testimonials from './testimonials';

const fmtDate = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

const NAV_LINKS = [
  { href: '#home', label: 'Beranda' },
  { href: '#cars', label: 'Daftar Mobil' },
  { href: '#promo', label: 'Promo' },
  { href: '#simulasi', label: 'Simulasi Kredit' },
  { href: '#testdrive', label: 'Test Drive' },
  { href: '#about', label: 'Tentang' },
  { href: '#kontak', label: 'Kontak' },
];

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <div className="topstrip">
        <div className="topstrip-inner">
          <span className="topstrip-badge">
            <Sparkles size={13} /> PROMO TERBARU • DP RINGAN • CICILAN MENARIK
          </span>
          <span className="topstrip-note">Hubungi sales untuk detail program resmi</span>
        </div>
      </div>
      <header className="header">
        <a className="brand" href="#home" aria-label="Astra Daihatsu Depok, ke beranda">
          <img className="brandlogo" src="/images/logo-header.png" alt="Astra Daihatsu" width={391} height={164} />
          <span className="brandbranch">Cabang Depok</span>
        </a>
        <nav className="desktopnav" aria-label="Navigasi utama">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a
          className="wa headerwa"
          href={waLink('Halo Fahmi, saya ingin konsultasi mobil Daihatsu.')}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle size={17} /> Hubungi Kami
        </a>
        <button
          type="button"
          className="menubtn"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <nav className={`mobilemenu${open ? ' is-open' : ''}`} aria-label="Navigasi seluler" aria-hidden={!open}>
        {NAV_LINKS.map((item) => (
          <a key={item.href} onClick={() => setOpen(false)} href={item.href} tabIndex={open ? 0 : -1}>
            {item.label}
          </a>
        ))}
      </nav>
    </>
  );
}

function CarCard({ car }: { car: PublicCar }) {
  const startPrice = getStartPrice(car);
  return (
    <article className="carcard">
      <a className="carimg" href={`/mobil/${car.slug}`} aria-label={`Lihat detail Daihatsu ${car.name}`}>
        {car.image_url ? (
          <img src={car.image_url} alt={`Daihatsu ${car.name}`} loading="lazy" />
        ) : (
          <div className="carimg-empty">
            <CarFront size={40} />
          </div>
        )}
        <span className="carbadge">{car.category}</span>
      </a>
      <div className="carinfo">
        <h3>Daihatsu {car.name}</h3>
        <p>{car.description}</p>
        {startPrice !== null && (
          <div className="carprice">
            <small>Mulai dari</small>
            <b>{fmtCurrency(startPrice)}</b>
          </div>
        )}
        <a className="textlink" href={`/mobil/${car.slug}`}>
          Detail &amp; tanya harga <ArrowRight size={15} />
        </a>
      </div>
    </article>
  );
}

function PromoCard({ promo }: { promo: PublicPromo }) {
  const period = promo.ends_at
    ? `Berlaku hingga ${fmtDate(promo.ends_at)}`
    : promo.starts_at
      ? `Mulai ${fmtDate(promo.starts_at)}`
      : '';
  return (
    <article className="promocard">
      <div className="promoimg">
        {promo.image_url ? (
          <img src={promo.image_url} alt={promo.title} loading="lazy" />
        ) : (
          <div className="promoimg-fallback" aria-hidden="true">
            <BadgePercent size={38} />
          </div>
        )}
        <div className="promoimg-scrim" aria-hidden="true" />
        {period && (
          <span className="promoperiod">
            <Clock size={12} /> {period}
          </span>
        )}
      </div>
      <div className="promobody">
        <h3>{promo.title}</h3>
        {promo.description && <p>{promo.description}</p>}
        <a
          className="promocard-cta"
          href={waLink(`Halo Fahmi, saya ingin info promo: ${promo.title}`)}
          target="_blank"
          rel="noreferrer"
        >
          <span>{promo.cta_text || 'Tanya Promo'}</span>
          <ArrowRight size={16} />
        </a>
      </div>
    </article>
  );
}


function BottomNav() {
  return (
    <nav className="bottomnav" aria-label="Navigasi cepat bawah">
      <a href="#home">
        <Home />
        <span>Beranda</span>
      </a>
      <a href="#cars">
        <CarFront />
        <span>Mobil</span>
      </a>
      <a href="#promo">
        <Gift />
        <span>Promo</span>
      </a>
      <a href="#about">
        <Info />
        <span>Tentang</span>
      </a>
      <a href="#kontak">
        <Phone />
        <span>Kontak</span>
      </a>
    </nav>
  );
}

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'Proses transparan',
    text: 'Informasi dan transaksi mengikuti prosedur resmi dealer.',
  },
  {
    icon: Headset,
    title: 'Konsultasi personal',
    text: 'Bantu memilih mobil terbaik dan memahami proses pembelian.',
  },
  {
    icon: BadgePercent,
    title: 'Informasi promo',
    text: 'Update program sesuai ketersediaan dan periode berlaku.',
  },
  {
    icon: MapPin,
    title: 'Jangkauan konsultasi',
    text: 'Diskusikan kebutuhan unit dan lokasi proses Anda dengan mudah.',
  },
  {
    icon: RefreshCcw,
    title: 'Trade in',
    text: 'Konsultasi opsi tukar tambah kendaraan lama Anda.',
  },
  {
    icon: CalendarCheck,
    title: 'Test drive',
    text: 'Ajukan jadwal test drive untuk konfirmasi ketersediaan unit.',
  },
];

const FAQS = [
  {
    q: 'Berapa DP mobil Daihatsu?',
    a: 'DP mengikuti tipe kendaraan, program dan persetujuan pembiayaan. Hubungi sales untuk informasi terbaru.',
  },
  {
    q: 'Apakah tersedia pembelian secara kredit?',
    a: 'Tersedia opsi kredit sesuai ketentuan lembaga pembiayaan.',
  },
  {
    q: 'Dokumen apa yang dibutuhkan untuk pengajuan?',
    a: 'Dokumen umum meliputi identitas dan dokumen pendukung sesuai persyaratan pembiayaan.',
  },
  {
    q: 'Apakah bisa trade in?',
    a: 'Trade in dapat dikonsultasikan untuk melihat proses dan penilaian kendaraan.',
  },
  {
    q: 'Bagaimana cara booking test drive?',
    a: 'Hubungi sales melalui WhatsApp untuk konfirmasi unit dan jadwal.',
  },
];

export default function HomeClient({
  cars,
  promos,
  testimonials,
}: {
  cars: PublicCar[];
  promos: PublicPromo[];
  testimonials: PublicTestimonial[];
}) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const credited = cars.filter((c) => c.image_credit);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(cars.map((c) => c.category.trim()).filter(Boolean)));
    return unique.length > 1 ? ['Semua', ...unique] : [];
  }, [cars]);

  const heroSlides: HeroSlide[] = [
    {
      id: 'intro',
      eyebrow: 'ASTRA DAIHATSU DEPOK',
      title: (
        <>
          Mobil Impian.
          <br />
          <em>Lebih Mudah</em> Bersama Fahmi.
        </>
      ),
      text: 'Temukan kendaraan untuk keluarga, aktivitas dan bisnis. Konsultasi promo, kredit dan pilihan mobil langsung.',
      image: '/images/hero.jpg',
      imageAlt: 'Daihatsu Xenia',
      primary: {
        label: 'Konsultasi sekarang',
        href: waLink('Halo Fahmi, saya ingin konsultasi mobil Daihatsu.'),
        external: true,
      },
      secondary: { label: 'Lihat katalog', href: '#cars' },
      note: (
        <>
          <ShieldCheck /> Konsultasi personal · Proses sesuai prosedur resmi
        </>
      ),
    },
    ...promos
      .filter((p) => p.image_url)
      .slice(0, 3)
      .map(
        (p): HeroSlide => ({
          id: 'promo-' + p.id,
          eyebrow: 'PROMO BERLAKU',
          title: p.title,
          text: [p.description, p.ends_at ? 'Berlaku hingga ' + fmtDate(p.ends_at) : ''].filter(Boolean).join(' · '),
          image: p.image_url,
          imageAlt: p.title,
          primary: {
            label: p.cta_text || 'Tanya Promo',
            href: waLink('Halo Fahmi, saya ingin info promo: ' + p.title),
            external: true,
          },
          secondary: { label: 'Lihat semua promo', href: '#promo' },
        }),
      ),
    ...cars
      .filter((c) => c.image_url)
      .slice(0, 4)
      .map(
        (c): HeroSlide => ({
          id: 'car-' + c.slug,
          eyebrow: c.category.toUpperCase(),
          title: (
            <>
              Daihatsu <em>{c.name}</em>
            </>
          ),
          text: c.description,
          image: c.image_url,
          imageAlt: 'Daihatsu ' + c.name,
          primary: { label: 'Lihat detail & harga', href: '/mobil/' + c.slug },
          secondary: {
            label: 'Tanya via WhatsApp',
            href: waLink('Halo Fahmi, saya tertarik dengan Daihatsu ' + c.name + '.'),
            external: true,
          },
        }),
      ),
  ];

  const filtered = cars.filter((c) => {
    const matchCategory = selectedCategory === 'Semua' || c.category.trim() === selectedCategory;
    const matchQuery = (c.name + ' ' + c.category).toLowerCase().includes(query.toLowerCase());
    return matchCategory && matchQuery;
  });

  const testDriveImage = cars.find((c) => c.image_url)?.image_url || '/images/rocky.jpg';

  return (
    <main id="home">
      <Header />
      <HeroCarousel slides={heroSlides} />

      <section className="shortcut" aria-label="Menu cepat">
        <a href="#cars">
          <span className="shortcut-ico">
            <CarFront />
          </span>
          <b>Daftar Mobil</b>
        </a>
        <a href="#promo">
          <span className="shortcut-ico">
            <BadgePercent />
          </span>
          <b>Promo</b>
        </a>
        <a href="#simulasi">
          <span className="shortcut-ico">
            <Calculator />
          </span>
          <b>Simulasi</b>
        </a>
        <a href="#testdrive">
          <span className="shortcut-ico">
            <CalendarCheck />
          </span>
          <b>Test Drive</b>
        </a>
        <a href={waLink('Halo Fahmi, saya ingin konsultasi.')} target="_blank" rel="noreferrer">
          <span className="shortcut-ico is-wa">
            <MessageCircle />
          </span>
          <b>WhatsApp</b>
        </a>
      </section>

      <section className="section catalog" id="cars" data-reveal>
        <div className="sectionhead">
          <div>
            <p className="eyebrow">PILIHAN KENDARAAN</p>
            <h2>Temukan mobil impian Anda</h2>
            <p>Jelajahi lini kendaraan Daihatsu terbaru.</p>
          </div>
          <div className="catalog-tools">
            <div className="search">
              <Search />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari model mobil..."
                aria-label="Cari model mobil"
              />
            </div>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="cat-pills" role="tablist" aria-label="Filter kategori mobil">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`cat-pill${selectedCategory === cat ? ' is-active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="cargrid">
          {filtered.map((car) => (
            <CarCard key={car.slug} car={car} />
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="empty-state">
            {cars.length
              ? 'Model tidak ditemukan. Coba kata kunci atau kategori lain.'
              : 'Katalog sedang diperbarui. Hubungi kami via WhatsApp untuk informasi unit.'}
          </p>
        )}
      </section>

      <section className="promo" id="promo" data-reveal data-parallax-box>
        <div className="promo-orb promo-orb-1" data-parallax="-0.18" data-parallax-x="0.06" aria-hidden="true" />
        <div className="promo-orb promo-orb-2" data-parallax="0.16" data-parallax-x="-0.08" aria-hidden="true" />
        <div className="promo-grid-fx" aria-hidden="true" />

        <div className="promo-copy">
          <p className="eyebrow">
            <Sparkles size={13} /> PENAWARAN TERBARU
          </p>
          <h2>
            Punya mobil baru
            <br />
            lebih mudah!
          </h2>
          <p>Dapatkan program pembiayaan spesial, DP ringan, dan konsultasi transparan langsung dari dealer resmi.</p>
          <div className="promo-highlights">
            <span>DP Ringan</span>
            <span>Cicilan Menarik</span>
            <span>Proses Resmi</span>
          </div>
          <div className="promo-actions">
            <a
              className="primary promo-cta"
              href={waLink('Halo Fahmi, saya ingin mengetahui promo Daihatsu terbaru.')}
              target="_blank"
              rel="noreferrer"
            >
              Tanya promo sekarang <ArrowRight size={17} />
            </a>
            <a className="promo-sim-link" href="#simulasi">
              Hitung Simulasi
            </a>
          </div>
        </div>

        <div className="promo-visual">
          <div className="promoart-back" data-parallax="-0.08" data-parallax-rotate="5" aria-hidden="true">
            <span>ASTRA DAIHATSU</span>
            <small>DEPOK • OFFICIAL PROGRAM</small>
          </div>
          <div className="promoart" data-parallax="0.15" data-parallax-rotate="-4">
            <span className="promoart-tag">PROGRAM RESMI</span>
            <span className="promoart-brand">DAIHATSU</span>
            <b>
              DRIVE YOUR
              <br />
              NEXT STORY
            </b>
            <div className="promoart-chips">
              <span>DP Ringan</span>
              <span>Tenor s.d 8 Thn</span>
            </div>
          </div>
        </div>
      </section>

      {promos.length > 0 && (
        <section className="section promolist" aria-label="Promo berlaku" data-reveal>
          <div className="promolist-head">
            <div>
              <p className="eyebrow">PROGRAM BERLAKU</p>
              <h3>Promo pilihan bulan ini</h3>
            </div>
            <span className="promolist-count">{promos.length} Program Aktif</span>
          </div>
          <div className="promogrid">
            {promos.map((p) => (
              <PromoCard key={p.id} promo={p} />
            ))}
          </div>
        </section>
      )}

      <section className="section" id="simulasi" data-reveal>
        <div className="sectionhead">
          <div>
            <p className="eyebrow">RENCANAKAN PEMBELIAN</p>
            <h2>Simulasi kredit Daihatsu</h2>
            <p>Pilih tipe mobil dan sesuaikan DP bayar untuk melihat estimasi cicilan 12–60 bulan.</p>
          </div>
        </div>
        <CreditSimulator />
      </section>

      <section className="benefits" id="about" data-reveal>
        <div className="sectionhead">
          <div>
            <p className="eyebrow">LAYANAN KAMI</p>
            <h2>Lebih nyaman dalam setiap langkah</h2>
          </div>
        </div>
        <div className="benefitgrid">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="benefitcard">
                <div className="benefit-ico">
                  <Icon />
                </div>
                <b>{b.title}</b>
                <p>{b.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="split section" id="testdrive" data-reveal>
        <div className="testdrive-stage" data-parallax-box>
          <div className="testdrive-media" data-parallax="0.18" data-parallax-scale="0.06">
            <img src={testDriveImage} alt="Test drive unit Daihatsu" loading="lazy" />
          </div>
          <div className="testdrive-scrim" aria-hidden="true" />
          <div className="testdriveart" data-parallax="-0.08">
            <span>TEST DRIVE</span>
            <b>Feel the drive.</b>
            <small>Unit siap dicoba di showroom Depok atau janjian sesuai jadwal Anda.</small>
          </div>
        </div>
        <div className="testdrive-copy">
          <p className="eyebrow">COBA SEBELUM MEMILIH</p>
          <h2>Booking test drive</h2>
          <p>
            Rasakan langsung kenyamanan, performa, dan fitur kendaraan pilihan Anda. Hubungi kami untuk menyesuaikan
            jadwal dan ketersediaan unit.
          </p>
          <a
            className="primary"
            href={waLink('Halo Fahmi, saya ingin booking test drive. Mohon info jadwal yang tersedia.')}
            target="_blank"
            rel="noreferrer"
          >
            Booking via WhatsApp <ArrowRight size={17} />
          </a>
        </div>
      </section>

      <Testimonials items={testimonials} />
      <SalesContact />
      <ScrollEffects />

      <section className="faq section" data-reveal>
        <div>
          <p className="eyebrow">FAQ</p>
          <h2>Pertanyaan umum</h2>
        </div>
        <div className="faq-list">
          {FAQS.map((item) => (
            <details key={item.q}>
              <summary>
                <span>{item.q}</span>
                <ChevronDown />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="closing" data-reveal data-parallax-box>
        <div className="closing-glow closing-glow-1" data-parallax="-0.15" aria-hidden="true" />
        <div className="closing-glow closing-glow-2" data-parallax="0.14" aria-hidden="true" />
        <div className="closing-copy">
          <h2>Siap memiliki mobil Daihatsu impian?</h2>
          <p>Konsultasikan kebutuhan, promo terbaru, dan simulasi kredit terbaik Anda.</p>
        </div>
        <a
          className="wa closing-wa"
          href={waLink('Halo Fahmi, saya ingin konsultasi dan mulai proses pembelian mobil.')}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle size={18} /> Hubungi sales sekarang
        </a>
      </section>

      <footer className="footer">
        <div className="footerbrand">
          <div className="brand footerlogo">
            <img className="brandlogo" src="/images/logo-header.png" alt="Astra Daihatsu" width={391} height={164} loading="lazy" />
            <span className="brandbranch">Cabang Depok</span>
          </div>
          <p>Informasi produk, promo dan konsultasi pembelian kendaraan Daihatsu bersama sales resmi.</p>
        </div>
        <div>
          <h4>Menu</h4>
          <a href="#home">Beranda</a>
          <a href="#cars">Daftar mobil</a>
          <a href="#promo">Promo</a>
          <a href="#simulasi">Simulasi kredit</a>
        </div>
        <div>
          <h4>Layanan</h4>
          <a href="#testdrive">Test drive</a>
          <a href="#about">Trade in</a>
          <a href="#simulasi">Konsultasi kredit</a>
        </div>
        <div>
          <h4>Kontak</h4>
          <a href={waLink('Halo Fahmi')} target="_blank" rel="noreferrer">
            WhatsApp: {SALES.whatsapp.display}
          </a>
          <a href={'tel:' + SALES.phone.tel}>Telepon: {SALES.phone.display}</a>
          <a href={DEALER.mapsUrl} target="_blank" rel="noreferrer">
            Showroom: Jl. Margonda Raya No.51, Depok
          </a>
          <a href="#pembayaran">Rekening resmi pembayaran</a>
          <a href="/kebijakan-privasi">Kebijakan privasi</a>
        </div>
        <div className="copyright">
          © {new Date().getFullYear()} • Website informasi dan konsultasi penjualan. Harga, promo, gambar,
          spesifikasi dan ketersediaan dapat berubah. Website pribadi {SALES.name}, {SALES.title} {DEALER.company}{' '}
          {DEALER.branch}; bukan situs resmi PT Astra International Tbk maupun Daihatsu. Pembayaran hanya ke rekening
          resmi perusahaan (
          <a style={{ fontSize: 'inherit', textDecoration: 'underline' }} href="#pembayaran">
            lihat rekening
          </a>
          ).
          {credited.length > 0 && (
            <>
              <br />
              Foto kendaraan:{' '}
              {credited.map((c, i) => (
                <span key={c.slug}>
                  {i > 0 && '; '}
                  {c.name} —{' '}
                  {c.image_credit_url ? (
                    <a
                      style={{ fontSize: 'inherit', textDecoration: 'underline' }}
                      href={c.image_credit_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {c.image_credit}
                    </a>
                  ) : (
                    c.image_credit
                  )}
                </span>
              ))}
              .
            </>
          )}
        </div>
      </footer>

      <a
        className="floatingwa"
        href={waLink('Halo Fahmi, saya ingin konsultasi Daihatsu.')}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
      >
        <MessageCircle />
      </a>
      <BottomNav />
    </main>
  );
}
