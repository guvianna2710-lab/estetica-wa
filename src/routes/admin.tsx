import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { CalendarPlus, Lock, LogOut, MessageCircle, RefreshCw } from 'lucide-react';
import { salon } from '@/config/salon';
import { Logo } from '@/components/layout';
import {
  adminAgenda, adminSetStatus, adminAddBlock, adminDeleteBlock, adminUpcomingBlocks, adminSetHours, catalogQuery,
  type AdminAppointment, type AdminBlock, type Hours,
} from '@/lib/api';
import { addDays, formatTime, spDateTime, todaySP } from '@/lib/booking';

export const Route = createFileRoute('/admin')({
  head: () => ({ meta: [{ title: `Agenda | ${salon.name}` }, { name: 'robots', content: 'noindex' }] }),
  component: Admin,
});

const KEY = `admin-${salon.id}`;
const readPwd = () => { try { return sessionStorage.getItem(KEY) ?? ''; } catch { return ''; } };
const DAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const TIMES: string[] = [];
for (let m = 6 * 60; m <= 23 * 60 + 30; m += 30) TIMES.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
const plus30 = (t: string) => { const [h, m] = t.split(':').map(Number); const x = h! * 60 + m! + 30; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
const hhmm = (t: string) => t.slice(0, 5);
const dayKey = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
const weekday = (d: string) => new Date(`${d}T12:00:00`).getDay();
const ddmm = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
const dayName = (d: string) => `${DAYS[weekday(d)]!.toLowerCase()} ${ddmm(d)}`;
const phoneFmt = (p: string) => {
  const x = p.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  return x.length === 11 ? `(${x.slice(0, 2)}) ${x.slice(2, 7)}-${x.slice(7)}` : x.length === 10 ? `(${x.slice(0, 2)}) ${x.slice(2, 6)}-${x.slice(6)}` : p;
};
const waLink = (p: string, text?: string) => `https://wa.me/55${p.replace(/\D/g, '').replace(/^55/, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

function useFlash() {
  const [msg, setMsg] = useState('');
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 2800); return () => clearTimeout(t); }, [msg]);
  return [msg, setMsg] as const;
}

/** Botão que pede um segundo toque para confirmar. */
function ConfirmButton({ label, confirm = 'Confirmar?', onConfirm, className = 'btn btn-outline btn-xs danger' }: { label: ReactNode; confirm?: ReactNode; onConfirm: () => void; className?: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t); }, [armed]);
  return <button type="button" className={className} onClick={() => (armed ? (setArmed(false), onConfirm()) : setArmed(true))}>{armed ? confirm : label}</button>;
}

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
        <h1><Lock size={18} /> Agenda</h1>
        <p className="muted">Digite a senha para ver os agendamentos.</p>
        <label>Senha<input type="password" autoFocus required value={value} onChange={(e) => { setValue(e.target.value); m.reset(); }} autoComplete="current-password" /></label>
        {m.error && <p className="alert">{m.error.message}</p>}
        <button className="btn btn-gold" disabled={m.isPending}>{m.isPending ? 'Entrando…' : 'Entrar'}</button>
        <Link to="/" className="text-link">Voltar ao site</Link>
      </form>
    </main>
  );
}

function Dashboard({ pwd, logout }: { pwd: string; logout: () => void }) {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'agenda' | 'horarios' | 'pedidos'>('agenda');
  const today = todaySP();
  const agenda = useQuery({ queryKey: ['admin', 'list', today], queryFn: () => adminAgenda(pwd, today, addDays(today, 30)), refetchInterval: 30_000 });
  const refresh = () => qc.invalidateQueries({ queryKey: ['admin'] });
  useEffect(() => { if (agenda.error?.message === 'Senha incorreta.') logout(); }, [agenda.error]);
  const requests = agenda.data?.bridal.length ?? 0;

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

      <nav className="admin-switch">
        <button className={tab === 'agenda' ? 'on' : ''} onClick={() => setTab('agenda')}>Agendamentos</button>
        <button className={tab === 'horarios' ? 'on' : ''} onClick={() => setTab('horarios')}>Horários e bloqueios</button>
        <button className={tab === 'pedidos' ? 'on' : ''} onClick={() => setTab('pedidos')}>{salon.requestsTab}{requests ? <i className="dot">{requests}</i> : null}</button>
      </nav>

      {tab === 'agenda' && <Appointments pwd={pwd} list={agenda.data?.appointments ?? []} loading={agenda.isLoading} updatedAt={agenda.dataUpdatedAt} onChange={refresh} />}
      {tab === 'horarios' && <Schedule pwd={pwd} />}
      {tab === 'pedidos' && (
        <section className="admin-day">
          {!requests && <div className="empty">Nenhum pedido ainda.</div>}
          {agenda.data?.bridal.map((r) => (
            <article key={r.id} className="ag-card">
              <div className="ag-time">{ddmm(r.event_date)}</div>
              <div>
                <strong>{r.name}</strong>
                <p className="muted">{r.package} · {phoneFmt(r.whatsapp)}</p>
                {r.message && <p className="appt-notes">“{r.message}”</p>}
                <div className="appt-actions"><a className="btn btn-outline btn-xs" href={waLink(r.whatsapp)} target="_blank" rel="noreferrer"><MessageCircle size={13} /> WhatsApp</a></div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

/* ================= Agendamentos: lista por dia, estilo Rafa ================= */
function Appointments({ pwd, list, loading, updatedAt, onChange }: { pwd: string; list: AdminAppointment[]; loading: boolean; updatedAt: number; onChange: () => void }) {
  const { data: catalog } = useQuery(catalogQuery);
  const [pro, setPro] = useState('');
  const setStatus = useMutation({ mutationFn: ({ id, status }: { id: string; status: string }) => adminSetStatus(pwd, id, status), onSuccess: onChange });
  const today = todaySP(), tomorrow = addDays(today, 1);
  const now = Date.now();
  const visible = list.filter((a) => a.status !== 'cancelado' && (!pro || a.professional_id === pro) && new Date(a.ends_at).getTime() > now - 3 * 3600_000);
  const byDay = visible.reduce<Record<string, AdminAppointment[]>>((acc, a) => { (acc[dayKey(a.starts_at)] ??= []).push(a); return acc; }, {});
  const title = (d: string) => `${d === today ? 'Hoje' : d === tomorrow ? 'Amanhã' : DAYS[weekday(d)]} · ${ddmm(d)}`;
  const pros = catalog?.professionals ?? [];

  return (
    <>
      <p className="muted ag-upd">{updatedAt ? `Atualizado às ${new Date(updatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} · próximos 30 dias` : ''}</p>
      {pros.length > 1 && (
        <div className="row wrap admin-filters">
          <button className={`chip ${!pro ? 'active' : ''}`} onClick={() => setPro('')}>Todos</button>
          {pros.map((p) => <button key={p.id} className={`chip ${pro === p.id ? 'active' : ''}`} onClick={() => setPro(p.id)}>{p.name}</button>)}
        </div>
      )}
      {loading && <p className="muted center">Carregando…</p>}
      {!loading && visible.length === 0 && <div className="empty">Nenhum agendamento por enquanto.</div>}
      {Object.entries(byDay).map(([d, items]) => (
        <section key={d}>
          <h2 className="ag-day">{title(d)} <small>{items.length} {items.length === 1 ? 'horário' : 'horários'}</small></h2>
          {items.map((a) => {
            const done = a.status !== 'confirmado';
            return (
              <article key={a.id} className={`ag-card ${done ? 'done' : ''}`}>
                <div className="ag-time">{formatTime(a.starts_at)}<small>até {formatTime(a.ends_at)}</small></div>
                <div>
                  <strong>{a.name}</strong>
                  <p className="muted">{a.services}</p>
                  <p className="muted">{a.professional} · {phoneFmt(a.whatsapp)}{done && <> · <em>{a.status === 'concluído' ? 'Concluído' : 'Não veio'}</em></>}</p>
                  {a.notes && <p className="appt-notes">“{a.notes}”</p>}
                  <div className="appt-actions">
                    <a className="btn btn-outline btn-xs wa" href={waLink(a.whatsapp, `Olá, ${a.name.split(' ')[0]}! Aqui é do ${salon.name}. Confirmando seu horário de ${formatTime(a.starts_at)}.`)} target="_blank" rel="noreferrer"><MessageCircle size={13} /> WhatsApp</a>
                    {done ? (
                      <button className="btn btn-outline btn-xs" onClick={() => setStatus.mutate({ id: a.id, status: 'confirmado' })}>Reabrir</button>
                    ) : (
                      <>
                        <button className="btn btn-outline btn-xs" onClick={() => setStatus.mutate({ id: a.id, status: 'concluído' })}>Concluído</button>
                        <button className="btn btn-outline btn-xs" onClick={() => setStatus.mutate({ id: a.id, status: 'não compareceu' })}>Não veio</button>
                        <ConfirmButton label="Cancelar" onConfirm={() => setStatus.mutate({ id: a.id, status: 'cancelado' })} />
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ))}
    </>
  );
}

/* ================= Horários e bloqueios ================= */
function Schedule({ pwd }: { pwd: string }) {
  const qc = useQueryClient();
  const { data: catalog } = useQuery(catalogQuery);
  const pros = catalog?.professionals ?? [];
  const hours = catalog?.hours ?? [];
  const [date, setDate] = useState(todaySP());
  const [pro, setPro] = useState('');
  const [msg, flash] = useFlash();
  const day = useQuery({ queryKey: ['admin', 'day', date], queryFn: () => adminAgenda(pwd, date, date) });
  const upcoming = useQuery({ queryKey: ['admin', 'blocks'], queryFn: () => adminUpcomingBlocks(pwd) });
  const refresh = () => qc.invalidateQueries({ queryKey: ['admin'] });
  const run = useMutation({ mutationFn: (fn: () => Promise<void>) => fn(), onSuccess: refresh, onError: () => flash('Não salvou. Tente de novo.') });

  const h = hours.find((x) => x.weekday === weekday(date));
  const open = h && !h.closed;
  const opens = h ? hhmm(h.opens) : '09:00', closes = h ? hhmm(h.closes) : '19:00';
  const slots: string[] = [];
  if (open) for (let t = opens; t < closes; t = plus30(t)) slots.push(t);

  const t0 = (t: string) => new Date(spDateTime(date, t)).getTime();
  const inScope = (b: AdminBlock) => !b.professional_id || !pro || b.professional_id === pro;
  const blocks = (day.data?.blocks ?? []).filter(inScope);
  const appts = (day.data?.appointments ?? []).filter((a) => a.status !== 'cancelado' && (!pro || a.professional_id === pro));
  const overlaps = (s: string, e: string, t: string) => new Date(s).getTime() < t0(t) + 30 * 60_000 && new Date(e).getTime() > t0(t);
  const wholeDay = open ? blocks.filter((b) => new Date(b.starts_at).getTime() <= t0(opens) && new Date(b.ends_at).getTime() >= t0(closes)) : [];
  const proName = (id: string | null) => (id ? pros.find((p) => p.id === id)?.name ?? 'Profissional' : 'Salão inteiro');
  const scopeName = pro ? proName(pro) : 'o salão inteiro';

  const toggle = (t: string) => {
    const b = blocks.find((x) => overlaps(x.starts_at, x.ends_at, t));
    if (!b) return run.mutate(async () => { await adminAddBlock(pwd, pro, spDateTime(date, t), spDateTime(date, plus30(t)), 'Bloqueado'); flash(`${t} bloqueado.`); });
    return run.mutate(async () => { await adminDeleteBlock(pwd, b.id); flash(`${formatTime(b.starts_at)}–${formatTime(b.ends_at)} liberado.`); });
  };

  return (
    <section className="sched">
      <h2 className="ag-day">Bloquear ou liberar um dia</h2>
      <p className="muted">Escolha o dia. Toque num horário livre para bloquear, toque de novo para liberar.</p>
      <div className="sched-pick">
        <input type="date" value={date} min={todaySP()} onChange={(e) => e.target.value && setDate(e.target.value)} />
        <select value={pro} onChange={(e) => setPro(e.target.value)}>
          <option value="">Salão inteiro</option>
          {pros.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <p className="muted sched-info">{DAYS[weekday(date)]} {ddmm(date)}: {open ? `aberto das ${opens} às ${closes}` : 'fechado (horário da semana)'}{wholeDay.length > 0 && ' · dia bloqueado'}</p>
      {open && (
        <div className="slot-grid">
          {slots.map((t) => {
            const a = appts.find((x) => overlaps(x.starts_at, x.ends_at, t));
            const b = blocks.find((x) => overlaps(x.starts_at, x.ends_at, t));
            if (a) return <button key={t} type="button" className="slot bk" disabled>{t}<small>{a.name.split(' ')[0]}</small></button>;
            const long = b && new Date(b.ends_at).getTime() - new Date(b.starts_at).getTime() > 30 * 60_000;
            if (b && long) return <ConfirmButton key={t} className="slot bl" label={<>{t}<small>{pro && !b.professional_id ? 'Salão todo' : b.reason}</small></>} confirm={<>{formatTime(b.starts_at)}–{formatTime(b.ends_at)}<small>Toque p/ liberar</small></>} onConfirm={() => toggle(t)} />;
            return <button key={t} type="button" className={`slot ${b ? 'bl' : ''}`} disabled={run.isPending} onClick={() => toggle(t)}>{t}<small>{b ? (pro && !b.professional_id ? 'Salão todo' : 'Bloqueado') : 'Livre'}</small></button>;
          })}
        </div>
      )}
      <div className="sched-actions">
        {open && (wholeDay.length > 0 ? (
          <button className="btn btn-gold btn-sm" disabled={run.isPending} onClick={() => run.mutate(async () => { for (const b of wholeDay) await adminDeleteBlock(pwd, b.id); flash('Dia liberado.'); })}>Reabrir o dia</button>
        ) : appts.length > 0 ? (
          <ConfirmButton className="btn btn-outline btn-sm danger" label={`Fechar o dia todo (${scopeName})`} confirm={`Tem ${appts.length} agendado(s). Fechar mesmo?`} onConfirm={() => run.mutate(async () => { await adminAddBlock(pwd, pro, spDateTime(date, opens), spDateTime(date, closes), 'Dia fechado'); flash('Dia fechado. Quem já marcou continua na lista: avise pelo WhatsApp.'); })} />
        ) : (
          <button className="btn btn-outline btn-sm danger" disabled={run.isPending} onClick={() => run.mutate(async () => { await adminAddBlock(pwd, pro, spDateTime(date, opens), spDateTime(date, closes), 'Dia fechado'); flash('Dia fechado.'); })}>Fechar o dia todo ({scopeName})</button>
        ))}
      </div>
      <p className="ok-msg">{msg}</p>

      <h2 className="ag-day">Horário de cada dia da semana</h2>
      <p className="muted">Primeiro e último horário de atendimento. Salva sozinho.</p>
      <WeekHours pwd={pwd} hours={hours} onSaved={(d) => { qc.invalidateQueries({ queryKey: catalogQuery.queryKey }); flash(`Salvo: ${d}.`); }} onError={() => flash('Não salvou. Tente de novo.')} />

      <h2 className="ag-day">Próximos bloqueios</h2>
      {upcoming.isLoading && <p className="muted">Carregando…</p>}
      {upcoming.data && upcoming.data.length === 0 && <p className="muted">Nenhum por enquanto.</p>}
      {upcoming.data?.map((b) => (
        <div key={b.id} className="blk-item">
          <span><b>{dayName(dayKey(b.starts_at))}</b> · {formatTime(b.starts_at)}–{formatTime(b.ends_at)} · {proName(b.professional_id)}{b.reason && b.reason !== 'Bloqueado' ? ` · ${b.reason}` : ''}</span>
          <button className="btn btn-outline btn-xs" disabled={run.isPending} onClick={() => run.mutate(async () => { await adminDeleteBlock(pwd, b.id); flash('Liberado.'); })}>Liberar</button>
        </div>
      ))}
    </section>
  );
}

function WeekHours({ pwd, hours, onSaved, onError }: { pwd: string; hours: Hours[]; onSaved: (day: string) => void; onError: () => void }) {
  const save = useMutation({
    mutationFn: (v: { w: number; closed: boolean; opens: string; closes: string }) => adminSetHours(pwd, v.w, v.closed, v.opens, v.closes),
    onSuccess: (_d, v) => onSaved(DAYS[v.w]!),
    onError,
  });
  return (
    <div className="wk-list">
      <div className="wk head"><span /><span /><small>Abre</small><small>Fecha</small></div>
      {ORDER.map((w) => {
        const h = hours.find((x) => x.weekday === w) ?? { weekday: w, opens: '09:00', closes: '19:00', closed: true };
        const o = hhmm(h.opens), c = hhmm(h.closes);
        const set = (p: Partial<{ closed: boolean; opens: string; closes: string }>) => {
          const v = { w, closed: h.closed, opens: o, closes: c, ...p };
          if (v.closes <= v.opens) return onError();
          save.mutate(v);
        };
        return (
          <div key={w} className={`wk ${h.closed ? 'off' : ''}`}>
            <b>{window.innerWidth < 520 ? DAYS[w]!.slice(0, 3) : DAYS[w]}</b>
            <label className="ck"><input type="checkbox" checked={!h.closed} onChange={(e) => set({ closed: !e.target.checked })} /> Aberto</label>
            <select value={o} disabled={h.closed} onChange={(e) => set({ opens: e.target.value })}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select>
            <select value={c} disabled={h.closed} onChange={(e) => set({ closes: e.target.value })}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select>
          </div>
        );
      })}
    </div>
  );
}
