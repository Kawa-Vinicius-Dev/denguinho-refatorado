import { useApp } from '../context/AppContext';

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

export default function TelaHistorico({ darkMode }) {
  const { historico } = useApp();
  const dk = darkMode;

  const totalKawa   = historico.filter(h => h.vencedor === 'Kawã').length;
  const totalRilary = historico.filter(h => h.vencedor === 'Rilary').length;
  const totalEmpate = historico.filter(h => !h.vencedor).length;

  if (historico.length === 0) {
    return (
      <div className="py-24 flex flex-col items-center justify-center opacity-30 select-none">
        <span className="text-5xl mb-4">🏆</span>
        <p className="text-[11px] font-black uppercase tracking-[0.3em]">Histórico vazio</p>
        <p className="text-[10px] font-bold uppercase tracking-widest mt-1 opacity-60">o primeiro mês está chegando!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-4">
      {/* Resumo de vitórias */}
      <div className={`p-6 rounded-[2.5rem] border ${dk ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-50 shadow-xl shadow-slate-100/30'}`}>
        <p className={`text-[9px] font-black uppercase tracking-[0.3em] mb-5 ${dk ? 'text-slate-500' : 'text-slate-400'}`}>
          Placar Histórico
        </p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Kawã', valor: totalKawa, cor: 'text-rose-500' },
            { label: 'Empates', valor: totalEmpate, cor: dk ? 'text-slate-400' : 'text-slate-500' },
            { label: 'Rilary', valor: totalRilary, cor: 'text-rose-500' },
          ].map(({ label, valor, cor }) => (
            <div key={label} className="text-center">
              <p className={`text-3xl font-[1000] leading-none ${cor}`}>{valor}</p>
              <p className={`text-[9px] font-black uppercase tracking-widest mt-1 ${dk ? 'text-slate-600' : 'text-slate-400'}`}>
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Lista de meses */}
      {historico.map(mes => {
        const vencedorKawa   = mes.vencedor === 'Kawã';
        const vencedorRilary = mes.vencedor === 'Rilary';
        const empate         = !mes.vencedor;

        return (
          <div
            key={`${mes.ano}-${mes.mes}`}
            className={`p-6 rounded-[2.5rem] border transition-all ${
              dk ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-50 shadow-xl shadow-slate-100/30'
            }`}
          >
            {/* Cabeçalho do mês */}
            <div className="flex items-center justify-between mb-4">
              <p className={`text-lg font-[1000] uppercase tracking-tight ${dk ? 'text-white' : 'text-slate-900'}`}>
                {MESES[mes.mes - 1]} {mes.ano}
              </p>
              <div className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                empate
                  ? (dk ? 'bg-slate-800 text-slate-400' : 'bg-slate-50 text-slate-400')
                  : 'bg-rose-500/10 text-rose-500'
              }`}>
                {empate ? 'Empate' : `🏆 ${mes.vencedor}`}
              </div>
            </div>

            {/* Pontuação */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { nome: 'Kawã', pts: mes.pontos_kawa, reg: mes.registros_kawa, ganhou: vencedorKawa },
                { nome: 'Rilary', pts: mes.pontos_ela, reg: mes.registros_ela, ganhou: vencedorRilary },
              ].map(({ nome, pts, reg, ganhou }) => (
                <div
                  key={nome}
                  className={`p-4 rounded-[1.5rem] border ${
                    ganhou
                      ? 'border-rose-500/30 bg-rose-500/5'
                      : dk ? 'border-slate-800 bg-slate-900/30' : 'border-slate-50 bg-slate-50/50'
                  }`}
                >
                  <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${dk ? 'text-slate-500' : 'text-slate-400'}`}>
                    {nome}
                  </p>
                  <p className={`text-2xl font-[1000] leading-none ${ganhou ? 'text-rose-500' : dk ? 'text-slate-300' : 'text-slate-700'}`}>
                    {pts}
                    <span className={`text-[10px] font-bold ml-1 ${dk ? 'text-slate-600' : 'text-slate-400'}`}>pts</span>
                  </p>
                  <p className={`text-[10px] font-bold mt-1 ${dk ? 'text-slate-600' : 'text-slate-400'}`}>
                    {reg} marcações
                  </p>
                </div>
              ))}
            </div>

            {!empate && (
              <p className={`text-center text-[10px] font-black uppercase tracking-widest mt-3 ${dk ? 'text-slate-600' : 'text-slate-300'}`}>
                Diferença: {mes.diferenca_pontos} pontos
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
