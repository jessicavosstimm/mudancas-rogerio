-- Mudanças Rogério — orçamentos só via RPC criar_orcamento
-- Rode no SQL Editor do Supabase depois do 001_orcamentos.sql. Pode rodar de novo sem problema.
--
-- O que muda:
--   * anon/authenticated perdem SELECT/INSERT na tabela e USAGE nas sequências;
--   * a função criar_orcamento recebe só as escolhas do cliente, recalcula os valores
--     com a mesma regra de src/lib/pricing.ts, gera o protocolo e devolve só o protocolo.

-- 1. Fechar o acesso direto à tabela e às sequências
drop policy if exists "Permitir insert anon" on public.orcamentos;
drop policy if exists "Permitir select anon" on public.orcamentos;

alter table public.orcamentos enable row level security;

revoke all on table public.orcamentos from public, anon, authenticated;
revoke all on sequence public.orcamentos_protocolo_seq from public, anon, authenticated;

do $$
declare
  id_seq text := pg_get_serial_sequence('public.orcamentos', 'id');
begin
  if id_seq is not null then
    execute format('revoke all on sequence %s from public, anon, authenticated', id_seq);
  end if;
end;
$$;

-- 2. Arredondamento igual ao roundMoney() do front (float8 = Number do JavaScript)
create or replace function public._orcamento_round_money(v double precision)
returns double precision
language sql
immutable
strict
set search_path = ''
as $$
  select floor((v + '2.220446049250313e-16'::double precision) * 100 + 0.5) / 100;
$$;

revoke all on function public._orcamento_round_money(double precision)
  from public, anon, authenticated;

-- 3. RPC pública: grava o orçamento e devolve só o protocolo
create or replace function public.criar_orcamento(
  p_comodos double precision,
  p_distancia_km double precision,
  p_desmontagem boolean default false,
  p_embalagem boolean default false,
  p_itens_pesados double precision default 0,
  p_icamento boolean default false,
  p_guarda_moveis boolean default false,
  p_andar_origem double precision default 0,
  p_andar_destino double precision default 0,
  p_fim_de_semana boolean default false
)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  desmontagem boolean := coalesce(p_desmontagem, false);
  embalagem boolean := coalesce(p_embalagem, false);
  icamento boolean := coalesce(p_icamento, false);
  guarda_moveis boolean := coalesce(p_guarda_moveis, false);
  fim_de_semana boolean := coalesce(p_fim_de_semana, false);
  heavy_raw double precision := coalesce(p_itens_pesados, 0);
  andar_origem_raw double precision := coalesce(p_andar_origem, 0);
  andar_destino_raw double precision := coalesce(p_andar_destino, 0);

  comodos integer;
  itens_pesados integer;
  andar_origem integer;
  andar_destino integer;

  base double precision;
  distancia double precision;
  extras double precision;
  andares double precision;
  desconto double precision;
  subtotal double precision;
  acrescimo double precision;
  total double precision;

  novo_protocolo text;
begin
  -- Limites altos o bastante para uso real; Infinity/NaN também caem aqui.
  if p_comodos is null or not (p_comodos >= 1 and p_comodos <= 1000) then
    raise exception 'Informe ao menos 1 cômodo.' using errcode = '22023';
  end if;
  if p_distancia_km is null or not (p_distancia_km >= 0 and p_distancia_km <= 10000) then
    raise exception 'Distância inválida.' using errcode = '22023';
  end if;
  if not (heavy_raw <= 100) then
    raise exception 'Quantidade de itens pesados inválida.' using errcode = '22023';
  end if;
  if not (andar_origem_raw >= 0 and andar_origem_raw <= 300)
     or not (andar_destino_raw >= 0 and andar_destino_raw <= 300) then
    raise exception 'Andar inválido.' using errcode = '22023';
  end if;

  comodos := least(floor(p_comodos), 5)::integer;
  itens_pesados := greatest(0, floor(heavy_raw))::integer;
  andar_origem := floor(andar_origem_raw)::integer;
  andar_destino := floor(andar_destino_raw)::integer;

  base := case comodos
    when 1 then 450
    when 2 then 700
    when 3 then 980
    when 4 then 1300
    else 1650
  end;

  if p_distancia_km = 0 then
    distancia := 0;
  elsif p_distancia_km <= 100 then
    distancia := public._orcamento_round_money(
      base * ('1.4'::double precision - 1)
    );
  else
    distancia := public._orcamento_round_money(
      (p_distancia_km - 100) * '3.5'::double precision
    );
  end if;

  extras := 0;
  if desmontagem then extras := extras + 280; end if;
  if embalagem then extras := extras + 320; end if;
  extras := extras + itens_pesados * 400;
  if icamento then extras := extras + 600; end if;
  if guarda_moveis then extras := extras + 500; end if;
  extras := public._orcamento_round_money(extras);

  andares := public._orcamento_round_money(
    ((greatest(0, andar_origem - 1) + greatest(0, andar_destino - 1)) * 90)::double precision
  );

  if desmontagem and embalagem then
    desconto := public._orcamento_round_money(
      (280 + 320)::double precision * '0.1'::double precision
    );
  else
    desconto := 0;
  end if;

  subtotal := public._orcamento_round_money(base + distancia + extras + andares - desconto);

  if fim_de_semana then
    acrescimo := public._orcamento_round_money(subtotal * '0.15'::double precision);
  else
    acrescimo := 0;
  end if;

  total := greatest(0, public._orcamento_round_money(subtotal + acrescimo));

  novo_protocolo := 'MR-' || lpad(nextval('public.orcamentos_protocolo_seq')::text, 6, '0');

  insert into public.orcamentos (
    protocolo,
    comodos,
    distancia_km,
    desmontagem,
    embalagem,
    itens_pesados,
    icamento,
    guarda_moveis,
    andar_origem,
    andar_destino,
    fim_de_semana,
    valor_base,
    valor_distancia,
    valor_extras,
    valor_andares,
    desconto_pacote,
    acrescimo_fds,
    valor_total
  ) values (
    novo_protocolo,
    comodos,
    round(p_distancia_km::numeric, 2),
    desmontagem,
    embalagem,
    itens_pesados,
    icamento,
    guarda_moveis,
    andar_origem,
    andar_destino,
    fim_de_semana,
    round(base::numeric, 2),
    round(distancia::numeric, 2),
    round(extras::numeric, 2),
    round(andares::numeric, 2),
    round(desconto::numeric, 2),
    round(acrescimo::numeric, 2),
    round(total::numeric, 2)
  );

  return novo_protocolo;
end;
$$;

revoke all on function public.criar_orcamento(
  double precision, double precision, boolean, boolean, double precision,
  boolean, boolean, double precision, double precision, boolean
) from public, anon, authenticated;

grant execute on function public.criar_orcamento(
  double precision, double precision, boolean, boolean, double precision,
  boolean, boolean, double precision, double precision, boolean
) to anon, authenticated;

-- Atualiza o cache da API do Supabase para a função aparecer na hora
notify pgrst, 'reload schema';
