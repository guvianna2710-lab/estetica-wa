import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowUpRight, Instagram } from 'lucide-react';
import { salon, pageHead } from '@/config/salon';
import { PageIntro } from '@/components/layout';
import { Reveal, Tilt } from '@/components/fx';

export const Route = createFileRoute('/equipe')({ head: () => pageHead('Equipe'), component: Team });

const initials = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');

function Team() {
  return (
    <main>
      <PageIntro eyebrow="EQUIPE" title={<>Quem cuida <em>de você.</em></>}>
        Profissionais especialistas, com protocolos pensados para cada pessoa.
      </PageIntro>
      <section className="container page-pad team-grid">
        {salon.team.map((p, i) => (
          <Reveal key={p.id} delay={i * 80}>
            <Tilt className="team-card">
              <span className="team-mono">{initials(p.name)}</span>
              <h3>{p.name}</h3>
              <p>{p.role}</p>
              <div className="team-actions">
                <Link to="/agendar" search={{ profissional: p.id }} className="btn btn-gold btn-sm">Agendar <ArrowUpRight size={14} /></Link>
                <a href={`https://instagram.com/${p.instagram}`} target="_blank" rel="noreferrer" className="icon-btn" aria-label={`Instagram de ${p.name}`}><Instagram size={16} /></a>
              </div>
            </Tilt>
          </Reveal>
        ))}
      </section>
    </main>
  );
}
