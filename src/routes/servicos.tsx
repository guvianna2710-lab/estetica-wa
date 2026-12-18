import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { ArrowUpRight, Clock } from 'lucide-react';
import { salon, pageHead, priceLabel } from '@/config/salon';
import { PageIntro } from '@/components/layout';
import { Reveal } from '@/components/fx';
import { catalogQuery } from '@/lib/api';
import { durationLabel } from '@/lib/booking';

export const Route = createFileRoute('/servicos')({
  validateSearch: z.object({ categoria: z.string().optional() }),
  head: () => pageHead('Serviços'),
  component: Services,
});

function Services() {
  const { categoria } = Route.useSearch();
  const { data, isLoading, error, refetch } = useQuery(catalogQuery);
  const cats = salon.categories.map((c) => c.name);
  const active = categoria && cats.includes(categoria) ? categoria : cats[0]!;
  const list = data?.services.filter((s) => s.category === active) ?? [];
  return (
    <main>
      <PageIntro eyebrow="SERVIÇOS" title={<>Tudo o que você precisa, <em>em um só lugar.</em></>}>
        A maioria dos tratamentos começa com uma avaliação, por isso muitos valores são sob consulta.
      </PageIntro>
      <section className="container page-pad">
        <div className="tabs" role="tablist">
          {cats.map((c) => (
            <Link key={c} to="/servicos" search={{ categoria: c }} replace resetScroll={false} role="tab" aria-selected={c === active} className={c === active ? 'active' : ''}>{c}</Link>
          ))}
        </div>
        <p className="cat-desc">{salon.categories.find((c) => c.name === active)?.detail}</p>
        {isLoading && <div className="svc-list">{[1, 2, 3, 4].map((i) => <div key={i} className="svc skeleton" />)}</div>}
        {error && <div className="alert">Não foi possível carregar os serviços. <button className="text-link" onClick={() => refetch()}>Tentar novamente</button></div>}
        <div className="svc-list" key={active}>
          {list.map((s, i) => (
            <Reveal key={s.id} delay={i * 50} className="svc">
              <div className="svc-main">
                <span className="svc-index">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{s.name}</h3>
                  <p>{s.description}</p>
                </div>
              </div>
              <div className="svc-side">
                <span className="svc-meta"><Clock size={13} /> {durationLabel(s.duration)}</span>
                <span className="svc-price">{priceLabel(Number(s.price))}</span>
                <Link to="/agendar" search={{ servico: s.id }} className="btn btn-outline btn-sm">Agendar <ArrowUpRight size={14} /></Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
