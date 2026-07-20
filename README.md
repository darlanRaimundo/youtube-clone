# Streamly

Clone de uma plataforma de vídeos criado como projeto de portfólio. Usuários poderão criar uma conta, publicar vídeos, assistir, curtir, comentar e acompanhar canais.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Supabase Auth, PostgreSQL, Row Level Security e Storage
- ESLint
- Deploy planejado: Vercel + Supabase Cloud

## Executar localmente

Requisitos: Node.js 20.9 ou mais recente e um projeto no Supabase.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Preencha `.env.local` com a URL e a chave publicável disponíveis em **Supabase > Project Settings > API**. Depois, aplique `supabase/migrations/20260713000000_initial_schema.sql` pelo SQL Editor do Supabase.

Para confirmação de cadastro funcionar com SSR, em **Authentication > Email Templates > Confirm signup**, use este destino no link:

```html
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email
```

Em **Authentication > URL Configuration**, configure `http://localhost:3000` durante o desenvolvimento e adicione a URL de produção quando fizer o deploy.

Para vídeos de até 500 MB, confirme também em **Storage > Settings** que o limite global de arquivos é igual ou superior a 500 MB. O bucket `videos` já recebe o limite e os tipos permitidos pela migration inicial.

## Estrutura inicial

```text
src/app/                 páginas e rotas da aplicação
src/lib/supabase/        clientes browser/server e sessão
supabase/migrations/     schema, políticas RLS e buckets
docs/                    decisões e planejamento
```

## Scripts

- `npm run dev`: servidor local
- `npm run build`: build de produção
- `npm run lint`: análise estática

## Próximas fases

O escopo, as decisões técnicas e a ordem de implementação estão em [`docs/ROADMAP.md`](docs/ROADMAP.md).
