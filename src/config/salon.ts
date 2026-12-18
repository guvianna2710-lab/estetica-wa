// Tudo que muda de um salão para outro fica aqui: marca, textos, fotos e contatos.
// O catálogo de agendamento (serviços, profissionais, horários) vive no Supabase,
// nas tabelas salao_* filtradas por `salon.id`.

export const salon = {
  id: 'estetica-wa',
  name: 'Estética WA',
  owner: 'Estética Avançada',
  fullName: 'Estética WA · Estética Avançada',
  tagline: 'Tecnologia e cuidado para a sua pele e o seu corpo.',
  description:
    'Clínica de estética avançada na Hípica, Porto Alegre, há mais de 20 anos. Laser Lavieen, Ultraformer, Botox, bioestimulador, limpeza de pele, drenagem, criolipólise e quiropraxia. Agende sua avaliação.',
  phone: '51998976182',
  phoneDisplay: '(51) 99897-6182',
  whatsapp: '5551998976182',
  instagram: 'esteticawa',
  ownerInstagram: 'esteticawa',
  address: 'R. Luzinete Alves Aragon, 55',
  district: 'Hípica',
  city: 'Porto Alegre – RS',
  zip: '91787-888',
  mapsQuery: 'Centro Estético WA, R. Luzinete Alves Aragon, 55 - Hípica, Porto Alegre - RS',
  openDays: [1, 2, 3, 4, 5],
  openHour: 9,
  closeHour: 20,
  hours: [
    { days: 'Segunda a sexta', time: '9h às 20h' },
    { days: 'Sábado e domingo', time: 'Fechado' },
  ],
  stats: [
    { value: 20, prefix: '+', suffix: '', label: 'anos de experiência' },
    { value: 30, prefix: '+', suffix: '', label: 'tratamentos' },
    { value: 5, prefix: '', suffix: ',0', label: 'estrelas no Google' },
    { value: 24, prefix: '', suffix: 'h', label: 'agendamento online' },
  ],
  heroPhotos: ['/fotos/pele.jpg', '/fotos/espaco-recepcao.jpg', '/fotos/limpeza-de-pele.jpg'],
  marquee: ['Laser Lavieen', 'Ultraformer', 'Botox', 'Bioestimulador', 'BB Glow', 'Limpeza de pele', 'Criolipólise', 'Drenagem', 'Quiropraxia', 'Day Spa'],
  categories: [
    { name: 'Facial', detail: 'Limpeza de pele, peelings, BB Glow, Laser Lavieen, Ultraformer e luz pulsada.', icon: 'sparkles' },
    { name: 'Injetáveis', detail: 'Botox, preenchimento labial, bioestimulador de colágeno e PRP.', icon: 'syringe' },
    { name: 'Corporal', detail: 'Criolipólise, lipocavitação, radiofrequência, corrente russa e drenagem.', icon: 'waves' },
    { name: 'Bem-estar', detail: 'Massagens, liberação miofascial, quiropraxia, day spa e nutrição.', icon: 'leaf' },
  ],
  team: [
    { id: 'facial', name: 'Equipe Facial', role: 'Pele, laser e tecnologias faciais', instagram: 'esteticawa' },
    { id: 'injetaveis', name: 'Equipe Injetáveis', role: 'Botox, preenchimento e bioestimuladores', instagram: 'esteticawa' },
    { id: 'corporal', name: 'Equipe Corporal', role: 'Tratamentos corporais e drenagem', instagram: 'esteticawa' },
    { id: 'bemestar', name: 'Bem-estar & Quiropraxia', role: 'Massagens, quiropraxia e day spa', instagram: 'esteticawa' },
  ],
  gallery: [
    { src: '/fotos/espaco-recepcao.jpg', cat: 'Nosso espaço', title: 'Recepção WA' },
    { src: '/fotos/limpeza-de-pele.jpg', cat: 'Facial', title: 'Limpeza de pele' },
    { src: '/fotos/laser-lavieen.jpg', cat: 'Laser & tecnologia', title: 'Laser Lavieen' },
    { src: '/fotos/botox.jpg', cat: 'Injetáveis', title: 'Botox' },
    { src: '/fotos/tecnologia-1.jpg', cat: 'Laser & tecnologia', title: 'Equipamentos de última geração' },
    { src: '/fotos/bb-glow.jpg', cat: 'Facial', title: 'BB Glow' },
    { src: '/fotos/drenagem-pos.jpg', cat: 'Corporal', title: 'Drenagem pós-operatório' },
    { src: '/fotos/quiropraxia.jpg', cat: 'Bem-estar', title: 'Quiropraxia' },
    { src: '/fotos/bioestimulador.jpg', cat: 'Injetáveis', title: 'Bioestimulador de colágeno' },
    { src: '/fotos/ultraformer.jpg', cat: 'Laser & tecnologia', title: 'Ultraformer' },
    { src: '/fotos/massagem-relaxante.jpg', cat: 'Bem-estar', title: 'Massagem relaxante' },
    { src: '/fotos/peeling-quimico.jpg', cat: 'Facial', title: 'Peeling químico' },
    { src: '/fotos/labios.jpg', cat: 'Injetáveis', title: 'Volume natural nos lábios' },
    { src: '/fotos/luz-pulsada.jpg', cat: 'Laser & tecnologia', title: 'Luz pulsada' },
    { src: '/fotos/spa-day.jpg', cat: 'Bem-estar', title: 'Day Spa' },
    { src: '/fotos/pele-de-seda.jpg', cat: 'Facial', title: 'Pele de seda' },
    { src: '/fotos/liberacao-miofascial.jpg', cat: 'Bem-estar', title: 'Liberação miofascial' },
    { src: '/fotos/bb-lips.jpg', cat: 'Injetáveis', title: 'BB Lips' },
    { src: '/fotos/tecnologia-2.jpg', cat: 'Laser & tecnologia', title: 'Tecnologia avançada' },
    { src: '/fotos/limpeza-facial.jpg', cat: 'Facial', title: 'Limpeza facial' },
  ],
  keune: {
    title: 'Mais de 20 anos',
    text:
      'A Estética WA une experiência e tecnologia: equipamentos modernos como Laser Lavieen e Ultraformer, protocolos personalizados e uma avaliação cuidadosa antes de cada tratamento. No mesmo endereço fica o salão Bell Beauty, para você cuidar de tudo em uma só visita.',
    points: ['Avaliação personalizada antes de cada tratamento', 'Tecnologias modernas para rosto e corpo', 'Salão Bell Beauty no mesmo endereço'],
  },
  partner: { site: 'https://bell-beauty-2l9.pages.dev', name: 'Bell Beauty', instagram: 'bellbeautyestetica', text: 'Cabelo, unhas, cílios e sobrancelhas no salão vizinho, no mesmo endereço.' },
  promos: [
    { name: 'Limpeza de pele completa', price: 'R$ 100', note: 'com peeling de diamante, extração e máscara de LED' },
    { name: 'Corrente russa', price: 'R$ 30', note: 'por sessão' },
    { name: 'PRP Full Face', price: 'R$ 450', note: 'promoção' },
    { name: 'Micropigmentação', price: 'R$ 700', note: 'sobrancelha e boca' },
  ],
  requestsTab: 'Pacotes',
  testimonialsSource: 'Google',
  googleRating: { value: 5, count: 14 },
  testimonials: [
    { name: 'Cliente no Google', text: 'Aline ótima profissional. A gente sai de lá se sentindo linda. E o atendimento muito especial.', service: 'Avaliação 5 estrelas' },
    { name: 'Cliente no Google', text: 'Lugar tranquilo, ótimas profissionais, higiênico, bem localizado, pacotes e tratamentos acessíveis.', service: 'Avaliação 5 estrelas' },
    { name: 'Cliente no Google', text: 'Ótimo atendimento e os procedimentos são fantásticos.', service: 'Avaliação 5 estrelas' },
  ],
  eventPackages: [
    { name: 'Verão Power', subtitle: 'Corpo em dia', price: 'R$ 299,99', items: ['5 sessões de corrente russa', '5 sessões de lipo LED', '2 sessões de lipocavitação'] },
    { name: 'Xô Flacidez', subtitle: 'Firmeza e contorno', price: 'R$ 499,90', items: ['1 aplicação de enzima de flacidez', '2 sessões de radiofrequência', '5 sessões de corrente russa'] },
    { name: 'Enzima de emagrecimento', subtitle: 'Gordura localizada', price: 'R$ 400', items: ['2 aplicações de enzima', '2 sessões de lipo LED', '2 sessões de lipocavitação'] },
    { name: 'Bumbum Up', subtitle: 'Glúteos definidos', price: 'R$ 299,99', items: ['10 sessões de pump', '10 sessões de corrente russa'] },
    { name: 'Super Pacote', subtitle: 'O mais completo', price: 'R$ 1.000', items: ['5 placas de criolipólise', '5 drenagens e 5 lipo LED', '5 corrente russa', '5 criofrequência'] },
    { name: 'Avaliação', subtitle: 'Não sabe por onde começar?', price: 'Sob consulta', items: ['Conversa sobre o seu objetivo', 'Indicação do protocolo ideal', 'Plano de sessões e valores'] },
  ],
};

export type Salon = typeof salon;
export const galleryCategories = Array.from(new Set(salon.gallery.map((g) => g.cat)));

export const priceLabel = (value: number) =>
  value > 0 ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Sob consulta';

export const whatsappUrl = (text = `Olá! Vim pelo site do ${salon.name} e gostaria de mais informações.`) =>
  `https://wa.me/${salon.whatsapp}?text=${encodeURIComponent(text)}`;

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(salon.mapsQuery)}`;

export const pageHead = (title: string, description = salon.description) => ({
  meta: [
    { title: `${title} | ${salon.fullName}` },
    { name: 'description', content: description },
    { property: 'og:title', content: `${title} | ${salon.fullName}` },
    { property: 'og:description', content: description },
  ],
});
