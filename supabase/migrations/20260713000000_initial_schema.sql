create extension if not exists "pgcrypto";

create type public.video_status as enum ('processing', 'published', 'failed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 30),
  display_name text not null check (char_length(display_name) between 1 and 60),
  avatar_path text,
  bio text check (char_length(bio) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 5000),
  video_path text not null unique,
  thumbnail_path text,
  duration_seconds integer check (duration_seconds >= 0),
  status public.video_status not null default 'processing',
  is_public boolean not null default true,
  view_count bigint not null default 0 check (view_count >= 0),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.video_likes (
  user_id uuid references public.profiles(id) on delete cascade,
  video_id uuid references public.videos(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  subscriber_id uuid references public.profiles(id) on delete cascade,
  channel_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (subscriber_id, channel_id),
  check (subscriber_id <> channel_id)
);

create index videos_feed_idx on public.videos (published_at desc) where status = 'published' and is_public;
create index videos_owner_idx on public.videos (owner_id, created_at desc);
create index comments_video_idx on public.comments (video_id, created_at desc);
create index subscriptions_channel_idx on public.subscriptions (channel_id);

alter table public.profiles enable row level security;
alter table public.videos enable row level security;
alter table public.video_likes enable row level security;
alter table public.comments enable row level security;
alter table public.subscriptions enable row level security;

create policy "Perfis são públicos" on public.profiles for select using (true);
create policy "Usuário atualiza o próprio perfil" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Vídeos públicos ou do proprietário são visíveis" on public.videos for select
using ((status = 'published' and is_public) or auth.uid() = owner_id);
create policy "Usuário cria os próprios vídeos" on public.videos for insert with check (auth.uid() = owner_id);
create policy "Usuário atualiza os próprios vídeos" on public.videos for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Usuário exclui os próprios vídeos" on public.videos for delete using (auth.uid() = owner_id);

create policy "Curtidas são públicas" on public.video_likes for select using (true);
create policy "Usuário cria a própria curtida" on public.video_likes for insert with check (auth.uid() = user_id);
create policy "Usuário remove a própria curtida" on public.video_likes for delete using (auth.uid() = user_id);

create policy "Comentários são públicos" on public.comments for select using (true);
create policy "Usuário cria o próprio comentário" on public.comments for insert with check (auth.uid() = author_id);
create policy "Usuário atualiza o próprio comentário" on public.comments for update using (auth.uid() = author_id) with check (auth.uid() = author_id);
create policy "Usuário remove o próprio comentário" on public.comments for delete using (auth.uid() = author_id);

create policy "Inscrições são públicas" on public.subscriptions for select using (true);
create policy "Usuário cria a própria inscrição" on public.subscriptions for insert with check (auth.uid() = subscriber_id);
create policy "Usuário remove a própria inscrição" on public.subscriptions for delete using (auth.uid() = subscriber_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('videos', 'videos', true, 524288000, array['video/mp4', 'video/webm']),
  ('thumbnails', 'thumbnails', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Arquivos públicos podem ser vistos" on storage.objects for select using (bucket_id in ('videos', 'thumbnails', 'avatars'));
create policy "Usuário envia arquivos para a própria pasta" on storage.objects for insert to authenticated
with check (bucket_id in ('videos', 'thumbnails', 'avatars') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Usuário altera arquivos da própria pasta" on storage.objects for update to authenticated
using ((storage.foldername(name))[1] = auth.uid()::text) with check ((storage.foldername(name))[1] = auth.uid()::text);
create policy "Usuário remove arquivos da própria pasta" on storage.objects for delete to authenticated
using ((storage.foldername(name))[1] = auth.uid()::text);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', 'user_' || substr(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data ->> 'display_name', 'Novo criador')
  );
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
