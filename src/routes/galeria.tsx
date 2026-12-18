import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { ChevronLeft, ChevronRight, Instagram, X } from 'lucide-react';
import { salon, galleryCategories, pageHead } from '@/config/salon';
import { PageIntro } from '@/components/layout';
import { Reveal } from '@/components/fx';

export const Route = createFileRoute('/galeria')({
  validateSearch: z.object({ categoria: z.string().optional() }),
  head: () => pageHead('Galeria de trabalhos'),
  component: Gallery,
});

function Gallery() {
  const { categoria } = Route.useSearch();
  const active = categoria && galleryCategories.includes(categoria) ? categoria : undefined;
  const photos = salon.gallery.filter((g) => !active || g.cat === active);
  const [idx, setIdx] = useState<number | null>(null);
  const touch = useRef<number | null>(null);
  const go = (d: number) => setIdx((i) => (i === null ? i : (i + d + photos.length) % photos.length));
  useEffect(() => {
    if (idx === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIdx(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [idx]);
  const current = idx !== null ? photos[idx] : undefined;
  return (
    <main>
      <PageIntro eyebrow="GALERIA" title={<>Cada foto, <em>uma cliente real.</em></>}>Toque em uma foto para ver em tela cheia.</PageIntro>
      <section className="container page-pad">
        <div className="tabs">
          <Link to="/galeria" search={{}} replace resetScroll={false} className={!active ? 'active' : ''}>Todos</Link>
          {galleryCategories.map((c) => <Link key={c} to="/galeria" search={{ categoria: c }} replace resetScroll={false} className={active === c ? 'active' : ''}>{c}</Link>)}
        </div>
        <div className="masonry" key={active ?? 'all'}>
          {photos.map((g, i) => (
            <Reveal key={g.src} delay={(i % 6) * 60} className="m-item">
              <button onClick={() => setIdx(i)} aria-label={`Ampliar: ${g.title}`}>
                <img src={g.src} alt={g.title} loading="lazy" />
                <span className="m-cap"><small>{g.cat}</small>{g.title}</span>
              </button>
            </Reveal>
          ))}
        </div>
        <div className="center-row">
          <a className="btn btn-ghost" href={`https://instagram.com/${salon.instagram}`} target="_blank" rel="noreferrer"><Instagram size={17} /> Mais no Instagram</a>
        </div>
      </section>
      {current && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={current.title} onClick={() => setIdx(null)}
          onTouchStart={(e) => { touch.current = e.touches[0]?.clientX ?? null; }}
          onTouchEnd={(e) => { const s = touch.current, x = e.changedTouches[0]?.clientX; if (s !== null && x !== undefined && Math.abs(x - s) > 50) go(x < s ? 1 : -1); touch.current = null; }}>
          <button className="lb-close" aria-label="Fechar" onClick={() => setIdx(null)}><X /></button>
          <button className="lb-nav prev" aria-label="Anterior" onClick={(e) => { e.stopPropagation(); go(-1); }}><ChevronLeft /></button>
          <figure onClick={(e) => e.stopPropagation()} key={current.src}>
            <img src={current.src} alt={current.title} />
            <figcaption><small>{current.cat}</small>{current.title}<span>{(idx ?? 0) + 1} / {photos.length}</span></figcaption>
          </figure>
          <button className="lb-nav next" aria-label="Próxima" onClick={(e) => { e.stopPropagation(); go(1); }}><ChevronRight /></button>
        </div>
      )}
    </main>
  );
}
