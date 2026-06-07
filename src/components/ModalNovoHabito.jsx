import { useState } from 'react';
import { useApp } from '../context/AppContext';

const EMOJIS = ['💪', '📚', '🎯', '💧', '😴', '🥗', '🧘', '🏃', '✍️', '🎵', '💻', '❤️'];

export default function ModalNovoHabito({ onFechar, darkMode }) {
  const { criarHabito } = useApp();
  const [nome,    setNome]    = useState('');
  const [emoji,   setEmoji]   = useState('🎯');
  const [pontos,  setPontos]  = useState(1);
  const [inicio,  setInicio]  = useState(new Date().toISOString().split('T')[0]);
  const [termino, setTermino] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro,    setErro]    = useState('');

  const salvar = async () => {
    if (!nome.trim()) { setErro('Dá um nome pro hábito!'); return; }
    setSalvando(true);
    const resultado = await criarHabito({ nome: nome.trim(), emoji, pontos, inicio, termino });
    setSalvando(false);
    if (resultado.ok) {
      onFechar();
    } else {
      setErro('Erro ao salvar. Tente novamente.');
    }
  };

  const dk = darkMode;

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-[100] flex items-end justify-center animate-in fade-in duration-300">
      <div onClick={onFechar} className="absolute inset-0" />

      <div className={`relative w-full max-w-md rounded-t-[3rem] p-8 pb-10 shadow-2xl animate-in slide-in-from-bottom-full duration-400 ${
        dk ? 'bg-slate-900' : 'bg-white'
      }`}>
        {/* Handle */}
        <div className={`w-14 h-1.5 rounded-full mx-auto mb-8 ${dk ? 'bg-slate-800' : 'bg-slate-200'}`} />

        <h2 className={`text-3xl font-[1000] italic uppercase tracking-tighter mb-8 ${dk ? 'text-white' : 'text-slate-900'}`}>
          Novo Hábito<span className="text-rose-500">.</span>
        </h2>

        {/* Seleção de emoji */}
        <div className="flex gap-3 overflow-x-auto pb-2 mb-6 -mx-1 px-1" style={{ scrollbarWidth: 'none' }}>
          {EMOJIS.map(e => (
            <button
              key={e}
              onClick={() => setEmoji(e)}
              className={`flex-shrink-0 w-12 h-12 rounded-2xl text-2xl flex items-center justify-center transition-all active:scale-90 ${
                emoji === e
                  ? 'bg-rose-500 scale-110'
                  : dk ? 'bg-slate-800' : 'bg-slate-50'
              }`}
            >
              {e}
            </button>
          ))}
        </div>

        {/* Nome */}
        <input
          className={`w-full p-5 rounded-2xl outline-none font-bold text-lg border-2 focus:border-rose-500 transition-all mb-4 ${
            dk ? 'bg-slate-950 border-slate-800 text-white placeholder:text-slate-700'
               : 'bg-slate-50 border-slate-100 text-slate-900 placeholder:text-slate-300'
          }`}
          placeholder="Nome do hábito"
          value={nome}
          onChange={e => setNome(e.target.value)}
          autoFocus
        />

        {/* Pontos por marcação */}
        <div className={`flex items-center justify-between p-5 rounded-2xl border-2 mb-4 ${
          dk ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'
        }`}>
          <span className={`text-[11px] font-black uppercase tracking-widest ${dk ? 'text-slate-400' : 'text-slate-500'}`}>
            Pontos por marcação
          </span>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setPontos(p => Math.max(1, p - 1))}
              className={`w-9 h-9 rounded-full font-black text-lg flex items-center justify-center transition-all active:scale-90 ${
                dk ? 'bg-slate-800 text-white' : 'bg-white text-slate-900 shadow-sm'
              }`}
            >−</button>
            <span className={`text-2xl font-[1000] w-8 text-center ${dk ? 'text-white' : 'text-slate-900'}`}>
              {pontos}
            </span>
            <button
              onClick={() => setPontos(p => Math.min(10, p + 1))}
              className="w-9 h-9 rounded-full bg-rose-500 text-white font-black text-lg flex items-center justify-center transition-all active:scale-90"
            >+</button>
          </div>
        </div>

        {/* Data início */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div>
            <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ml-1 ${dk ? 'text-slate-500' : 'text-slate-400'}`}>
              Início
            </p>
            <input
              type="date"
              value={inicio}
              onChange={e => setInicio(e.target.value)}
              className={`w-full p-4 rounded-2xl outline-none font-bold text-sm border-2 focus:border-rose-500 transition-all ${
                dk ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'
              }`}
            />
          </div>
          <div>
            <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ml-1 ${dk ? 'text-slate-500' : 'text-slate-400'}`}>
              Término (opcional)
            </p>
            <input
              type="date"
              value={termino}
              onChange={e => setTermino(e.target.value)}
              className={`w-full p-4 rounded-2xl outline-none font-bold text-sm border-2 focus:border-rose-500 transition-all ${
                dk ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'
              }`}
            />
          </div>
        </div>

        {erro && (
          <p className="text-rose-500 text-[11px] font-black uppercase tracking-widest mb-4 text-center animate-pulse">
            {erro}
          </p>
        )}

        {/* Ações */}
        <div className="flex gap-4">
          <button
            onClick={onFechar}
            className="flex-1 py-5 font-black text-[11px] text-slate-400 uppercase tracking-[0.2em] active:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={salvar}
            disabled={salvando}
            className="flex-[2.5] py-5 bg-rose-500 text-white rounded-[1.5rem] font-black text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-rose-500/40 active:scale-95 transition-all"
          >
            {salvando ? 'Salvando...' : 'Criar Hábito'}
          </button>
        </div>
      </div>
    </div>
  );
}
