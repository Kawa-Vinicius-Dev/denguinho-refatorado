import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [habitos,          setHabitos]          = useState([]);
  const [registros,        setRegistros]        = useState([]);
  const [historico,        setHistorico]        = useState([]);
  const [placarMes,        setPlacarMes]        = useState({ Kawã: 0, Rilary: 0 });
  const [carregando,       setCarregando]       = useState(true);

  // ─── Buscar hábitos ativos ───────────────────────────────────
  const buscarHabitos = useCallback(async () => {
    const { data, error } = await supabase
      .from('habitos')
      .select('*')
      .order('criado_em', { ascending: true });
    if (!error && data) setHabitos(data);
  }, []);

  // ─── Buscar registros do mês atual ──────────────────────────
  const buscarRegistrosMes = useCallback(async () => {
    const hoje    = new Date();
    const inicio  = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
      .toISOString().split('T')[0];
    const fim     = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0)
      .toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('registros')
      .select('*')
      .gte('data', inicio)
      .lte('data', fim)
      .order('data', { ascending: false });

    if (!error && data) {
      setRegistros(data);

      // Calcula placar do mês localmente
      const pts = { Kawã: 0, Rilary: 0 };
      data.forEach(r => {
        if (pts[r.usuario] !== undefined) pts[r.usuario] += r.pontos;
      });
      setPlacarMes(pts);
    }
  }, []);

  // ─── Buscar histórico mensal ──────────────────────────────────
  const buscarHistorico = useCallback(async () => {
    const { data, error } = await supabase
      .from('historico_mensal')
      .select('*')
      .order('ano', { ascending: false })
      .order('mes', { ascending: false });
    if (!error && data) setHistorico(data);
  }, []);

  // ─── Carregar tudo ────────────────────────────────────────────
  const carregarTudo = useCallback(async () => {
    setCarregando(true);
    await Promise.all([buscarHabitos(), buscarRegistrosMes(), buscarHistorico()]);
    setCarregando(false);
  }, [buscarHabitos, buscarRegistrosMes, buscarHistorico]);

  // ─── Marcar check-in ─────────────────────────────────────────
  const marcarHabito = useCallback(async (habitoId, usuario, data = null) => {
    const dataStr = data || new Date().toISOString().split('T')[0];

    // Verifica duplicata localmente antes de ir ao banco
    const jaExiste = registros.some(
      r => r.habito_id === habitoId && r.usuario === usuario && r.data === dataStr
    );
    if (jaExiste) return { ok: false, erro: 'Já registrado' };

    // Vibração tátil
    if (navigator.vibrate) navigator.vibrate(60);

    // Otimismo: atualiza o placar na tela imediatamente
    const habito = habitos.find(h => h.id === habitoId);
    const pts    = habito?.pontos ?? 1;

    const registroTemp = {
      id: 'temp-' + Date.now(),
      habito_id: habitoId,
      usuario,
      data: dataStr,
      pontos: pts,
      criado_em: new Date().toISOString(),
    };
    setRegistros(prev => [registroTemp, ...prev]);
    setPlacarMes(prev => ({ ...prev, [usuario]: (prev[usuario] ?? 0) + pts }));

    // Grava no banco via função SQL (idempotente)
    const { data: result, error } = await supabase.rpc('marcar_registro', {
      p_habito_id: habitoId,
      p_usuario:   usuario,
      p_data:      dataStr,
    });

    if (error) {
      // Reverte otimismo em caso de erro
      setRegistros(prev => prev.filter(r => r.id !== registroTemp.id));
      setPlacarMes(prev => ({ ...prev, [usuario]: (prev[usuario] ?? pts) - pts }));
      console.error('Erro ao marcar hábito:', error.message);
      return { ok: false, erro: error.message };
    }

    // Substitui o temp pelo dado real após re-fetch leve
    buscarRegistrosMes();
    return { ok: true };
  }, [registros, habitos, buscarRegistrosMes]);

  // ─── Criar hábito ─────────────────────────────────────────────
  const criarHabito = useCallback(async ({ nome, emoji, pontos, inicio, termino }) => {
    const usuario = localStorage.getItem('user_denguinho');
    const { data, error } = await supabase
      .from('habitos')
      .insert([{ nome, emoji, pontos, inicio, termino: termino || null, criado_por: usuario }])
      .select()
      .single();

    if (error) return { ok: false, erro: error.message };
    setHabitos(prev => [...prev, data]);
    return { ok: true, habito: data };
  }, []);

  // ─── Atualizar hábito ─────────────────────────────────────────
  const atualizarHabito = useCallback(async (id, campos) => {
    const { error } = await supabase
      .from('habitos')
      .update(campos)
      .eq('id', id);

    if (error) return { ok: false, erro: error.message };
    setHabitos(prev => prev.map(h => h.id === id ? { ...h, ...campos } : h));
    return { ok: true };
  }, []);

  // ─── Realtime subscription ────────────────────────────────────
  useEffect(() => {
    carregarTudo();

    const canal = supabase
      .channel('denguinho-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'registros' },
        () => buscarRegistrosMes())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'habitos' },
        () => buscarHabitos())
      .subscribe();

    return () => supabase.removeChannel(canal);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Helpers de acesso rápido ─────────────────────────────────

  /** Registros do dia de hoje */
  const registrosHoje = () => {
    const hoje = new Date().toISOString().split('T')[0];
    return registros.filter(r => r.data === hoje);
  };

  /** Verifica se usuário já marcou um hábito hoje */
  const jaMarcouHoje = (habitoId, usuario) => {
    const hoje = new Date().toISOString().split('T')[0];
    return registros.some(r => r.habito_id === habitoId && r.usuario === usuario && r.data === hoje);
  };

  /** Quantos dias consecutivos o usuário fez um hábito */
  const sequenciaAtual = (habitoId, usuario) => {
    const dias = registros
      .filter(r => r.habito_id === habitoId && r.usuario === usuario)
      .map(r => r.data)
      .sort()
      .reverse();

    if (!dias.length) return 0;

    const hoje = new Date();
    let seq   = 0;
    let check = new Date(hoje);

    for (const dia of dias) {
      const d = new Date(dia + 'T00:00:00');
      // Zera horas para comparar só datas
      check.setHours(0, 0, 0, 0);
      d.setHours(0, 0, 0, 0);

      if (d.getTime() === check.getTime()) {
        seq++;
        check.setDate(check.getDate() - 1);
      } else if (seq === 0 && d.getTime() === (check.getTime() - 86400000)) {
        // Permite que a sequência comece ontem (ainda não marcou hoje)
        seq++;
        check.setDate(check.getDate() - 1);
      } else {
        break;
      }
    }
    return seq;
  };

  return (
    <AppContext.Provider value={{
      // Estado
      habitos,
      registros,
      historico,
      placarMes,
      carregando,
      // Ações
      marcarHabito,
      criarHabito,
      atualizarHabito,
      carregarTudo,
      // Helpers
      registrosHoje,
      jaMarcouHoje,
      sequenciaAtual,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
};
