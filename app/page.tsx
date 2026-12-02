import { listActiveCars, listActivePromos, listPublicTestimonials, orEmpty } from '../lib/catalog';
import HomeClient from './home-client';

// Data diambil per request agar perubahan di admin langsung tampil.
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [cars, promos, testimonials] = await Promise.all([orEmpty(listActiveCars), orEmpty(listActivePromos), orEmpty(listPublicTestimonials)]);
  return <HomeClient cars={cars} promos={promos} testimonials={testimonials} />;
}
