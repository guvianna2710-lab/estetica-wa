import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { DayPicker } from 'react-day-picker';
import { ptBR } from 'react-day-picker/locale';
import 'react-day-picker/style.css';
import { ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, Clock, MessageCircle, Sparkles, UserRound } from 'lucide-react';
import { salon, pageHead, priceLabel, whatsappUrl } from '@/config/salon';
import { catalogQuery, fetchSlots, book, type Slot } from '@/lib/api';
import { compatibleProfessionals, selectionTotals, formatDate, formatTime, ymd, durationLabel, phoneMask } from '@/lib/booking';

export const Route = createFileRoute('/agendar')({
  validateSearch: z.object({ servico: z.string().optional(), profissional: z.string().optional() }),
  head: () => pageHead('Agendar horário'),
  component: Schedule,
});

const steps = ['Serviços', 'Profissional', 'Data e hora', 'Seus dados'];

function Schedule() {
  const initial = Route.useSearch();
  const qc = useQueryClient();
  const { data: catalog, isLoading, error } = useQuery(catalogQuery);
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [cat, setCat] = useState(salon.categories[0]!.name);
  const [professional, setProfessional] = useState(initial.profissional ?? '');
  const [date, setDate] = useState<Date>();
  const [slot, setSlot] = useState<Slot>();
  const [form, setForm] = useState({ name: '', whatsapp: '', email: '', notes: '' });
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!catalog || !initial.servico) return;
    const s = catalog.services.find((x) => x.id === initial.servico);
    if (s) { setSelected([s.id]); setCat(s.category); }
  }, [catalog, initial.servico]);
  useEffect(() => { topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [step]);

  const services = catalog?.services ?? [];
  const pros = catalog?.professionals ?? [];
  const compatible = compatibleProfessionals(pros, selected);
  const totals = selectionTotals(services, selected);
  const dateStr = date ? ymd(date) : '';

  const slots = useQuery({
    queryKey: ['slots', dateStr, selected, professional],
    queryFn: () => fetchSlots(dateStr, selected, professional || undefined),
    enabled: step === 3 && !!dateStr,
    staleTime: 0,
  });
  const mutation = useMutation({
    mutationFn: book,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['slots'] }); setStep(5); },
    onError: () => qc.invalidateQueries({ queryKey: ['slots'] }),
  });

  const toggle = (id: string) => { setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]); setSlot(undefined); setDate(undefined); };
  const next = () => {
    if (step === 1 && professional && !compatible.some((p) => p.id === professional)) setProfessional('');
    setStep(step + 1);
  };
  const closedDays = (catalog?.hours ?? []).filter((h) => h.closed).map((h) => h.weekday);
  const dayDisabled = (d: Date) => closedDays.includes(d.getDay()) || !compatible.some((p) => (!professional || p.id === professional) && p.work_days.includes(d.getDay()));
  const canNext = step === 1 ? selected.length > 0 && compatible.length > 0 : step === 2 ? true : step === 3 ? !!slot : form.name.trim().length >= 2 && form.whatsapp.replace(/\D/g, '').length >= 10;
  const uniqueSlots = Array.from(new Map((slots.data ?? []).map((s) => [s.starts_at, s])).values());
  const periods = [
    { name: 'Manhã', list: uniqueSlots.filter((s) => +formatTime(s.starts_at).slice(0, 2) < 12) },
    { name: 'Tarde', list: uniqueSlots.filter((s) => { const h = +formatTime(s.starts_at).slice(0, 2); return h >= 12 && h < 18; }) },
    { name: 'Noite', list: uniqueSlots.filter((s) => +formatTime(s.starts_at).slice(0, 2) >= 18) },
  ];
  const submit = () => slot && mutation.mutate({ services: selected, professional: slot.professional_id, start: slot.starts_at, name: form.name, whatsapp: form.whatsapp, email: form.email, notes: form.notes });

  if (mutation.data && step === 5) {
    const b = mutation.data;
    const msg = `Olá! Acabei de agendar pelo site do ${salon.name}:\n${b.services}\nCom: ${b.professional}\n${formatDate(b.starts_at)} às ${formatTime(b.starts_at)}\nNome: ${b.name}\nCódigo: ${b.code}`;
    return (
      <main className="booking-page">
        <section className="container confirm">
          <div className="confirm-burst" aria-hidden>{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ['--a' as string]: `${i * 25.7}deg` }} />)}</div>
          <CheckCircle2 size={56} strokeWidth={1.3} className="confirm-icon" />
          <span className="eyebrow">HORÁRIO RESERVADO</span>
          <h1>Te esperamos, <em>{b.name.split(' ')[0]}!</em></h1>
          <div className="ticket">
            <div><small>Serviços</small><b>{b.services}</b></div>
            <div><small>Profissional</small><b>{b.professional}</b></div>
            <div><small>Quando</small><b>{formatDate(b.starts_at)} · {formatTime(b.starts_at)}</b></div>
            <div className="ticket-code"><small>Seu código</small><strong>{b.code}</strong></div>
          </div>
          <p className="muted">Guarde o código: com ele e o seu WhatsApp você consulta ou cancela o horário.</p>
          <div className="confirm-actions">
            <a className="btn btn-gold btn-lg" href={whatsappUrl(msg)} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Enviar comprovante no WhatsApp</a>
            <Link to="/consultar" className="btn btn-ghost">Meu agendamento</Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="booking-page">
      <section className="booking-head container" ref={topRef}>
        <span className="eyebrow"><Sparkles size={14} /> AGENDAMENTO ONLINE</span>
        <h1>Seu horário, <em>em poucos toques.</em></h1>
        <ol className="stepper" style={{ ['--p' as string]: String((step - 1) / 3) }}>
          {steps.map((s, i) => (
            <li key={s} className={step === i + 1 ? 'current' : step > i + 1 ? 'done' : ''}>
              <button type="button" disabled={step <= i + 1} onClick={() => setStep(i + 1)}><span>{step > i + 1 ? <Check size={14} /> : i + 1}</span><small>{s}</small></button>
            </li>
          ))}
        </ol>
      </section>

      <section className="container booking-grid">
        <div className="panel step-panel" key={step}>
          {isLoading && <p className="muted">Carregando serviços…</p>}
          {error && <p className="alert">Não foi possível carregar a agenda. Atualize a página.</p>}

          {step === 1 && catalog && (
            <>
              <h2>O que vamos fazer?</h2>
              <p className="muted">Escolha um ou mais serviços para o mesmo atendimento.</p>
              <div className="tabs tabs-sm">
                {salon.categories.map((c) => {
                  const n = services.filter((s) => s.category === c.name && selected.includes(s.id)).length;
                  return <button key={c.name} type="button" className={cat === c.name ? 'active' : ''} onClick={() => setCat(c.name)}>{c.name}{n > 0 && <i className="dot">{n}</i>}</button>;
                })}
              </div>
              <div className="choice-list">
                {services.filter((s) => s.category === cat).map((s) => (
                  <label key={s.id} className={`choice ${selected.includes(s.id) ? 'on' : ''}`}>
                    <input type="checkbox" checked={selected.includes(s.id)} onChange={() => toggle(s.id)} />
                    <span className="tick"><Check size={14} /></span>
                    <span className="choice-body"><strong>{s.name}</strong><small>{s.description}</small></span>
                    <span className="choice-meta"><Clock size={12} />{durationLabel(s.duration)}</span>
                  </label>
                ))}
              </div>
              {selected.length > 0 && compatible.length === 0 && <p className="alert">Esses serviços são feitos por profissionais diferentes. Faça um agendamento para cada um.</p>}
            </>
          )}

          {step === 2 && (
            <>
              <h2>Com quem?</h2>
              <p className="muted">Mostramos só quem faz todos os serviços escolhidos.</p>
              <div className="choice-list">
                <label className={`choice pro ${!professional ? 'on' : ''}`}>
                  <input type="radio" name="pro" checked={!professional} onChange={() => { setProfessional(''); setSlot(undefined); }} />
                  <span className="avatar"><UserRound size={20} /></span>
                  <span className="choice-body"><strong>Sem preferência</strong><small>Mostra o primeiro horário livre</small></span>
                </label>
                {compatible.map((p) => (
                  <label key={p.id} className={`choice pro ${professional === p.id ? 'on' : ''}`}>
                    <input type="radio" name="pro" checked={professional === p.id} onChange={() => { setProfessional(p.id); setSlot(undefined); }} />
                    <span className="avatar">{p.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span>
                    <span className="choice-body"><strong>{p.name}</strong><small>{p.specialty}</small></span>
                  </label>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2>Quando?</h2>
              <p className="muted">Horários de Brasília. Terça a sábado, das 9h às 20h.</p>
              <div className="date-time">
                <DayPicker mode="single" locale={ptBR} selected={date} onSelect={(d) => { setDate(d); setSlot(undefined); }}
                  disabled={[{ before: new Date() }, dayDisabled]} startMonth={new Date()} endMonth={new Date(Date.now() + 90 * 86400000)} showOutsideDays={false} />
                <div className="times">
                  <h3>{date ? date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Escolha um dia no calendário'}</h3>
                  {slots.isFetching && <div className="slots">{Array.from({ length: 8 }, (_, i) => <span key={i} className="slot skeleton" />)}</div>}
                  {slots.error && <p className="alert">{slots.error.message} <button className="text-link" onClick={() => slots.refetch()}>Tentar de novo</button></p>}
                  {!slots.isFetching && date && slots.data && uniqueSlots.length === 0 && <p className="muted">Sem horários livres neste dia. Tente outra data.</p>}
                  {!slots.isFetching && periods.filter((p) => p.list.length).map((p) => (
                    <div key={p.name} className="period">
                      <small>{p.name}</small>
                      <div className="slots">
                        {p.list.map((s) => <button type="button" key={s.starts_at} className={`slot ${slot?.starts_at === s.starts_at ? 'on' : ''}`} onClick={() => setSlot(s)}>{formatTime(s.starts_at)}</button>)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <form id="booking-form" onSubmit={(e) => { e.preventDefault(); submit(); }}>
              <h2>Quase lá!</h2>
              <p className="muted">Só precisamos saber quem é você.</p>
              <div className="fields">
                <label>Nome completo<input required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Como podemos te chamar?" /></label>
                <label>WhatsApp<input required type="tel" autoComplete="tel" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: phoneMask(e.target.value) })} placeholder="(51) 99999-9999" /></label>
                <label>E-mail <small>(opcional)</small><input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
                <label className="full">Observações <small>(opcional)</small><textarea maxLength={2000} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Ex.: quero levar uma foto de referência" /></label>
              </div>
              {mutation.error && <p className="alert">{mutation.error.message} <button type="button" className="text-link" onClick={() => { mutation.reset(); setSlot(undefined); setStep(3); }}>Escolher outro horário</button></p>}
            </form>
          )}

          <div className="step-actions">
            {step > 1 ? <button type="button" className="btn btn-ghost" onClick={() => { mutation.reset(); setStep(step - 1); }} disabled={mutation.isPending}><ArrowLeft size={16} /> Voltar</button>
              : <Link to="/consultar" className="text-link">Já tenho um agendamento</Link>}
            {step < 4
              ? <button type="button" className="btn btn-gold" disabled={!canNext} onClick={next}>Continuar <ArrowRight size={16} /></button>
              : <button type="submit" form="booking-form" className="btn btn-gold" disabled={!canNext || mutation.isPending}>{mutation.isPending ? 'Confirmando…' : 'Confirmar'} <Check size={16} /></button>}
          </div>
        </div>

        <aside className={`panel summary ${selected.length ? 'has' : ''}`}>
          <span className="eyebrow">RESUMO</span>
          {selected.length ? services.filter((s) => selected.includes(s.id)).map((s) => <div className="sum-line" key={s.id}><span>{s.name}</span><b>{priceLabel(Number(s.price))}</b></div>)
            : <p className="muted">Os serviços escolhidos aparecem aqui.</p>}
          <div className="sum-meta">
            <span><UserRound size={15} />{professional ? pros.find((p) => p.id === professional)?.name : 'Sem preferência'}</span>
            <span><Clock size={15} />{totals.duration ? durationLabel(totals.duration) : '—'}</span>
            {slot && <span><CalendarDays size={15} />{formatDate(slot.starts_at)} · {formatTime(slot.starts_at)}{!professional && ` · ${slot.professional_name}`}</span>}
          </div>
          <div className="sum-total"><span>Valor</span><strong>{totals.price > 0 ? priceLabel(totals.price) : 'Sob consulta'}</strong></div>
        </aside>
      </section>
    </main>
  );
}
