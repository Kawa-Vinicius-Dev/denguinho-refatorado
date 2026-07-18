# Denguinho

Aplicação web de acompanhamento de hábitos criada para dois usuários predefinidos. O projeto permite registrar atividades diárias, acompanhar pontuações e visualizar a evolução mensal.

> Projeto pessoal em desenvolvimento. A configuração atual foi pensada para uso restrito e não deve ser publicada para acesso aberto sem revisão da autenticação e das políticas do banco.

## Problema

A aplicação centraliza o registro de hábitos compartilhados e oferece uma visualização simples da consistência diária e da pontuação de cada participante.

## Funcionalidades implementadas

- Cadastro e edição de hábitos
- Registro diário de atividades
- Bloqueio de registro duplicado por usuário, hábito e dia
- Pontuação mensal
- Cálculo de sequências
- Histórico mensal
- Atualização otimista da interface
- Sincronização em tempo real
- Modo claro e escuro
- Layout responsivo

## Tecnologias utilizadas

- React 19
- Vite
- Tailwind CSS 4
- JavaScript
- Supabase
- PostgreSQL
- PL/pgSQL

## Estrutura principal

~~~text
src/
├── components/
├── context/
├── services/
└── pages/

supabase/
└── migration.sql
~~~

## Como executar

### Requisitos

- Node.js compatível com Vite 7
- npm
- Projeto configurado no Supabase

### Configuração

1. Clone o repositório:

~~~bash
git clone https://github.com/Kawa-Vinicius-Dev/denguinho-refatorado.git
cd denguinho-refatorado
~~~

2. Instale as dependências:

~~~bash
npm install
~~~

3. Copie o arquivo de exemplo e preencha as variáveis do Supabase:

~~~bash
cp .env.example .env
~~~

No Windows, crie manualmente o arquivo `.env` a partir de `.env.example`.

4. Revise e execute `supabase/migration.sql` no editor SQL do Supabase.

**Atenção:** a migração remove tabelas da estrutura anterior. Faça backup antes de executá-la em um banco com dados existentes.

5. Inicie o projeto:

~~~bash
npm run dev
~~~

### Verificações disponíveis

~~~bash
npm run lint
npm run build
~~~

## Banco de dados

| Objeto | Finalidade |
|---|---|
| `habitos` | configuração dos hábitos |
| `registros` | check-ins diários |
| `historico_mensal` | fechamento e resultado dos meses |
| `placar_mes_atual` | consulta da pontuação do mês |
| `sequencias_atuais` | consulta das sequências |
| `marcar_registro` | registro idempotente de check-in |
| `fechar_mes` | fechamento do resultado mensal |

## Limitações atuais

- Os usuários são predefinidos no código.
- Não existe autenticação individual completa.
- As políticas atuais do Supabase permitem acesso amplo pela chave anônima.
- A migração SQL precisa ser validada em um ambiente de teste antes do uso com dados importantes.
- O projeto ainda não possui testes automatizados.
- Não há processo automatizado de implantação documentado.

## Próximos passos

- Implementar autenticação
- Restringir as políticas de acesso do Supabase
- Remover usuários fixos do código
- Adicionar testes para regras de registro e pontuação
- Validar a migração SQL em um ambiente limpo
- Documentar uma implantação segura

## Status

Em desenvolvimento. Adequado para estudo e uso restrito após configuração, mas não preparado para exposição pública sem as melhorias de segurança listadas.
