-- Mudanças Rogério — tabela de orçamentos com protocolo sequencial
-- Rode no SQL Editor do Supabase (ou via CLI).

create sequence if not exists orcamentos_protocolo_seq
  start with 1001
  increment by 1
  no minvalue
  no maxvalue
  cache 1;

create table if not exists public.orcamentos (
  id bigint generated always as identity primary key,
  protocolo text not null unique
    default ('MR-' || lpad(nextval('orcamentos_protocolo_seq')::text, 6, '0')),
  criado_em timestamptz not null default now(),
  comodos integer not null check (comodos >= 1),
  distancia_km numeric(10, 2) not null check (distancia_km >= 0),
  desmontagem boolean not null default false,
  embalagem boolean not null default false,
  itens_pesados integer not null default 0 check (itens_pesados >= 0),
  icamento boolean not null default false,
  guarda_moveis boolean not null default false,
  andar_origem integer not null default 0 check (andar_origem >= 0),
  andar_destino integer not null default 0 check (andar_destino >= 0),
  fim_de_semana boolean not null default false,
  valor_base numeric(12, 2) not null,
  valor_distancia numeric(12, 2) not null default 0,
  valor_extras numeric(12, 2) not null default 0,
  valor_andares numeric(12, 2) not null default 0,
  desconto_pacote numeric(12, 2) not null default 0,
  acrescimo_fds numeric(12, 2) not null default 0,
  valor_total numeric(12, 2) not null check (valor_total >= 0)
);

create index if not exists orcamentos_criado_em_idx on public.orcamentos (criado_em desc);

alter table public.orcamentos enable row level security;

-- Anon key do front: permitir insert e select do próprio fluxo de simulação.
-- (App público de orçamento; ajuste policies se precisar restringir depois.)
drop policy if exists "Permitir insert anon" on public.orcamentos;
create policy "Permitir insert anon"
  on public.orcamentos
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Permitir select anon" on public.orcamentos;
create policy "Permitir select anon"
  on public.orcamentos
  for select
  to anon, authenticated
  using (true);

grant usage on sequence orcamentos_protocolo_seq to anon, authenticated;
grant insert, select on public.orcamentos to anon, authenticated;
