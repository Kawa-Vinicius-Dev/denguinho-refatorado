import { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { HabitoCard }         from './components/HabitoCard';
import TelaLogin              from './components/TelaLogin';
import ModalNovoHabito        from './components/ModalNovoHabito';
import TelaHistorico          from './components/TelaHistorico';
import TelaEstatisticas       from './components/TelaEstatisticas';

// ─── Conteúdo principal (após login) ────────────────────────────
function MainContent() {
  const { habitos, placarMes, registros, carregando } = useApp();

  const [usuario,     setUsuario]     = useState(() => localStorage.getItem('user_denguinho') || null);
  const [aba,         setAba]         = useState('hoje');   // 'hoje' | 'historico' | 'stats'
  const [darkMode,    setDarkMode]    = useState(() => localStorage.getItem('dark_denguinho') === '1');
  const [showModal,   setShowModal]   = useState(false);

  useEffect(() => {
    localStorage.setItem('dark_denguinho', darkMode ? '1' : '0');
  }, [darkMode]);

  const fazerLogin  = (nome) => { localStorage.setItem('user_denguinho', nome); setUsuario(nome); };
  const fazerLogout = ()     => { localStorage.removeItem('user_denguinho');     setUsuario(null); };

  if (!usuario) {
    return (
      <TelaLogin
        onLogin={fazerLogin}
        darkMode={darkMode}
        toggleDark={() => setDarkMode(d => !d)}
      />
    );
  }

  const dk = darkMode;

  // Hábitos ativos para exibição
  const habitosAtivos   = habitos.filter(h => h.ativo);
  const habitosInativos = habitos.filter(h => !h.ativo);

  // Placar e mensagem motivacional
  const pts     = placarMes;
  const ptsK    = pts['Kawã']   || 0;
  const ptsR    = pts['Rilary'] || 0;
  const getMensagem = () => {
    if (ptsK === 0 && ptsR === 0) return 'BORAAAAA!!!';
    if (ptsK === ptsR)             return 'EMPATE TÉCNICO!';
    if (ptsK > ptsR)               return 'FALA DELEEE, ACORDA RILARY! 🔥';
    return 'O COMANDO É DA MAIORAL! 👑';
  };

  // Últimas atividades (últimos 5 registros)
  const ultimasAtividades = [...registros]
    .sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em))
    .slice(0, 5);

  const nomeHabito = (id) => habitos.find(h => h.id === id)?.nome || '...';
  const emojiHabito = (id) => habitos.find(h => h.id === id)?.emoji || '🎯';

  const formatarDataRelativa = (dataStr) => {
    const hoje    = new Date().toISOString().split('T')[0];
    const ontem   = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (dataStr === hoje)  return 'hoje';
    if (dataStr === ontem) return 'ontem';
    const [, m, d] = dataStr.split('-');
    return `${d}/${m}`;
  };

  return (
    <div className={`min-h-[100dvh] pb-32 font-sans transition-colors duration-500 ${
      dk ? 'bg-slate-950 text-white' : 'bg-[#F8FAFC] text-slate-900'
    }`}>

      {/* ── Header ── */}
      <header className={`max-w-md mx-auto flex justify-between items-center px-6 py-5 sticky top-0 z-50 backdrop-blur-xl border-b transition-colors ${
        dk ? 'bg-slate-950/80 border-slate-900' : 'bg-[#F8FAFC]/80 border-slate-100'
      }`}>
        <h1 className="text-2xl font-[1000] italic tracking-tighter uppercase select-none">
          DENGUINHO<span className="text-rose-500">.</span>
        </h1>
        <div className="flex items-center gap-3">
          <button onClick={() => setDarkMode(d => !d)} className="text-xl active:scale-75 transition-all duration-300">
            {dk ? '☀️' : '🌙'}
          </button>
          <div className={`flex items-center gap-2 pl-3 pr-1 py-1 rounded-full border ${
            dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'
          }`}>
            <span className="text-[10px] font-black uppercase text-rose-500 tracking-tight">{usuario}</span>
            <button
              onClick={fazerLogout}
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center active:scale-75 transition-all"
            >
              <span className="text-slate-600 text-xl font-black relative -top-[1px]">←</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 mt-6">

        {/* ── Placar do mês ── */}
        <section className="grid grid-cols-2 gap-4 mb-4">
          {[{ nome: 'Kawã', pts: ptsK }, { nome: 'Rilary', pts: ptsR }].map(({ nome, pts: p }) => (
            <div key={nome} className={`p-5 rounded-[2.2rem] border transition-all ${
              dk ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-50 shadow-xl shadow-slate-200/30'
            }`}>
              <p className="text-[9px] font-black uppercase text-slate-400 mb-1 tracking-[0.2em] text-center">{nome}</p>
              <p className="text-4xl font-[1000] text-rose-500 text-center leading-none">{p}</p>
              <p className={`text-[9px] font-bold text-center mt-1 tracking-widest ${dk ? 'text-slate-700' : 'text-slate-300'}`}>
                pts este mês
              </p>
            </div>
          ))}
        </section>

        {/* Mensagem motivacional */}
        <p className="text-center text-[10px] font-bold italic text-slate-400 uppercase tracking-widest mb-8 animate-pulse">
          {getMensagem()}
        </p>

        {/* ── Navegação por abas ── */}
        <nav className={`flex p-1.5 rounded-[1.5rem] mb-8 sticky top-[76px] z-40 backdrop-blur-md shadow-sm border ${
          dk ? 'bg-slate-900/60 border-slate-800' : 'bg-white/80 border-slate-100'
        }`}>
          {[
            { id: 'hoje',      label: 'Hábitos' },
            { id: 'historico', label: 'Histórico' },
            { id: 'stats',     label: 'Stats' },
          ].map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setAba(id)}
              className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95 ${
                aba === id
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                  : 'text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* ── ABA: Hábitos ── */}
        {aba === 'hoje' && (
          <main>
            {carregando && (
              <div className="py-20 flex flex-col items-center justify-center opacity-30">
                <div className="w-8 h-8 rounded-full border-4 border-rose-500 border-t-transparent animate-spin" />
              </div>
            )}

            {!carregando && habitosAtivos.length === 0 && (
              <div className="py-20 flex flex-col items-center justify-center opacity-30 select-none">
                <span className="text-5xl mb-4">🌱</span>
                <p className="text-[11px] uppercase font-black tracking-[0.3em] text-center">Nenhum hábito ainda</p>
                <p className="text-[10px] font-bold tracking-widest mt-1 opacity-60">clique + para começar!</p>
              </div>
            )}

            <div className="space-y-5">
              {habitosAtivos.map(h => (
                <HabitoCard key={h.id} habito={h} usuario={usuario} darkMode={dk} />
              ))}
            </div>

            {/* Últimas atividades */}
            {ultimasAtividades.length > 0 && (
              <div className="mt-10">
                <p className={`text-[9px] font-black uppercase tracking-[0.3em] mb-4 px-1 ${dk ? 'text-slate-600' : 'text-slate-400'}`}>
                  Últimas atividades
                </p>
                <div className="space-y-2">
                  {ultimasAtividades.map(r => (
                    <div key={r.id} className={`flex items-center gap-3 p-4 rounded-2xl border ${
                      dk ? 'bg-slate-900/30 border-slate-800' : 'bg-white border-slate-50'
                    }`}>
                      <span className="text-xl">{emojiHabito(r.habito_id)}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-[12px] font-black uppercase tracking-tight truncate ${dk ? 'text-slate-300' : 'text-slate-800'}`}>
                          {nomeHabito(r.habito_id)}
                        </p>
                        <p className={`text-[10px] font-bold ${dk ? 'text-slate-600' : 'text-slate-400'}`}>
                          {r.usuario} · {formatarDataRelativa(r.data)}
                        </p>
                      </div>
                      <span className="text-[11px] font-black text-rose-500">+{r.pontos}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Hábitos inativos (colapsados) */}
            {habitosInativos.length > 0 && (
              <div className="mt-10">
                <p className={`text-[9px] font-black uppercase tracking-[0.3em] mb-4 px-1 ${dk ? 'text-slate-700' : 'text-slate-300'}`}>
                  Inativos ({habitosInativos.length})
                </p>
                <div className="space-y-2">
                  {habitosInativos.map(h => (
                    <div key={h.id} className={`flex items-center gap-3 p-4 rounded-2xl opacity-40 ${
                      dk ? 'bg-slate-900/30 border border-slate-800' : 'bg-white border border-slate-50'
                    }`}>
                      <span className="text-xl grayscale">{h.emoji}</span>
                      <p className={`text-[12px] font-black uppercase tracking-tight ${dk ? 'text-slate-500' : 'text-slate-400'}`}>
                        {h.nome}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        )}

        {/* ── ABA: Histórico ── */}
        {aba === 'historico' && <TelaHistorico darkMode={dk} />}

        {/* ── ABA: Estatísticas ── */}
        {aba === 'stats' && <TelaEstatisticas usuario={usuario} darkMode={dk} />}
      </div>

      {/* ── FAB: Novo Hábito ── */}
      {aba === 'hoje' && (
        <div className="fixed bottom-8 right-6 z-40">
          <button
            onClick={() => setShowModal(true)}
            className={`w-16 h-16 rounded-[1.5rem] shadow-2xl flex items-center justify-center transition-all active:scale-90 active:rotate-45 border-b-4 ${
              dk
                ? 'bg-rose-500 border-rose-700 shadow-rose-500/30'
                : 'bg-slate-900 border-slate-950 shadow-slate-900/30'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-none stroke-white stroke-[4] stroke-linecap-round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>
      )}

      {/* ── Modal novo hábito ── */}
      {showModal && (
        <ModalNovoHabito onFechar={() => setShowModal(false)} darkMode={dk} />
      )}
    </div>
  );
}

// ─── Root ────────────────────────────────────────────────────────
export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
