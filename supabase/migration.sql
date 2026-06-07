-- ============================================================
-- DENGUINHO - MIGRAÇÃO COMPLETA
-- Nova arquitetura baseada em HÁBITOS
-- ============================================================

-- ============================================================
-- 1. REMOVER ESTRUTURA ANTIGA
-- ============================================================

DROP TABLE IF EXISTS placar_eterno CASCADE;
DROP TABLE IF EXISTS challenges CASCADE;

-- ============================================================
-- 2. TABELA: habitos
-- Cada hábito pertence ao "casal" (compartilhado entre os dois)
-- ============================================================

CREATE TABLE habitos (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome        TEXT NOT NULL,
  emoji       TEXT NOT NULL DEFAULT '🎯',
  pontos      INT  NOT NULL DEFAULT 1,
  ativo       BOOLEAN NOT NULL DEFAULT true,
  inicio      DATE NOT NULL DEFAULT CURRENT_DATE,
  termino     DATE,           -- NULL = sem data de término
  criado_por  TEXT NOT NULL,
  criado_em   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 3. TABELA: registros
-- Cada linha = um check-in de um usuário em um hábito num dia
-- ============================================================

CREATE TABLE registros (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habito_id  UUID NOT NULL REFERENCES habitos(id) ON DELETE CASCADE,
  usuario    TEXT NOT NULL,
  data       DATE NOT NULL DEFAULT CURRENT_DATE,
  pontos     INT  NOT NULL DEFAULT 1,
  criado_em  TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Garante que cada usuário marque apenas 1x por dia por hábito
  UNIQUE (habito_id, usuario, data)
);

-- ============================================================
-- 4. TABELA: historico_mensal
-- Fechamento automático de cada mês
-- ============================================================

CREATE TABLE historico_mensal (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mes               INT  NOT NULL,   -- 1-12
  ano               INT  NOT NULL,
  pontos_kawa       INT  NOT NULL DEFAULT 0,
  pontos_ela        INT  NOT NULL DEFAULT 0,
  registros_kawa    INT  NOT NULL DEFAULT 0,
  registros_ela     INT  NOT NULL DEFAULT 0,
  vencedor          TEXT,            -- NULL = empate
  diferenca_pontos  INT  NOT NULL DEFAULT 0,
  fechado_em        TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE (mes, ano)
);

-- ============================================================
-- 5. ÍNDICES para performance
-- ============================================================

CREATE INDEX idx_registros_habito    ON registros(habito_id);
CREATE INDEX idx_registros_usuario   ON registros(usuario);
CREATE INDEX idx_registros_data      ON registros(data);
CREATE INDEX idx_registros_mes       ON registros(DATE_TRUNC('month', data));
CREATE INDEX idx_habitos_ativo       ON habitos(ativo);

-- ============================================================
-- 6. VIEW: placar_mes_atual
-- Retorna pontuação do mês corrente (sem precisar calcular no frontend)
-- ============================================================

CREATE OR REPLACE VIEW placar_mes_atual AS
SELECT
  usuario,
  SUM(pontos)   AS pontos_mes,
  COUNT(*)      AS registros_mes
FROM registros
WHERE DATE_TRUNC('month', data) = DATE_TRUNC('month', CURRENT_DATE)
GROUP BY usuario;

-- ============================================================
-- 7. VIEW: sequencias_atuais
-- Calcula a sequência atual de dias consecutivos por hábito/usuário
-- ============================================================

CREATE OR REPLACE VIEW sequencias_atuais AS
WITH dias AS (
  SELECT
    r.habito_id,
    h.nome AS habito_nome,
    h.emoji,
    r.usuario,
    r.data,
    r.data - (ROW_NUMBER() OVER (
      PARTITION BY r.habito_id, r.usuario
      ORDER BY r.data
    ) * INTERVAL '1 day') AS grupo
  FROM registros r
  JOIN habitos h ON h.id = r.habito_id
),
sequencias AS (
  SELECT
    habito_id,
    habito_nome,
    emoji,
    usuario,
    COUNT(*) AS tamanho,
    MAX(data) AS ultimo_dia
  FROM dias
  GROUP BY habito_id, habito_nome, emoji, usuario, grupo
)
SELECT
  habito_id,
  habito_nome,
  emoji,
  usuario,
  tamanho,
  ultimo_dia,
  -- Só é "sequência atual" se o último dia foi hoje ou ontem
  tamanho FILTER (WHERE ultimo_dia >= CURRENT_DATE - 1) AS sequencia_atual
FROM sequencias
ORDER BY tamanho DESC;

-- ============================================================
-- 8. FUNÇÃO: marcar_registro
-- Insere check-in com idempotência (ignora duplicata)
-- ============================================================

CREATE OR REPLACE FUNCTION marcar_registro(
  p_habito_id UUID,
  p_usuario   TEXT,
  p_data      DATE DEFAULT CURRENT_DATE
)
RETURNS JSON AS $$
DECLARE
  v_habito  habitos%ROWTYPE;
  v_result  JSON;
BEGIN
  -- Busca o hábito para pegar a pontuação configurada
  SELECT * INTO v_habito FROM habitos WHERE id = p_habito_id;

  IF NOT FOUND THEN
    RETURN json_build_object('ok', false, 'erro', 'Hábito não encontrado');
  END IF;

  -- Insere ou ignora se já existir
  INSERT INTO registros (habito_id, usuario, data, pontos)
  VALUES (p_habito_id, p_usuario, p_data, v_habito.pontos)
  ON CONFLICT (habito_id, usuario, data) DO NOTHING;

  RETURN json_build_object('ok', true, 'pontos', v_habito.pontos);
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 9. FUNÇÃO: fechar_mes
-- Fecha o mês anterior e salva no histórico
-- Pode ser chamada manualmente ou via pg_cron no dia 1
-- ============================================================

CREATE OR REPLACE FUNCTION fechar_mes(
  p_mes INT DEFAULT EXTRACT(MONTH FROM CURRENT_DATE - INTERVAL '1 month')::INT,
  p_ano INT DEFAULT EXTRACT(YEAR  FROM CURRENT_DATE - INTERVAL '1 month')::INT
)
RETURNS JSON AS $$
DECLARE
  v_kawa_pts  INT;
  v_ela_pts   INT;
  v_kawa_reg  INT;
  v_ela_reg   INT;
  v_vencedor  TEXT;
  v_dif       INT;
BEGIN
  -- Soma pontos do mês
  SELECT
    COALESCE(SUM(pontos) FILTER (WHERE usuario = 'Kawã'), 0),
    COALESCE(SUM(pontos) FILTER (WHERE usuario = 'Rilary'), 0),
    COALESCE(COUNT(*)    FILTER (WHERE usuario = 'Kawã'), 0),
    COALESCE(COUNT(*)    FILTER (WHERE usuario = 'Rilary'), 0)
  INTO v_kawa_pts, v_ela_pts, v_kawa_reg, v_ela_reg
  FROM registros
  WHERE EXTRACT(MONTH FROM data) = p_mes
    AND EXTRACT(YEAR  FROM data) = p_ano;

  -- Define vencedor
  IF    v_kawa_pts > v_ela_pts THEN v_vencedor := 'Kawã';
  ELSIF v_ela_pts  > v_kawa_pts THEN v_vencedor := 'Rilary';
  ELSE  v_vencedor := NULL; -- empate
  END IF;

  v_dif := ABS(v_kawa_pts - v_ela_pts);

  -- Salva (ou atualiza) o histórico
  INSERT INTO historico_mensal
    (mes, ano, pontos_kawa, pontos_ela, registros_kawa, registros_ela, vencedor, diferenca_pontos)
  VALUES
    (p_mes, p_ano, v_kawa_pts, v_ela_pts, v_kawa_reg, v_ela_reg, v_vencedor, v_dif)
  ON CONFLICT (mes, ano) DO UPDATE SET
    pontos_kawa      = EXCLUDED.pontos_kawa,
    pontos_ela       = EXCLUDED.pontos_ela,
    registros_kawa   = EXCLUDED.registros_kawa,
    registros_ela    = EXCLUDED.registros_ela,
    vencedor         = EXCLUDED.vencedor,
    diferenca_pontos = EXCLUDED.diferenca_pontos,
    fechado_em       = now();

  RETURN json_build_object(
    'ok', true,
    'mes', p_mes, 'ano', p_ano,
    'pontos_kawa', v_kawa_pts, 'pontos_ela', v_ela_pts,
    'vencedor', v_vencedor
  );
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 10. HABILITAR REALTIME nas tabelas que precisam de sync
-- ============================================================

ALTER PUBLICATION supabase_realtime ADD TABLE registros;
ALTER PUBLICATION supabase_realtime ADD TABLE habitos;

-- ============================================================
-- 11. ROW LEVEL SECURITY (app público sem auth, apenas anon key)
-- Acesso total para anon (app é privativo e acessado com anon key)
-- ============================================================

ALTER TABLE habitos         ENABLE ROW LEVEL SECURITY;
ALTER TABLE registros       ENABLE ROW LEVEL SECURITY;
ALTER TABLE historico_mensal ENABLE ROW LEVEL SECURITY;

CREATE POLICY "acesso_total" ON habitos          FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "acesso_total" ON registros        FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "acesso_total" ON historico_mensal FOR ALL TO anon USING (true) WITH CHECK (true);

-- ============================================================
-- FIM DA MIGRAÇÃO
-- ============================================================
