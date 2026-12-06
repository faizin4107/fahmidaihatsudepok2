import type { PublicCar } from './catalog';

// Harga & simulasi kredit — dipakai home dan halaman detail mobil (aman untuk komponen client).

export const formatRupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

/** Harga mulai: harga OTR mobil, atau harga varian termurah bila harga OTR belum diisi. */
export function startPrice(car: Pick<PublicCar, 'price' | 'variants'>): number | null {
  if (car.price !== null && car.price > 0) return car.price;
  const prices = car.variants.map((v) => v.price).filter((p): p is number => p !== null && p > 0);
  return prices.length ? Math.min(...prices) : null;
}

// Parameter simulasi (tidak ditampilkan ke pengunjung): bunga flat per tahun & biaya admin
// yang ditambahkan ke total cicilan lalu dibagi rata sepanjang tenor.
const CREDIT_FLAT_RATE = 9.5;
const CREDIT_ADMIN_FEE = 1_000_000;

/** Bunga flat: total cicilan = pokok + (pokok × rate × tahun) + admin, dibagi jumlah bulan. */
export function monthlyInstallment(loan: number, months: number): number {
  if (loan <= 0 || months <= 0) return 0;
  const interest = loan * (CREDIT_FLAT_RATE / 100) * (months / 12);
  return (loan + interest + CREDIT_ADMIN_FEE) / months;
}
