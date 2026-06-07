import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

function HabitoCardComponent({ habito, usuario, darkMode }) {
  const { marcarHabito, jaMarcouHoje, sequenciaAtual, registros } = useApp();
  const [carregando,    setCarregando]    = useState(false);
  const [feedback,      setFeedback]      = useState('');   // '' | 'ok' | 'erro'
  const [mostrarGrade,  setMostrarGrade]  = useState(false);
  const [confirmando,   setConfirmando]   = useState(null); // data string | null

  const fez        = jaMarcouHoje(habito.id, usuario);
  const seq        = sequenciaAtual(habito.id, usuario);

  // Dias do mês que o usuário registrou neste hábito
  const diasFeitos = registros
    .filter(r => r.habito_id === habito.id && r.usuario === usuario)
    .map(r => r.data); // 'YYYY-MM-DD'

  const hoje      = new Date();
  const hojeStr   = hoje.toISOString().split('T')[0];
  const diaHoje   = hoje.getDate();

  // Grade: dias do mês atual
  const diasMes = Array.from(
    { length: new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate() },
    (_, i) => {
      const d = new Date(hoje.getFullYear(), hoje.getMonth(), i + 1);
      return d.toISOString().split('T')[0];
    }
  );

  const executarCheckin = async (dataStr) => {
    if (carregando) return;
    setCarregando(true);
    const resultado = await marcarHabito(habito.id, usuario, dataStr);
    if (resultado.ok) {
      setFeedback('ok');
      setTimeout(() => setFeedback(''), 1500);
    } else {
      setFeedback('erro');
      setTimeout(() => setFeedback(''), 1500);
    }
    setCarregando(false);
    setConfirmando(null);
    setMostrarGrade(false);
  };

  const handleCliqueDia = (dataStr) => {
    const diaNum = parseInt(dataStr.split('-')[2]);
    if (diaNum > diaHoje) return; // Não pode marcar futuro
    if (diasFeitos.includes(dataStr)) return; // Já marcado
    if (dataStr === hojeStr) {
      executarCheckin(dataStr);
    } else {
      setConfirmando(dataStr); // Pede confirmação para dias passados
    }
  };

  const formatarDataConfirmacao = (dataStr) => {
    if (!dataStr) return '';
    const [, , dd] = dataStr.split('-');
    return `DIA ${parseInt(dd)}`;
  };

  const dk = darkMode;

  return (
    <div className={`p-7 rounded-[3rem] border transition-all duration-300 relative ${
      dk ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-100 shadow-xl shadow-slate-100/40'
    }`}>

      {/* Modal confirmação dia passado */}
      {confirmando && (
        <div
          onClick={() => setConfirmando(null)}
          className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md"
        >
          <div
            onClick={e => e.stopPropagation()}
            className={`${dk ? 'bg-slate-900 border border-slate-800' : 'bg-white'} rounded-[3rem] p-10 w-full max-w-[320px] shadow-2xl text-center flex flex-col items-center`}
          >
            <p className="text-4xl mb-4">{habito.emoji}</p>
            <h4 className={`text-xl font-black uppercase tracking-tight mb-2 ${dk ? 'text-white' : 'text-slate-900'}`}>
              Marcar retroativo?
            </h4>
            <p className={`text-[11px] font-black uppercase tracking-widest mb-8 ${dk ? 'text-slate-400' : 'text-slate-500'}`}>
              {habito.nome} · {formatarDataConfirmacao(confirmando)}
            </p>
            <div className="flex flex-col gap-3 w-full">
              <button
                onClick={() => executarCheckin(confirmando)}
                className={`w-full py-5 rounded-[1.5rem] font-black text-[11px] uppercase tracking-[0.2em] transition-all active:scale-95 ${
                  dk ? 'bg-white text-slate-950' : 'bg-slate-950 text-white'
                }`}
              >
                Confirmar
              </button>
              <button
                onClick={() => setConfirmando(null)}
                className="w-full py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 active:opacity-60"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cabeçalho */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">{habito.emoji}</span>
            <div>
              <h3 className={`text-xl font-black uppercase tracking-tight leading-none ${dk ? 'text-white' : 'text-slate-900'}`}>
                {habito.nome}
              </h3>
              <p className={`text-[10px] font-black uppercase tracking-widest mt-0.5 ${dk ? 'text-slate-600' : 'text-slate-400'}`}>
                {habito.pontos} pt{habito.pontos !== 1 ? 's' : ''} por marcação
              </p>
            </div>
          </div>
        </div>

        {/* Botão grade */}
        <button
          onClick={() => setMostrarGrade(g => !g)}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90 ${
            mostrarGrade
              ? 'bg-rose-500 text-white'
              : dk ? 'bg-slate-900 text-slate-500' : 'bg-slate-50 text-slate-400'
          }`}
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
            <rect x="3" y="3" width="4" height="4" rx="1" />
            <rect x="10" y="3" width="4" height="4" rx="1" />
            <rect x="17" y="3" width="4" height="4" rx="1" />
            <rect x="3" y="10" width="4" height="4" rx="1" />
            <rect x="10" y="10" width="4" height="4" rx="1" />
            <rect x="17" y="10" width="4" height="4" rx="1" />
            <rect x="3" y="17" width="4" height="4" rx="1" />
            <rect x="10" y="17" width="4" height="4" rx="1" />
            <rect x="17" y="17" width="4" height="4" rx="1" />
          </svg>
        </button>
      </div>

      {/* Sequência */}
      {seq > 0 && !mostrarGrade && (
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4 ${
          dk ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-amber-50 border border-amber-100'
        }`}>
          <span className="text-sm">🔥</span>
          <span className={`text-[10px] font-black uppercase tracking-widest ${dk ? 'text-amber-400' : 'text-amber-600'}`}>
            {seq} dia{seq !== 1 ? 's' : ''} seguido{seq !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* Grade de dias */}
      {mostrarGrade && (
        <div className="grid grid-cols-7 gap-1.5 mb-5 animate-in fade-in duration-200">
          {diasMes.map(dataStr => {
            const diaNum    = parseInt(dataStr.split('-')[2]);
            const feito     = diasFeitos.includes(dataStr);
            const ehHoje    = dataStr === hojeStr;
            const futuro    = diaNum > diaHoje;

            return (
              <button
                key={dataStr}
                onClick={() => handleCliqueDia(dataStr)}
                disabled={futuro || feito}
                className={`aspect-square rounded-xl text-[11px] font-black transition-all active:scale-90 ${
                  feito
                    ? 'bg-emerald-500 text-white'
                    : ehHoje
                    ? 'border-2 border-rose-500 text-rose-500'
                    : futuro
                    ? (dk ? 'opacity-10 bg-slate-800' : 'opacity-10 bg-slate-100')
                    : (dk ? 'bg-slate-900 text-slate-500' : 'bg-slate-50 text-slate-400')
                }`}
              >
                {diaNum}
              </button>
            );
          })}
        </div>
      )}

      {/* Botão principal de check-in */}
      {!mostrarGrade && (
        <button
          onClick={() => !fez && executarCheckin(hojeStr)}
          disabled={fez || carregando}
          className={`w-full py-5 rounded-[1.5rem] font-black text-[11px] uppercase tracking-[0.3em] transition-all select-none ${
            feedback === 'ok'
              ? 'bg-emerald-500 text-white scale-[0.98]'
              : fez
              ? (dk ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-500')
              : carregando
              ? (dk ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400')
              : (dk ? 'bg-white text-slate-950 active:scale-95' : 'bg-slate-950 text-white active:scale-95 shadow-xl shadow-slate-900/20')
          }`}
        >
          {carregando ? 'Salvando...' : fez ? 'Feito hoje ✓' : 'Check In'}
        </button>
      )}
    </div>
  );
}

export const HabitoCard = React.memo(HabitoCardComponent);
