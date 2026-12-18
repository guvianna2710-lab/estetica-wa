# Estética WA · Estética Avançada

Site do salão Estética WA (Hípica, Porto Alegre) com agendamento online e área do salão.
Feito a partir do modelo Atelier Bella, desligado do Lovable.

- **Stack:** Vite + React + TanStack Router (SPA estática), Supabase (banco compartilhado, tabelas `salao_*`)
- **Hospedagem:** Cloudflare Pages — build `npm run build`, saída `dist`
- **Marca, textos, fotos:** `src/config/salon.ts` · **Fotos:** `public/fotos/`
- **Visual:** `src/styles.css` (preto e dourado) · efeitos em `src/components/fx.tsx`
- **Banco:** ver `supabase/README.md`

```bash
npm install
npm run dev
```
