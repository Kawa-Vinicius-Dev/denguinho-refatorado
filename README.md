# Denguinho — Refatorado

App de hábitos para casal. Simples, rápido, motivador.

## Stack
- React 19 + Vite
- Tailwind CSS v4
- Supabase (Postgres + Realtime)

## Setup

1. Configure o `.env`:
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

2. Rode a migração no Supabase SQL Editor:
   → copie e execute `supabase/migration.sql`

3. Instale e rode:
```bash
npm install
npm run dev
```

## Banco de dados

| Tabela | Descrição |
|---|---|
| `habitos` | Hábitos configurados pelo casal |
| `registros` | Check-ins diários (1 por usuário/hábito/dia) |
| `historico_mensal` | Fechamento automático de cada mês |

### Views
- `placar_mes_atual` — pontuação do mês em tempo real
- `sequencias_atuais` — dias consecutivos por hábito/usuário

### Funções SQL
- `marcar_registro(habito_id, usuario, data)` — check-in idempotente
- `fechar_mes(mes, ano)` — fecha o mês e salva histórico
