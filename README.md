# Mudanças Rogério

Simulador de orçamento de mudanças residenciais (projeto final).  
Stack: **Next.js (App Router) + TypeScript + Supabase**.

## O que faz

- Calcula o preço ao vivo pela tabela oficial (base, distância, extras, andares, desconto de pacote, fim de semana)
- Mostra a **composição** do valor, não só o total
- Gera **protocolo sequencial** (Supabase) ou local se o banco ainda não estiver configurado
- Abre o **WhatsApp** com mensagem pronta (número via env)

## Rodar local

Requisitos: Node 20+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Sem variáveis do Supabase, o simulador funciona em **modo local** (protocolo no `localStorage`).

### Scripts

```bash
npm run dev          # app
npm run test         # testes da tabela de preços
npm run build        # build de produção
npm start            # serve o build
```

## Variáveis de ambiente

| Variável | Uso |
|----------|-----|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave **anon** (nunca service role) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Número com DDI, só dígitos (ex.: `5511999999999`) |

## Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. No SQL Editor, rode `supabase/migrations/001_orcamentos.sql`
3. Em seguida, rode `supabase/migrations/002_criar_orcamento_rpc.sql`
4. Copie URL + anon key para `.env.local`
5. Reinicie `npm run dev` e gere um protocolo — a linha deve aparecer na tabela `orcamentos`

O protocolo usa a sequência `orcamentos_protocolo_seq` (`MR-001001`, …).

### Segurança do banco

O front não lê nem grava a tabela direto. Ele chama a função `criar_orcamento`, que:

- recebe só as escolhas (cômodos, km, extras, andares, fim de semana);
- recalcula todos os valores no banco, com a mesma regra de `src/lib/pricing.ts`;
- gera o protocolo e devolve só ele.

A chave anon não tem `SELECT`/`INSERT` na tabela nem acesso à sequência. Para ver os orçamentos, use o Table Editor do Supabase (logado no painel).

Se mudar a tabela de preços em `src/lib/pricing.ts`, mude também a função em uma nova migração.

### Como rodar uma migração no SQL Editor

1. Abra o projeto no [Supabase](https://supabase.com/dashboard) → **SQL Editor** → **New query**
2. Abra o arquivo `.sql` no GitHub, copie todo o conteúdo e cole no editor
3. Clique em **Run**. Deve aparecer `Success. No rows returned`
4. A `002` pode ser rodada de novo sem problema

## Deploy (Vercel)

1. Importe o repo `jessicavosstimm/mudancas-rogerio` na Vercel
2. Configure as mesmas env vars do `.env.example`
3. Deploy

## Exemplos de preço (testes)

```bash
npm run test
```

Casos cobertos:

- 3 cômodos + cidade vizinha → R$ 1.372
- 3 cômodos + 180 km → R$ 1.260
- Andares 3 + 2 → R$ 270
- Pacote desmontagem+embalagem (−10%) e fim de semana (+15%) por último
