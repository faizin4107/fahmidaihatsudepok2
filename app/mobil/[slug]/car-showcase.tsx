'use client';
import { useState } from 'react';
import Image from 'next/image';
import type { CarColor } from '../../../lib/car-media';

type Props = {
  name: string;
  colors: CarColor[];
  gallery: string[];
  /** Foto katalog dari admin, dipakai bila folder warna belum ada. */
  fallbackImage: string;
  credit: { text: string; url: string } | null;
};

type Tab = 'exterior' | 'gallery';

export default function CarShowcase({ name, colors, gallery, fallbackImage, credit }: Props) {
  const [tab, setTab] = useState<Tab>(colors.length || fallbackImage ? 'exterior' : 'gallery');
  const [colorIndex, setColorIndex] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const color = colors[colorIndex];
  const tabs: { id: Tab; label: string }[] = [
    ...(colors.length || fallbackImage ? [{ id: 'exterior' as const, label: 'Eksterior' }] : []),
    ...(gallery.length ? [{ id: 'gallery' as const, label: 'Interior & Fitur' }] : []),
  ];
  if (!tabs.length) return null;

  return (
    <div className="car-showcase">
      {tabs.length > 1 && (
        <div className="car-showcase-tabs" role="tablist" aria-label={`Tampilan Daihatsu ${name}`}>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              className={tab === t.id ? 'is-active' : undefined}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {tab === 'exterior' && (
        <div role="tabpanel" id="panel-exterior" aria-labelledby="tab-exterior">
          {color ? (
            <>
              <div className="car-showcase-stage">
                <Image
                  key={color.image}
                  src={color.image}
                  alt={`Daihatsu ${name} warna ${color.name}`}
                  fill
                  priority
                  sizes="(max-width: 900px) 100vw, 680px"
                  className="car-showcase-img is-contain"
                />
              </div>
              <div className="car-colors">
                <p className="car-colors-name">
                  Warna: <b>{color.name}</b>
                </p>
                <div className="car-colors-list" role="radiogroup" aria-label="Pilih warna">
                  {colors.map((c, i) => (
                    <button
                      key={c.image}
                      type="button"
                      role="radio"
                      aria-checked={i === colorIndex}
                      aria-label={c.name}
                      title={c.name}
                      className={`car-swatch${i === colorIndex ? ' is-active' : ''}`}
                      style={{ background: c.hex }}
                      onClick={() => setColorIndex(i)}
                    />
                  ))}
                </div>
                <small>
                  Warna dan bentuk dapat berbeda dengan unit sesungguhnya. Konfirmasi ketersediaan warna ke sales.
                </small>
              </div>
            </>
          ) : (
            <figure className="car-showcase-figure">
              <div className="car-showcase-stage">
                <img src={fallbackImage} alt={`Daihatsu ${name}`} className="car-showcase-img" />
              </div>
              {credit && (
                <figcaption className="car-detail-credit">
                  Foto:{' '}
                  {credit.url ? (
                    <a href={credit.url} target="_blank" rel="noreferrer">
                      {credit.text}
                    </a>
                  ) : (
                    credit.text
                  )}
                </figcaption>
              )}
            </figure>
          )}
        </div>
      )}

      {tab === 'gallery' && (
        <div role="tabpanel" id="panel-gallery" aria-labelledby="tab-gallery">
          <div className="car-showcase-stage">
            <Image
              key={gallery[photoIndex]}
              src={gallery[photoIndex]}
              alt={`Interior & fitur Daihatsu ${name}, foto ${photoIndex + 1} dari ${gallery.length}`}
              fill
              sizes="(max-width: 900px) 100vw, 680px"
              className="car-showcase-img"
            />
          </div>
          {gallery.length > 1 && (
            <div className="car-thumbs">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`Lihat foto ${i + 1}`}
                  aria-current={i === photoIndex}
                  className={i === photoIndex ? 'is-active' : undefined}
                  onClick={() => setPhotoIndex(i)}
                >
                  <Image src={src} alt="" fill sizes="96px" />
                </button>
              ))}
            </div>
          )}
          <small className="car-showcase-note">
            Gambar merupakan tipe dengan varian tertinggi; tampilan dan fitur dapat berbeda pada varian lainnya.
          </small>
        </div>
      )}
    </div>
  );
}
