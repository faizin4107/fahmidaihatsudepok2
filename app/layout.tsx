import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
 title: 'Daihatsu Depok | Konsultasi Mobil, Promo & Simulasi Kredit',
 description: 'Temukan mobil Daihatsu, lihat promo dan simulasi kredit, serta konsultasi langsung via WhatsApp bersama sales Daihatsu Depok.',
 keywords: ['Daihatsu Depok','harga Daihatsu','promo Daihatsu','simulasi kredit Daihatsu','sales Daihatsu Depok'],
 openGraph: {title:'Daihatsu Depok | Mobil Impian Anda',description:'Katalog, promo, simulasi kredit dan konsultasi pembelian Daihatsu.',images:['/images/desktop-concept.png']},
};
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="id"><body>{children}</body></html>; }
