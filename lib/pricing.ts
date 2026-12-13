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

// Parameter simulasi kredit:
// - Bunga flat 9,50% per tahun dari pokok hutang (OTR - DP murni)
// - Asuransi 5,54% dari harga OTR ditambahkan ke Total DP
// - Biaya admin Rp 1.000.000 ditambahkan ke Total DP
export const CREDIT_FLAT_RATE = 9.5;
export const CREDIT_INSURANCE_RATE = 5.54;
export const CREDIT_ADMIN_FEE = 1_000_000;

/** Asuransi 5,54% dari harga OTR. */
export function creditInsurance(otr: number): number {
  if (otr <= 0) return 0;
  return Math.round(otr * (CREDIT_INSURANCE_RATE / 100));
}

/** Total DP bayar = DP murni + asuransi (5,54% OTR) + admin (Rp 1.000.000). */
export function totalDownPayment(otr: number, dpMurni: number): number {
  if (otr <= 0) return 0;
  return Math.max(0, Math.round(dpMurni)) + creditInsurance(otr) + CREDIT_ADMIN_FEE;
}

/** Bunga flat 9,50% per tahun: total cicilan = pokok hutang + (pokok hutang × 9,5% × tahun), dibagi jumlah bulan. */
export function monthlyInstallment(loan: number, months: number): number {
  if (loan <= 0 || months <= 0) return 0;
  const interest = loan * (CREDIT_FLAT_RATE / 100) * (months / 12);
  return (loan + interest) / months;
}
