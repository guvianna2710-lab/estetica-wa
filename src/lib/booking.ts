const TZ = 'America/Sao_Paulo';

export function compatibleProfessionals<T extends { service_ids: string[] }>(professionals: T[], services: string[]): T[] {
  return professionals.filter((p) => services.every((id) => p.service_ids.includes(id)));
}
export function selectionTotals(services: { id: string; duration: number; price: number }[], ids: string[]) {
  return services.filter((s) => ids.includes(s.id)).reduce((acc, s) => ({ duration: acc.duration + s.duration, price: acc.price + Number(s.price) }), { duration: 0, price: 0 });
}
export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { timeZone: TZ, weekday: 'long', day: '2-digit', month: 'long' });
export const formatShortDate = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { timeZone: TZ, day: '2-digit', month: '2-digit' });
export const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const todaySP = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });
export function addDays(dateStr: string, n: number) {
  const d = new Date(`${dateStr}T12:00:00`);
  d.setDate(d.getDate() + n);
  return ymd(d);
}
/** "2026-12-16" + "14:30" (horário de Brasília) → ISO com fuso -03:00 */
export const spDateTime = (date: string, time: string) => `${date}T${time}:00-03:00`;
export const durationLabel = (mins: number) => (mins >= 60 ? `${Math.floor(mins / 60)}h${mins % 60 ? String(mins % 60).padStart(2, '0') : ''}` : `${mins} min`);
export const phoneMask = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};
