import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Check, Leaf, MapPin, Navigation, Sparkles, Star, Syringe, Waves } from 'lucide-react';
import { salon, pageHead, mapsUrl } from '@/config/salon';
import { SectionTitle, Logo } from '@/components/layout';
import { Reveal, Tilt, Counter, GoldDust, useSpotlight } from '@/components/fx';

export const Route = createFileRoute('/')({ head: () => pageHead('Estética avançada na Hípica'), component: Home });

const icons = { sparkles: Sparkles, syringe: Syringe, waves: Waves, leaf: Leaf };

/** Aberto agora? Usa os dias e horas do config (Brasília). */
function useOpenNow() {
  const [state, setState] = useState<{ open: boolean; label: string } | null>(null);
  useEffect(() => {
    const { openDays, openHour, closeHour } = salon;
    const names = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    const calc = () => {
      const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
      const d = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
      const workDay = openDays.includes(d);
      if (workDay && h >= openHour && h < closeHour) return setState({ open: true, label: `Aberto agora · até ${closeHour}h` });
      if (workDay && h < openHour) return setState({ open: false, label: `Fechado · abre hoje às ${openHour}h` });
      let n = (d + 1) % 7; while (!openDays.includes(n)) n = (n + 1) % 7;
      setState({ open: false, label: `Fechado · abre ${n === (d + 1) % 7 ? 'amanhã' : names[n]} às ${openHour}h` });
    };
    calc();
    const t = setInterval(calc, 60000);
    return () => clearInterval(t);
  }, []);
  return state;
}

/** Carrossel: arrastar com o mouse, setas no computador, deslizar no celular. */
function SnapRow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const el = ref.current; if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(() => {
    update();
    const move = (e: PointerEvent) => {
      const d = drag.current, el = ref.current; if (!d.down || !el) return;
      const dx = e.clientX - d.x;
      if (Math.abs(dx) > 5) d.moved = true;
      el.scrollLeft = d.left - dx;
    };
    const up = () => {
      const el = ref.current; if (!drag.current.down || !el) return;
      drag.current.down = false; el.classList.remove('dragging');
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('resize', update); };
  }, []);
  const go = (dir: number) => { const el = ref.current; if (el) el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: 'smooth' }); };
  return (
    <div className="snap-wrap">
      <div
        className="snap-row"
        ref={ref}
        onScroll={update}
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' || e.button !== 0 || !ref.current) return;
          drag.current = { down: true, x: e.clientX, left: ref.current.scrollLeft, moved: false };
          ref.current.classList.add('dragging');
        }}
        onClickCapture={(e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } }}
      >
        {children}
      </div>
      <button type="button" className="snap-nav prev" aria-label="Fotos anteriores" disabled={edge.start} onClick={() => go(-1)}><ChevronLeft size={22} /></button>
      <button type="button" className="snap-nav next" aria-label="Próximas fotos" disabled={edge.end} onClick={() => go(1)}><ChevronRight size={22} /></button>
    </div>
  );
}

function Home() {
  const heroRef = useSpotlight<HTMLElement>();
  const status = useOpenNow();
  return (
    <main>
      <section className="hero" ref={heroRef}>
        <GoldDust density={90} />
        <div className="hero-glow" aria-hidden />
        <div className="container hero-grid">
          <div className="hero-copy">
            <Reveal><span className="eyebrow"><Sparkles size={14} /> ESTÉTICA AVANÇADA · HÍPICA, PORTO ALEGRE</span></Reveal>
            <Reveal delay={100}>
              <h1>Tecnologia que <span className="gold-text">cuida</span><br />da sua <span className="script">pele</span></h1>
            </Reveal>
            <Reveal delay={200}><p className="lead">Laser, Ultraformer, injetáveis, limpeza de pele, tratamentos corporais e quiropraxia. Escolha o serviço e veja os horários livres na hora — agende online, a qualquer hora.</p></Reveal>
            <Reveal delay={300} className="hero-actions">
              <Link to="/agendar" className="btn btn-gold btn-lg">Agendar horário <ArrowRight size={18} /></Link>
              <Link to="/galeria" className="btn btn-ghost btn-lg">Ver trabalhos</Link>
            </Reveal>
            <Reveal delay={400} className="hero-meta">
              {status && <span className={`live ${status.open ? 'on' : ''}`}><i />{status.label}</span>}
              <a href={mapsUrl} target="_blank" rel="noreferrer"><MapPin size={13} /> {salon.address}</a>
              <a href={mapsUrl} target="_blank" rel="noreferrer"><Star size={13} fill="currentColor" /> 5,0 no Google · {salon.googleRating.count} avaliações</a>
            </Reveal>
          </div>
          <div className="hero-visual" aria-hidden>
            {salon.heroPhotos.map((src, i) => (
              <div key={src} className={`float-card fc-${i}`}>
                <img src={src} alt="" width={420} height={520} fetchPriority={i === 0 ? 'high' : 'auto'} />
              </div>
            ))}
            <div className="hero-badge"><Logo size="sm" /></div>
          </div>
        </div>
        <a href="#servicos" className="scroll-hint" aria-label="Rolar para os serviços"><span /></a>
      </section>

      <div className="marquee" aria-hidden>
        <div className="marquee-track">
          {[...salon.marquee, ...salon.marquee].map((m, i) => <span key={i}>{m}<i>✦</i></span>)}
        </div>
      </div>

      <section className="stats container">
        {salon.stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 90} className="stat">
            <strong className="gold-text"><Counter value={s.value} prefix={s.prefix} suffix={s.suffix} /></strong>
            <span>{s.label}</span>
          </Reveal>
        ))}
      </section>

      <section id="servicos" className="section container">
        <SectionTitle eyebrow="SERVIÇOS" title={<>Do rosto ao corpo.<br /><em>Com tecnologia.</em></>}>
          Quatro áreas de tratamento, sempre começando por uma avaliação.
        </SectionTitle>
        <div className="cat-grid">
          {salon.categories.map((c, i) => {
            const Icon = icons[c.icon as keyof typeof icons];
            return (
              <Reveal key={c.name} delay={i * 90}>
                <Tilt className="cat-card">
                  <Link to="/servicos" search={{ categoria: c.name }} className="cat-link">
                    <span className="cat-num">0{i + 1}</span>
                    <span className="cat-icon"><Icon size={26} strokeWidth={1.3} /></span>
                    <h3>{c.name}</h3>
                    <p>{c.detail}</p>
                    <span className="cat-more">Ver serviços <ArrowUpRight size={16} /></span>
                  </Link>
                </Tilt>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="section showcase">
        <div className="container">
          <SectionTitle eyebrow="TRABALHOS REAIS" title={<>Tratamentos que <em>fazem diferença.</em></>}>
            Direto do Instagram da Estética WA. Arraste para o lado.
          </SectionTitle>
        </div>
        <SnapRow>
          {salon.gallery.slice(0, 10).map((g, i) => (
            <Link to="/galeria" search={{ categoria: g.cat }} key={g.src} className="snap-card" style={{ animationDelay: `${i * 60}ms` }}>
              <img src={g.src} alt={g.title} loading="lazy" width={330} height={420} />
              <span><small>{g.cat}</small>{g.title}</span>
            </Link>
          ))}
          <Link to="/galeria" className="snap-card snap-more"><span>Ver galeria completa <ArrowRight size={18} /></span></Link>
        </SnapRow>
      </section>

      <section className="section container keune">
        <Reveal className="keune-visual">
          <Tilt className="keune-photo" max={6}>
            <img src="/fotos/espaco-recepcao.jpg" alt="Recepção da Estética WA" loading="lazy" width={600} height={620} />
          </Tilt>
          <div className="keune-seal"><span>+20</span>ANOS</div>
        </Reveal>
        <div>
          <SectionTitle eyebrow={salon.keune.title.toUpperCase()} title={<>Experiência de quem <em>cuida há mais de 20 anos.</em></>}>
            {salon.keune.text}
          </SectionTitle>
          <Reveal as="ul" className="check-list" delay={120}>
            {salon.keune.points.map((p) => <li key={p}><Check size={16} />{p}</li>)}
          </Reveal>
          <Reveal delay={200}><Link to="/equipe" className="text-link">Conheça a equipe <ArrowRight size={16} /></Link></Reveal>
        </div>
      </section>

      <section className="section reviews">
        <div className="container">
          <SectionTitle eyebrow="PROMOÇÕES" title={<>Cuidado de clínica, <em>preço acessível.</em></>} center>
            Valores divulgados no Instagram. Confira também os pacotes corporais.
          </SectionTitle>
          <div className="review-grid">
            {salon.promos.map((p, i) => (
              <Reveal key={p.name} delay={i * 100}>
                <Tilt className="review promo" max={5}>
                  <small className="muted">{p.note}</small>
                  <strong className="gold-text promo-price">{p.price}</strong>
                  <div className="review-by"><strong>{p.name}</strong></div>
                  <Link to="/agendar" className="text-link">Agendar <ArrowRight size={15} /></Link>
                </Tilt>
              </Reveal>
            ))}
          </div>
          <Reveal className="center-row"><Link to="/eventos" className="btn btn-gold">Ver pacotes <ArrowRight size={16} /></Link></Reveal>
          <SectionTitle eyebrow="AVALIAÇÕES NO GOOGLE" title={<>Nota <em>5,0</em> de quem já foi.</>} center />
          <div className="review-grid">
            {salon.testimonials.map((t, i) => (
              <Reveal key={i} delay={i * 100}>
                <Tilt className="review" max={5}>
                  <div className="stars">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={14} fill="currentColor" />)}</div>
                  <p>“{t.text}”</p>
                  <div className="review-by"><strong>{t.name}</strong><small>{t.service}</small></div>
                </Tilt>
              </Reveal>
            ))}
          </div>
          <Reveal className="partner">
            <span className="eyebrow">NO MESMO ENDEREÇO</span>
            <h3>{salon.partner.name}</h3>
            <p>{salon.partner.text}</p>
            <div className="row wrap" style={{ justifyContent: 'center' }}>
              {salon.partner.site && <a href={salon.partner.site} target="_blank" rel="noreferrer" className="btn btn-gold">Visitar o site <ArrowUpRight size={15} /></a>}
              <a href={`https://instagram.com/${salon.partner.instagram}`} target="_blank" rel="noreferrer" className="btn btn-ghost">@{salon.partner.instagram} <ArrowUpRight size={15} /></a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section container location">
        <div>
          <SectionTitle eyebrow="ONDE ESTAMOS" title={<>Na Luzinete Alves Aragon, <em>no coração da Hípica.</em></>} />
          <Reveal className="loc-card" delay={100}>
            <MapPin size={22} strokeWidth={1.4} />
            <div><strong>{salon.address}</strong><p>{salon.district} · {salon.city} · {salon.zip}</p></div>
          </Reveal>
          <Reveal className="loc-card" delay={160}>
            <span className="loc-hours">{salon.hours.map((h) => <span key={h.days}>{h.days} <b>{h.time}</b></span>)}</span>
          </Reveal>
          <Reveal delay={220} className="loc-actions">
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn btn-ghost"><Navigation size={16} /> Como chegar</a>
            <Link to="/agendar" className="btn btn-gold">Agendar <ArrowRight size={16} /></Link>
          </Reveal>
        </div>
        <Reveal className="map-frame" delay={120}>
          <iframe title="Mapa da Estética WA" src={`https://maps.google.com/maps?q=${encodeURIComponent(salon.mapsQuery)}&z=16&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </Reveal>
      </section>
    </main>
  );
}
