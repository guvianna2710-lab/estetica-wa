import { Link, useRouterState } from '@tanstack/react-router';
import { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, CalendarDays, Clock, Instagram, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { salon, whatsappUrl, mapsUrl } from '@/config/salon';
import { Reveal, GoldDust } from './fx';

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`logo logo-${size}`} aria-label={salon.fullName}>
      <span className="logo-mark logo-wa">WA</span>
      <span className="logo-top">ESTÉTICA AVANÇADA</span>
    </span>
  );
}

const links = [
  { to: '/' as const, name: 'Início' },
  { to: '/servicos' as const, name: 'Serviços' },
  { to: '/galeria' as const, name: 'Galeria' },
  { to: '/equipe' as const, name: 'Equipe' },
  { to: '/eventos' as const, name: 'Pacotes' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);
  if (path.startsWith('/admin')) return null;
  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''} ${open ? 'open' : ''}`}>
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label={`${salon.fullName} — início`}><Logo size="sm" /></Link>
        <nav className="desktop-nav" aria-label="Navegação principal">
          {links.map((l) => <Link key={l.to} to={l.to} activeProps={{ className: 'active' }} activeOptions={{ exact: l.to === '/' }}>{l.name}</Link>)}
        </nav>
        <Link className="btn btn-gold header-book" to="/agendar"><CalendarDays size={16} /> Agendar</Link>
        <button className="menu-toggle" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      <nav className="mobile-nav" aria-label="Menu" aria-hidden={!open}>
        {links.map((l, i) => <Link key={l.to} to={l.to} style={{ transitionDelay: `${80 + i * 50}ms` }}>{l.name}<ArrowRight size={18} /></Link>)}
        <Link to="/consultar" style={{ transitionDelay: '360ms' }}>Meu agendamento<ArrowRight size={18} /></Link>
        <Link to="/agendar" className="btn btn-gold" style={{ transitionDelay: '420ms' }}><CalendarDays size={17} /> Agendar horário</Link>
      </nav>
    </header>
  );
}

export function Footer() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (path.startsWith('/admin')) return null;
  const isBooking = path.startsWith('/agendar');
  return (
    <>
      {!isBooking && (
        <section className="closing-cta">
          <GoldDust density={40} />
          <Reveal className="closing-inner">
            <span className="eyebrow">SUA PELE AGRADECE</span>
            <h2>Marque agora. <em>Em menos de um minuto.</em></h2>
            <p>Escolha o tratamento e o horário. Sem esperar resposta no WhatsApp, a qualquer hora do dia.</p>
            <Link to="/agendar" className="btn btn-gold btn-lg">Agendar meu horário <ArrowRight size={18} /></Link>
          </Reveal>
        </section>
      )}
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo size="md" />
            <p>Estética avançada na Hípica.<br />Mais de 20 anos cuidando de você.</p>
            <a className="icon-btn" href={`https://instagram.com/${salon.instagram}`} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={18} /></a>
          </div>
          <div>
            <h3>Navegue</h3>
            <Link to="/servicos">Serviços</Link>
            <Link to="/galeria">Galeria</Link>
            <Link to="/equipe">Equipe</Link>
            <Link to="/eventos">Pacotes</Link>
            <Link to="/consultar">Meu agendamento</Link>
          </div>
          <div>
            <h3>Visite</h3>
            <a href={mapsUrl} target="_blank" rel="noreferrer"><MapPin size={15} />{salon.address} · {salon.district}<br />{salon.city}</a>
            <a href={`tel:+55${salon.phone}`}><Phone size={15} />{salon.phoneDisplay}</a>
            <a href={`https://instagram.com/${salon.instagram}`} target="_blank" rel="noreferrer"><Instagram size={15} />@{salon.instagram}</a>
          </div>
          <div>
            <h3>Horários</h3>
            {salon.hours.map((h) => <p key={h.days}><Clock size={15} /><span>{h.days}<br /><strong>{h.time}</strong></span></p>)}
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} {salon.fullName}</span>
          <Link to="/admin" className="admin-link">Área do salão</Link>
        </div>
      </footer>
      {!isBooking && (
        <a className="whatsapp-float" href={whatsappUrl()} target="_blank" rel="noreferrer" aria-label="Conversar pelo WhatsApp"><MessageCircle size={24} /></a>
      )}
    </>
  );
}

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="page-intro">
      <GoldDust density={30} />
      <div className="container">
        <Reveal><span className="eyebrow">{eyebrow}</span></Reveal>
        <Reveal delay={80}><h1>{title}</h1></Reveal>
        {children && <Reveal delay={160}><p>{children}</p></Reveal>}
      </div>
    </section>
  );
}

export function SectionTitle({ eyebrow, title, children, center = false }: { eyebrow: string; title: ReactNode; children?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={`section-title ${center ? 'center' : ''}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </Reveal>
  );
}
