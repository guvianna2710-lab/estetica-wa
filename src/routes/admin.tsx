import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Ban, CalendarPlus, Check, ChevronLeft, ChevronRight, Lock, LogOut, MessageCircle, RefreshCw, Trash2, UserX, X } from 'lucide-react';
import { salon } from '@/config/salon';
import { Logo } from '@/components/layout';
import { adminAgenda, adminSetStatus, adminAddBlock, adminDeleteBlock, catalogQuery, type AdminAppointment } from '@/lib/api';
import { addDays, formatTime, formatShortDate, spDateTime, todaySP } from '@/lib/booking';

export const Route = createFileRoute('/admin')({
  head: () => ({ meta: [{ title: `Área do salão | ${salon.name}` }, { name: 'robots', content: 'noindex' }] }),
  component: Admin,
});

const KEY = `admin-${salon.id}`;
const readPwd = () => { try { return sessionStorage.getItem(KEY) ?? ''; } catch { return ''; } };

function Admin() {
  const [pwd, setPwd] = useState(readPwd);
  return pwd ? <Dashboard pwd={pwd} logout={() => { try { sessionStorage.removeItem(KEY); } catch { /* */ } setPwd(''); }} /> : <Login onOk={setPwd} />;
}

function Login({ onOk }: { onOk: (p: string) => void }) {
  const [value, setValue] = useState('');
  const m = useMutation({
    mutationFn: async () => { const t = todaySP(); await adminAgenda(value, t, t); },
    onSuccess: () => { try { sessionStorage.setItem(KEY, value); } catch { /* */ } onOk(value); },
  });
  return (
    <main className="admin-login">
      <form className="panel" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
        <Logo size="md" />
        <h1><Lock size={18} /> Área do salão</h1>
        <label>Senha<input type="password" autoFocus required value={value} onChange={(e) => { setValue(e.target.value); m.reset(); }} autoComplete="current-password" /></label>
        {m.error && <p className="alert">{m.error.message}</p>}
        <button className="btn btn-gold" disabled={m.isPending}>{m.isPending ? 'Entrando…' : 'Entrar'}</button>
        <Link to="/" className="text-link">Voltar ao site</Link>
      </form>
    </main>
  );
}

const statusLabel: Record<string, string> = { confirmado: 'Confirmado', 'concluído': 'Concluído', cancelado: 'Cancelado', 'não compareceu': 'Não veio' };

function Dashboard({ pwd, logout }: { pwd: string; logout: () => void }) {
  const qc = useQueryClient();
  const [day, setDay] = useState(todaySP());
  const [range, setRange] = useState<'dia' | 'semana'>('dia');
  const [tab, setTab] = useState<'agenda' | 'bloqueios' | 'eventos'>('agenda');
  const [pro, setPro] = useState('');
  const to = range === 'dia' ? day : addDays(day, 6);
  const { data: catalog } = useQuery(catalogQuery);
  const agenda = useQuery({ queryKey: ['admin', day, to], queryFn: () => adminAgenda(pwd, day, to), refetchInterval: 60_000 });
  const refresh = () => qc.invalidateQueries({ queryKey: ['admin'] });
  const setStatus = useMutation({ mutationFn: ({ id, status }: { id: string; status: string }) => adminSetStatus(pwd, id, status), onSuccess: refresh });
  useEffect(() => { if (agenda.error?.message === 'Senha incorreta.') logout(); }, [agenda.error]);

  const pros = catalog?.professionals ?? [];
  const list = (agenda.data?.appointments ?? []).filter((a) => !pro || a.professional_id === pro);
  const active = list.filter((a) => a.status !== 'cancelado');
  const byDay = list.reduce<Record<string, AdminAppointment[]>>((acc, a) => {
    const k = new Date(a.starts_at).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
    (acc[k] ??= []).push(a);
    return acc;
  }, {});
  const dayTitle = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <main className="admin">
      <header className="admin-top">
        <Logo size="sm" />
        <div className="row">
          <Link to="/agendar" target="_blank" className="btn btn-gold btn-sm"><CalendarPlus size={15} /> Novo horário</Link>
          <button className="icon-btn" onClick={refresh} aria-label="Atualizar"><RefreshCw size={16} className={agenda.isFetching ? 'spin' : ''} /></button>
          <button className="icon-btn" onClick={logout} aria-label="Sair"><LogOut size={16} /></button>
        </div>
      </header>

      <nav className="tabs admin-tabs">
        <button className={tab === 'agenda' ? 'active' : ''} onClick={() => setTab('agenda')}>Agenda</button>
        <button className={tab === 'bloqueios' ? 'active' : ''} onClick={() => setTab('bloqueios')}>Bloqueios</button>
        <button className={tab === 'eventos' ? 'active' : ''} onClick={() => setTab('eventos')}>Orçamentos{agenda.data?.bridal.length ? <i className="dot">{agenda.data.bridal.length}</i> : null}</button>
      </nav>

      {tab === 'agenda' && (
        <>
          <div className="day-nav">
            <button className="icon-btn" onClick={() => setDay(addDays(day, range === 'dia' ? -1 : -7))} aria-label="Anterior"><ChevronLeft size={18} /></button>
            <div>
              <strong>{range === 'dia' ? dayTitle(day) : `${formatShortDate(`${day}T12:00:00-03:00`)} a ${formatShortDate(`${to}T12:00:00-03:00`)}`}</strong>
              <small>{active.length} {active.length === 1 ? 'atendimento' : 'atendimentos'}</small>
            </div>
            <button className="icon-btn" onClick={() => setDay(addDays(day, range === 'dia' ? 1 : 7))} aria-label="Próximo"><ChevronRight size={18} /></button>
          </div>
          <div className="row wrap admin-filters">
            <button className={`chip ${day === todaySP() ? 'active' : ''}`} onClick={() => setDay(todaySP())}>Hoje</button>
            <button className={`chip ${range === 'dia' ? 'active' : ''}`} onClick={() => setRange('dia')}>Dia</button>
            <button className={`chip ${range === 'semana' ? 'active' : ''}`} onClick={() => setRange('semana')}>Semana</button>
            <span className="sep" />
            <button className={`chip ${!pro ? 'active' : ''}`} onClick={() => setPro('')}>Todos</button>
            {pros.map((p) => <button key={p.id} className={`chip ${pro === p.id ? 'active' : ''}`} onClick={() => setPro(p.id)}>{p.name.split(' ')[0]}</button>)}
          </div>
          {agenda.isLoading && <p className="muted center">Carregando…</p>}
          {agenda.data && list.length === 0 && <div className="empty">Nenhum agendamento {range === 'dia' ? 'neste dia' : 'nesta semana'}.</div>}
          {Object.entries(byDay).map(([d, items]) => (
            <section key={d} className="admin-day">
              {range === 'semana' && <h3>{dayTitle(d)}</h3>}
              {items.map((a) => (
                <article key={a.id} className={`appt st-${a.status.replace(/\s/g, '-')}`}>
                  <div className="appt-time"><b>{formatTime(a.starts_at)}</b><small>{formatTime(a.ends_at)}</small></div>
                  <div className="appt-body">
                    <strong>{a.name}</strong>
                    <span>{a.services}</span>
                    <small>{a.professional} · <span className="mono">{a.code}</span>{a.status !== 'confirmado' && <> · <em>{statusLabel[a.status]}</em></>}</small>
                    {a.notes && <p className="appt-notes">“{a.notes}”</p>}
                    <div className="appt-actions">
                      <a className="btn btn-outline btn-xs" href={`https://wa.me/55${a.whatsapp.replace(/^55/, '')}?text=${encodeURIComponent(`Olá, ${a.name.split(' ')[0]}! Aqui é do ${salon.name}. Confirmando seu horário de ${formatTime(a.starts_at)}.`)}`} target="_blank" rel="noreferrer"><MessageCircle size={13} /> WhatsApp</a>
                      {a.status === 'confirmado' ? <>
                        <button className="btn btn-outline btn-xs" onClick={() => setStatus.mutate({ id: a.id, status: 'concluído' })}><Check size={13} /> Concluído</button>
                        <button className="btn btn-outline btn-xs" onClick={() => setStatus.mutate({ id: a.id, status: 'não compareceu' })}><UserX size={13} /> Não veio</button>
                        <button className="btn btn-outline btn-xs danger" onClick={() => confirm(`Cancelar o horário de ${a.name}?`) && setStatus.mutate({ id: a.id, status: 'cancelado' })}><X size={13} /> Cancelar</button>
                      </> : <button className="btn btn-outline btn-xs" onClick={() => setStatus.mutate({ id: a.id, status: 'confirmado' })}>Reabrir</button>}
                    </div>
                  </div>
                </article>
              ))}
            </section>
          ))}
        </>
      )}

      {tab === 'bloqueios' && <Blocks pwd={pwd} pros={pros} blocks={agenda.data?.blocks ?? []} day={day} onChange={refresh} />}

      {tab === 'eventos' && (
        <section className="admin-day">
          {!agenda.data?.bridal.length && <div className="empty">Nenhum pedido de orçamento ainda.</div>}
          {agenda.data?.bridal.map((r) => (
            <article key={r.id} className="appt">
              <div className="appt-time"><b>{formatShortDate(`${r.event_date}T12:00:00-03:00`)}</b><small>evento</small></div>
              <div className="appt-body">
                <strong>{r.name}</strong><span>{r.package}</span>
                {r.message && <p className="appt-notes">“{r.message}”</p>}
                <div className="appt-actions"><a className="btn btn-outline btn-xs" href={`https://wa.me/55${r.whatsapp.replace(/^55/, '')}`} target="_blank" rel="noreferrer"><MessageCircle size={13} /> WhatsApp</a></div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

function Blocks({ pwd, pros, blocks, day, onChange }: { pwd: string; pros: { id: string; name: string }[]; blocks: { id: string; professional_id: string | null; starts_at: string; ends_at: string; reason: string }[]; day: string; onChange: () => void }) {
  const [f, setF] = useState({ pro: '', date: day, start: '09:00', end: '20:00', reason: '' });
  const add = useMutation({ mutationFn: () => adminAddBlock(pwd, f.pro, spDateTime(f.date, f.start), spDateTime(f.date, f.end), f.reason), onSuccess: onChange });
  const del = useMutation({ mutationFn: (id: string) => adminDeleteBlock(pwd, id), onSuccess: onChange });
  return (
    <section className="admin-day">
      <form className="panel block-form" onSubmit={(e) => { e.preventDefault(); if (f.end > f.start) add.mutate(); }}>
        <h3><Ban size={16} /> Bloquear horário</h3>
        <p className="muted">Folga, feriado ou compromisso: o site para de oferecer esses horários.</p>
        <div className="fields">
          <label>Quem<select value={f.pro} onChange={(e) => setF({ ...f, pro: e.target.value })}><option value="">Salão inteiro</option>{pros.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label>Dia<input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          <label>De<input type="time" step={1800} value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></label>
          <label>Até<input type="time" step={1800} value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} /></label>
          <label className="full">Motivo<input value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} placeholder="Ex.: folga, curso, feriado" /></label>
        </div>
        {add.error && <p className="alert">{add.error.message}</p>}
        <button className="btn btn-gold btn-sm" disabled={add.isPending}>Bloquear</button>
      </form>
      <p className="muted">Bloqueios no período exibido na agenda:</p>
      {blocks.length === 0 && <div className="empty">Nenhum bloqueio.</div>}
      {blocks.map((b) => (
        <article key={b.id} className="appt st-cancelado">
          <div className="appt-time"><b>{formatShortDate(b.starts_at)}</b><small>{formatTime(b.starts_at)}–{formatTime(b.ends_at)}</small></div>
          <div className="appt-body">
            <strong>{b.reason}</strong><span>{b.professional_id ? pros.find((p) => p.id === b.professional_id)?.name : 'Salão inteiro'}</span>
            <div className="appt-actions"><button className="btn btn-outline btn-xs danger" onClick={() => del.mutate(b.id)}><Trash2 size={13} /> Remover</button></div>
          </div>
        </article>
      ))}
    </section>
  );
}
