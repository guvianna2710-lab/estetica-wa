# Banco (Supabase)

Projeto Supabase compartilhado: `rafa-barber` (sa-east-1). As tabelas do modelo de salão usam o prefixo
`salao_` e a coluna `salon_id`, então vários salões podem morar nas mesmas tabelas sem misturar dados.

- `salao_salons` — um registro por salão (`estetica-wa`), com o hash da senha do /admin
- `salao_services`, `salao_professionals`, `salao_business_hours` — catálogo (leitura pública)
- `salao_appointments`, `salao_blocks`, `salao_bridal_requests` — privados; acesso só pelas funções

Funções chamadas pelo site: `salao_available_slots`, `salao_book`, `salao_manage`, `salao_bridal_request`,
`salao_admin_agenda`, `salao_admin_set_status`, `salao_admin_add_block`, `salao_admin_delete_block`.

Trocar a senha do admin (SQL Editor do Supabase):

```sql
update salao_salons set pw_hash = extensions.crypt('NOVA_SENHA', extensions.gen_salt('bf')) where id = 'estetica-wa';
```

Novo salão: inserir em `salao_salons`, `salao_business_hours`, `salao_services`, `salao_professionals`
com outro `salon_id`, e trocar `id` em `src/config/salon.ts`.
