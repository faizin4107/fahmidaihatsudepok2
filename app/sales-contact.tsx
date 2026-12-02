'use client';
import { useState } from 'react';
import { AlertTriangle, Check, Clock, Copy, ExternalLink, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { DEALER, OFFICIAL_ACCOUNTS, SALES, waLink } from '../lib/contact';

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="sc-copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value.replace(/\D/g, ''));
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          /* clipboard tidak tersedia (mis. bukan HTTPS) — nomor tetap bisa disalin manual */
        }
      }}
      aria-label={`Salin nomor rekening ${label}`}
    >
      {copied ? <Check /> : <Copy />} {copied ? 'Tersalin' : 'Salin'}
    </button>
  );
}

/** Profil sales, info showroom, dan rekening resmi — elemen utama kepercayaan pengunjung. */
export default function SalesContact() {
  return (
    <section className="section sc" id="kontak" data-reveal>
      <div className="sc-profile">
        <div className="sc-photo" data-parallax-box>
          <div className="sc-photo-glow" data-parallax="-0.12" aria-hidden="true" />
          <div className="sc-photo-inner" data-parallax="0.06">
            <img src={SALES.photo} alt={`Foto ${SALES.name}`} width={408} height={612} loading="lazy" />
          </div>
        </div>
        <div className="sc-bio">
          <p className="eyebrow">SALES CONSULTANT ANDA</p>
          <h2>{SALES.name}</h2>
          <p className="sc-role">{SALES.title} · {DEALER.company}, {DEALER.branch}</p>
          <p>
            Siap membantu Anda memilih mobil, menghitung simulasi kredit, tukar tambah, hingga serah terima unit.
            Seluruh transaksi diproses resmi melalui dealer.
          </p>
          <div className="sc-actions">
            <a className="wa" href={waLink('Halo Fahmi, saya ingin konsultasi mobil Daihatsu.')} target="_blank" rel="noreferrer">
              <MessageCircle /> WhatsApp {SALES.whatsapp.display}
            </a>
            <a className="secondary sc-call" href={`tel:${SALES.phone.tel}`}>
              <Phone /> Telepon {SALES.phone.display}
            </a>
          </div>
          <p className="sc-verify">
            <ShieldCheck /> Ingin memastikan? Kunjungi showroom di alamat di bawah dan tanyakan langsung ke dealer.
          </p>
        </div>
      </div>

      <div className="sc-grid">
        <div className="sc-card">
          <h3>Showroom</h3>
          <p className="sc-dealer"><b>{DEALER.company}</b><span>{DEALER.branch}</span></p>
          <p className="sc-line"><MapPin /> <span>{DEALER.address}</span></p>
          <p className="sc-line"><Clock /> <span>Jam operasional {DEALER.hours}</span></p>
          <div className="sc-map">
            <iframe src={DEALER.mapsEmbedUrl} title="Peta lokasi showroom" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
          <a className="textlink" href={DEALER.mapsUrl} target="_blank" rel="noreferrer">
            Buka di Google Maps <ExternalLink size={14} />
          </a>
        </div>

        <div className="sc-card sc-pay" id="pembayaran">
          <h3><ShieldCheck /> Pembayaran aman</h3>
          <p>
            Tanda jadi, DP, dan pelunasan <b>hanya</b> ditransfer ke rekening resmi perusahaan atas nama
            <b> {OFFICIAL_ACCOUNTS.holder}</b>:
          </p>
          <ul className="sc-accounts">
            {OFFICIAL_ACCOUNTS.banks.map((a) => (
              <li key={a.number}>
                <div>
                  <small>{a.bank} · {a.branch}</small>
                  <b>{a.number}</b>
                </div>
                <CopyButton value={a.number} label={`${a.bank} ${a.number}`} />
              </li>
            ))}
          </ul>
          <div className="sc-warning">
            <AlertTriangle />
            <p>
              Saya <b>tidak pernah</b> meminta transfer ke rekening pribadi atau atas nama perorangan. Jika menerima
              permintaan seperti itu, jangan transfer dan konfirmasi ke showroom. Minta kuitansi resmi untuk setiap pembayaran.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
