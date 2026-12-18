import { createFileRoute } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { pageHead } from '@/config/salon';
import { PageIntro } from '@/components/layout';
import { manage } from '@/lib/api';
import { formatDate, formatTime, phoneMask } from '@/lib/booking';

export const Route = createFileRoute('/consultar')({
  head: () => ({ meta: [...pageHead('Meu agendamento').meta, { name: 'robots', content: 'noindex' }] }),
  component: Consult,
});

function Consult() {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [confirm, setConfirm] = useState(false);
  const qc = useQueryClient();
  const m = useMutation({ mutationFn: (cancel: boolean) => manage(phone, code, cancel), onSuccess: () => qc.invalidateQueries({ queryKey: ['slots'] }) });
  const reset = () => { m.reset(); setConfirm(false); };
  const b = m.data;
  return (
    <main>
      <PageIntro eyebrow="MEU AGENDAMENTO" title={<>Consulte ou <em>cancele seu horário.</em></>}>Use o WhatsApp da reserva e o código que apareceu na confirmação.</PageIntro>
      <section className="container page-pad narrow">
        <div className="panel">
          <form onSubmit={(e) => { e.preventDefault(); setConfirm(false); m.mutate(false); }}>
            <div className="fields">
              <label>WhatsApp<input required type="tel" value={phone} onChange={(e) => { setPhone(phoneMask(e.target.value)); reset(); }} placeholder="(51) 99999-9999" /></label>
              <label>Código<input required minLength={6} maxLength={12} value={code} onChange={(e) => { setCode(e.target.value.toUpperCase().trim()); reset(); }} placeholder="Ex.: 3FA9C21B" className="mono" /></label>
            </div>
            <button className="btn btn-gold" disabled={m.isPending}><Search size={16} />{m.isPending ? 'Consultando…' : 'Consultar'}</button>
          </form>
          {m.error && <p className="alert">{m.error.message}</p>}
          {b && (
            <div className="ticket result">
              <span className={`status s-${b.status.replace(/\s/g, '-')}`}>{b.status}</span>
              <div><small>Cliente</small><b>{b.name}</b></div>
              <div><small>Serviços</small><b>{b.services}</b></div>
              <div><small>Profissional</small><b>{b.professional}</b></div>
              <div><small>Quando</small><b>{formatDate(b.starts_at)} · {formatTime(b.starts_at)}</b></div>
              {b.status === 'confirmado' && new Date(b.starts_at) > new Date() && (confirm ? (
                <div className="alert">
                  <p>Cancelar este horário?</p>
                  <div className="row">
                    <button className="btn btn-danger btn-sm" disabled={m.isPending} onClick={() => m.mutate(true)}>Sim, cancelar</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setConfirm(false)}>Manter</button>
                  </div>
                </div>
              ) : <button className="text-link danger" onClick={() => setConfirm(true)}>Cancelar agendamento</button>)}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
