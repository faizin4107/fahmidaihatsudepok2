import type { Metadata } from 'next';
import Link from 'next/link';
import { DEALER, SALES, waLink } from '../../lib/contact';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi | Daihatsu Depok',
  description: `Cara ${SALES.name} mengumpulkan, menggunakan, dan melindungi data pribadi pengunjung website.`,
};

// Perbarui tanggal ini setiap kali isi kebijakan diubah.
const UPDATED = '3 Desember 2026';

const h2 = { fontFamily: 'Manrope', fontSize: 22, margin: '32px 0 10px' } as const;
const p = { color: '#334155', lineHeight: 1.75, margin: '0 0 12px' } as const;
const ul = { color: '#334155', lineHeight: 1.75, paddingLeft: 22, margin: '0 0 12px' } as const;

export default function PrivacyPage() {
  return (
    <main style={{ maxWidth: 820, margin: 'auto', padding: '32px 20px 60px' }}>
      <Link href="/">← Kembali ke beranda</Link>
      <h1 style={{ fontFamily: 'Manrope', fontSize: 'clamp(30px,5vw,42px)', margin: '18px 0 6px' }}>Kebijakan Privasi</h1>
      <p style={{ ...p, color: '#657080', fontSize: 14 }}>Terakhir diperbarui: {UPDATED}</p>

      <p style={p}>
        Website ini adalah website pribadi <b>{SALES.name}</b>, {SALES.title} {DEALER.company} {DEALER.branch}. Kebijakan ini
        menjelaskan data pribadi apa yang kami kumpulkan, untuk apa, dan hak Anda atas data tersebut sesuai Undang-Undang
        Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.
      </p>

      <h2 style={h2}>1. Data yang kami kumpulkan</h2>
      <ul style={ul}>
        <li><b>Saat Anda menghubungi kami</b> melalui WhatsApp, telepon, atau formulir: nama, nomor telepon/WhatsApp, model mobil yang diminati, dan isi pesan Anda.</li>
        <li><b>Saat proses pembelian</b>: data yang diperlukan dealer dan perusahaan pembiayaan untuk pemesanan, kredit, dan dokumen kendaraan. Data ini diserahkan langsung sesuai prosedur resmi dealer.</li>
        <li><b>Testimoni</b>: nama (dapat disingkat), kota, model mobil, bulan pembelian, kutipan testimoni, dan foto serah terima. Hanya ditampilkan <b>setelah Anda memberi izin</b>.</li>
      </ul>
      <p style={p}>Kami tidak meminta data rekening bank, PIN, kata sandi, atau kode OTP melalui website maupun WhatsApp.</p>

      <h2 style={h2}>2. Tujuan penggunaan</h2>
      <ul style={ul}>
        <li>Menjawab pertanyaan, mengirim informasi harga, promo, dan simulasi kredit.</li>
        <li>Mengatur jadwal test drive dan memproses pembelian bersama dealer.</li>
        <li>Melakukan tindak lanjut (follow-up) atas konsultasi Anda.</li>
        <li>Menampilkan testimoni di website, hanya dengan izin Anda.</li>
      </ul>

      <h2 style={h2}>3. Pembagian data</h2>
      <p style={p}>Data Anda tidak dijual atau disewakan. Data hanya dibagikan kepada:</p>
      <ul style={ul}>
        <li><b>{DEALER.company} {DEALER.branch}</b>, untuk memproses pemesanan dan pembelian kendaraan.</li>
        <li><b>Perusahaan pembiayaan (leasing)</b>, hanya bila Anda mengajukan kredit dan menyetujuinya.</li>
        <li>Pihak berwenang, bila diwajibkan oleh peraturan perundang-undangan.</li>
      </ul>

      <h2 style={h2}>4. Layanan pihak ketiga di website ini</h2>
      <ul style={ul}>
        <li><b>WhatsApp</b>: tombol WhatsApp membuka aplikasi WhatsApp. Percakapan di sana juga tunduk pada kebijakan privasi WhatsApp/Meta.</li>
        <li><b>Google Maps</b>: peta lokasi showroom dimuat dari Google, yang dapat menggunakan cookie sesuai kebijakan privasi Google.</li>
        <li>Website ini <b>tidak</b> memasang alat analitik atau iklan pihak ketiga. Bila kelak ditambahkan, kebijakan ini akan diperbarui.</li>
      </ul>

      <h2 style={h2}>5. Cookie</h2>
      <p style={p}>
        Website ini tidak memakai cookie untuk melacak pengunjung. Satu-satunya cookie dari website ini adalah cookie sesi
        login untuk administrator.
      </p>

      <h2 style={h2}>6. Penyimpanan dan keamanan</h2>
      <p style={p}>
        Data disimpan di server dengan akses terbatas hanya untuk administrator dan dijaga dengan langkah keamanan yang wajar.
        Data disimpan selama diperlukan untuk tujuan di atas atau selama diwajibkan peraturan, lalu dihapus.
      </p>

      <h2 style={h2}>7. Hak Anda</h2>
      <p style={p}>Anda berhak untuk:</p>
      <ul style={ul}>
        <li>mengetahui dan meminta salinan data pribadi Anda yang kami simpan;</li>
        <li>memperbaiki data yang tidak akurat;</li>
        <li>meminta penghapusan data, termasuk menurunkan testimoni dan foto Anda dari website;</li>
        <li>menarik kembali persetujuan yang pernah diberikan.</li>
      </ul>
      <p style={p}>Permintaan akan ditindaklanjuti dalam waktu yang wajar setelah identitas Anda kami pastikan.</p>

      <h2 style={h2}>8. Kontak</h2>
      <p style={p}>
        Untuk pertanyaan atau permintaan terkait data pribadi, hubungi {SALES.name}:<br />
        WhatsApp <a href={waLink('Halo Fahmi, saya ingin menanyakan data pribadi saya.')} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>{SALES.whatsapp.display}</a>
        {' '}· Telepon <a href={`tel:${SALES.phone.tel}`} style={{ textDecoration: 'underline' }}>{SALES.phone.display}</a><br />
        Showroom: {DEALER.address}
      </p>
    </main>
  );
}
