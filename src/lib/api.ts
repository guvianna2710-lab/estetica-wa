import { createClient } from '@supabase/supabase-js';
import { salon } from '@/config/salon';

// Chave publicável (pode ficar no navegador). Todo acesso a agendamentos passa
// por funções do banco que validam os dados; as tabelas não são lidas diretamente.
const SUPABASE_URL = 'https://xdfheipbibidglfwjbsf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Kt6uDjp-Uf_blkz1mVNmBQ_p88ykICh';

export const db = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const S = salon.id;

export type Service = { id: string; name: string; category: string; description: string; duration: number; price: number };
export type Professional = { id: string; name: string; specialty: string; photo: string; service_ids: string[]; work_days: number[] };
export type Slot = { professional_id: string; professional_name: string; starts_at: string; ends_at: string };
export type Booking = { code: string; name: string; services: string; professional: string; starts_at: string; ends_at: string; price: number; status: string };

export type Hours = { weekday: number; opens: string; closes: string; closed: boolean };

export async function fetchCatalog() {
  const [services, professionals, hours] = await Promise.all([
    db.from('salao_services').select('id,name,category,description,duration,price').eq('salon_id', S).order('sort'),
    db.from('salao_professionals').select('id,name,specialty,photo,service_ids,work_days').eq('salon_id', S).order('name'),
    db.from('salao_business_hours').select('weekday,opens,closes,closed').eq('salon_id', S).order('weekday'),
  ]);
  if (services.error || professionals.error) throw new Error('Não foi possível carregar os serviços. Tente novamente.');
  return { services: services.data as Service[], professionals: professionals.data as Professional[], hours: (hours.data ?? []) as Hours[] };
}

export const catalogQuery = { queryKey: ['catalog'], queryFn: fetchCatalog, staleTime: 60_000 };

export async function fetchSlots(date: string, services: string[], professional?: string) {
  const { data, error } = await db.rpc('salao_available_slots', { p_salon: S, p_date: date, p_services: services, p_professional: professional || null });
  if (error) throw new Error('Não foi possível verificar os horários. Tente novamente.');
  return data as Slot[];
}

export async function book(input: { services: string[]; professional: string; start: string; name: string; whatsapp: string; email?: string; notes?: string }) {
  const { data, error } = await db.rpc('salao_book', {
    p_salon: S, p_services: input.services, p_professional: input.professional, p_start: input.start,
    p_name: input.name, p_whatsapp: input.whatsapp, p_email: input.email ?? '', p_notes: input.notes ?? '',
  });
  if (error) throw new Error(/horário|dados|agendamentos/.test(error.message) ? error.message : 'Não foi possível agendar. Confira os dados e tente novamente.');
  return data as Booking;
}

export async function manage(whatsapp: string, code: string, cancel: boolean) {
  const { data, error } = await db.rpc('salao_manage', { p_salon: S, p_whatsapp: whatsapp, p_code: code, p_cancel: cancel });
  if (error) throw new Error('Agendamento não encontrado. Confira o WhatsApp e o código.');
  return data as Booking;
}

export async function requestEvent(input: { name: string; whatsapp: string; email: string; date: string; pkg: string; message: string }) {
  const { error } = await db.rpc('salao_bridal_request', {
    p_salon: S, p_name: input.name, p_whatsapp: input.whatsapp, p_email: input.email, p_date: input.date, p_package: input.pkg, p_message: input.message,
  });
  if (error) throw new Error('Não foi possível enviar o pedido. Confira os dados e tente novamente.');
}

// ---------- Área administrativa (senha conferida no banco) ----------
export type AdminAppointment = Booking & { id: string; professional_id: string; whatsapp: string; email: string | null; notes: string | null };
export type AdminBlock = { id: string; professional_id: string | null; starts_at: string; ends_at: string; reason: string };
export type EventRequest = { id: string; name: string; whatsapp: string; email: string | null; event_date: string; package: string; message: string | null; created_at: string };
export type Agenda = { appointments: AdminAppointment[]; blocks: AdminBlock[]; bridal: EventRequest[] };

const authError = (code?: string) => new Error(code === 'bloqueado' ? 'Muitas tentativas de senha. Espere 15 minutos e tente de novo.' : 'Senha incorreta.');
const adminError = (e: { message: string }) => new Error(e.message.includes('unauthorized') ? 'Senha incorreta.' : 'Não foi possível concluir. Tente novamente.');

export async function adminAgenda(pwd: string, from: string, to: string) {
  const { data, error } = await db.rpc('salao_admin_agenda', { p_salon: S, p_pwd: pwd, p_from: from, p_to: to });
  if (error) throw adminError(error);
  if (data && 'error' in data) throw authError(data.error);
  return data as Agenda;
}
export async function adminSetStatus(pwd: string, id: string, status: string) {
  const { error } = await db.rpc('salao_admin_set_status', { p_salon: S, p_pwd: pwd, p_id: id, p_status: status });
  if (error) throw adminError(error);
}
export async function adminAddBlock(pwd: string, professional: string, start: string, end: string, reason: string) {
  const { error } = await db.rpc('salao_admin_add_block', { p_salon: S, p_pwd: pwd, p_professional: professional, p_start: start, p_end: end, p_reason: reason });
  if (error) throw adminError(error);
}
export async function adminDeleteBlock(pwd: string, id: string) {
  const { error } = await db.rpc('salao_admin_delete_block', { p_salon: S, p_pwd: pwd, p_id: id });
  if (error) throw adminError(error);
}

export async function adminUpcomingBlocks(pwd: string) {
  const { data, error } = await db.rpc('salao_admin_upcoming_blocks', { p_salon: S, p_pwd: pwd });
  if (error) throw adminError(error);
  if (!Array.isArray(data)) throw authError(data?.error);
  return data as AdminBlock[];
}
export async function adminSetHours(pwd: string, weekday: number, closed: boolean, opens: string, closes: string) {
  const { error } = await db.rpc('salao_admin_set_hours', { p_salon: S, p_pwd: pwd, p_weekday: weekday, p_closed: closed, p_opens: opens, p_closes: closes });
  if (error) throw adminError(error);
}
