# Roadmap do Streamly

## Objetivo do MVP

Uma plataforma em que visitantes assistem a vídeos públicos e pessoas autenticadas publicam vídeos, criam um canal, curtem, comentam e seguem outros canais.

## Decisões de arquitetura

- Next.js reúne interface, páginas renderizadas no servidor e endpoints leves.
- Supabase Auth gerencia sessão; PostgreSQL armazena metadados; Storage recebe vídeos, capas e avatares.
- RLS protege os dados no banco. Toda operação sensível também deverá validar o usuário no servidor.
- O MVP aceita MP4/WebM de até 500 MB. Transcodificação adaptativa fica para uma fase posterior; Supabase Storage sozinho não substitui um pipeline de vídeo em escala.

## Entidades

- `profiles`: identidade pública e canal de cada usuário.
- `videos`: metadados, visibilidade e estado de processamento.
- `video_likes`: relação usuário/vídeo.
- `comments`: comentários e respostas.
- `subscriptions`: seguidores de cada canal.

## Fases

1. **Fundação** — projeto, design inicial, Supabase SSR, schema, RLS e buckets.
2. **Autenticação** — cadastro, login, callback, logout e edição do canal.
3. **Publicação** — concluído: formulário protegido, upload TUS retomável com progresso, capa, validação, rollback e tela “Meus vídeos”.
4. **Consumo** — feed real, busca, página do vídeo, player e contagem de visualizações.
5. **Comunidade** — curtidas, comentários, inscrições e páginas de canal.
6. **Qualidade** — testes, acessibilidade, estados de erro/loading, SEO e observabilidade.
7. **Entrega** — dados de demonstração, deploy Vercel, variáveis de produção e documentação do portfólio.

## Critérios de sucesso do MVP

- Uma nova conta gera automaticamente um perfil/canal.
- Somente o dono altera ou remove seus vídeos e arquivos.
- Upload inválido informa o motivo e não deixa registro órfão.
- Visitantes conseguem navegar, buscar e assistir conteúdo público.
- Layout funciona em celular e desktop, com navegação por teclado.
- Build, lint e principais fluxos automatizados passam antes do deploy.

## Depois do MVP

- Transcodificação HLS e thumbnails automáticas com Mux, Cloudflare Stream ou pipeline próprio.
- Histórico, playlists, recomendações e notificações.
- Moderação, denúncias, painel administrativo e limites antiabuso.
- Métricas para criadores e monetização simulada.
