import { useApp } from '../context/AppContext';

export default function TelaEstatisticas({ usuario, darkMode }) {
  const { registros, habitos, historico } = useApp();
  const dk = darkMode;

  const hoje     = new Date();
  const mesAtual = hoje.getMonth();
  const anoAtual = hoje.getFullYear();

  // Registros do usuário
  const meusRegistros = registros.filter(r => r.usuario === usuario);

  // Melhor mês (mais pontos)
  const melhorMes = historico.reduce((best, h) => {
    const pts = usuario === 'Kawã' ? h.pontos_kawa : h.pontos_ela;
    const bpts = usuario === 'Kawã' ? (best?.pontos_kawa ?? 0) : (best?.pontos_ela ?? 0);
    return pts > bpts ? h : best;
  }, null);

  // Meses vencidos
  const mesesVencidos = historico.filter(h => h.vencedor === usuario).length;
  const mesesPerdidos = historico.filter(h => h.vencedor && h.vencedor !== usuario).length;
  const taxaVitoria   = historico.length > 0
    ? Math.round((mesesVencidos / historico.length) * 100)
    : 0;

  // Total histórico de pontos
  const totalPts = historico.reduce((acc, h) => {
    return acc + (usuario === 'Kawã' ? h.pontos_kawa : h.pontos_ela);
  }, 0);

  // Hábito com mais marcações do usuário
  const rankingHabitos = habitos.map(h => ({
    ...h,
    marcacoes: meusRegistros.filter(r => r.habito_id === h.id).length,
  })).sort((a, b) => b.marcacoes - a.marcacoes);

  const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

  const Stat = ({ label, valor, sub, accent }) => (
    <div className={`p-5 rounded-[2rem] border ${
      dk ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-50 shadow-lg shadow-slate-100/40'
    }`}>
      <p className={`text-[9px] font-black uppercase tracking-[0.2em] mb-1 ${dk ? 'text-slate-500' : 'text-slate-400'}`}>
        {label}
      </p>
      <p className={`text-3xl font-[1000] leading-none ${accent ? 'text-rose-500' : dk ? 'text-white' : 'text-slate-900'}`}>
        {valor}
      </p>
      {sub && (
        <p className={`text-[10px] font-bold mt-1 ${dk ? 'text-slate-600' : 'text-slate-400'}`}>{sub}</p>
      )}
    </div>
  );

  return (
    <div className="space-y-4 pb-4">
      <p className={`text-[9px] font-black uppercase tracking-[0.3em] px-1 ${dk ? 'text-slate-500' : 'text-slate-400'}`}>
        Estatísticas de {usuario}
      </p>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Meses vencidos" valor={mesesVencidos} accent />
        <Stat label="Meses perdidos" valor={mesesPerdidos} />
        <Stat label="Taxa de vitória" valor={`${taxaVitoria}%`} accent />
        <Stat label="Total de pontos" valor={totalPts} sub="histórico" />
      </div>

      {melhorMes && (
        <div className={`p-5 rounded-[2rem] border ${dk ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-50 shadow-lg shadow-slate-100/40'}`}>
          <p className={`text-[9px] font-black uppercase tracking-[0.2em] mb-2 ${dk ? 'text-slate-500' : 'text-slate-400'}`}>
            Melhor mês
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className={`text-xl font-[1000] ${dk ? 'text-white' : 'text-slate-900'}`}>
                {MESES[melhorMes.mes - 1]} {melhorMes.ano}
              </p>
              <p className={`text-[10px] font-bold mt-0.5 ${dk ? 'text-slate-500' : 'text-slate-400'}`}>
                {usuario === 'Kawã' ? melhorMes.registros_kawa : melhorMes.registros_ela} marcações
              </p>
            </div>
            <p className="text-3xl font-[1000] text-rose-500">
              {usuario === 'Kawã' ? melhorMes.pontos_kawa : melhorMes.pontos_ela}
              <span className={`text-sm font-bold ${dk ? 'text-slate-500' : 'text-slate-400'}`}> pts</span>
            </p>
          </div>
        </div>
      )}

      {/* Ranking de hábitos */}
      {rankingHabitos.length > 0 && (
        <div className={`p-5 rounded-[2rem] border ${dk ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-50 shadow-lg shadow-slate-100/40'}`}>
          <p className={`text-[9px] font-black uppercase tracking-[0.2em] mb-4 ${dk ? 'text-slate-500' : 'text-slate-400'}`}>
            Hábitos mais cumpridos
          </p>
          <div className="space-y-3">
            {rankingHabitos.slice(0, 5).map((h, i) => (
              <div key={h.id} className="flex items-center gap-3">
                <span className={`text-[11px] font-black w-4 text-center ${dk ? 'text-slate-600' : 'text-slate-300'}`}>
                  {i + 1}
                </span>
                <span className="text-lg">{h.emoji}</span>
                <p className={`flex-1 text-[12px] font-black uppercase tracking-tight ${dk ? 'text-slate-300' : 'text-slate-700'}`}>
                  {h.nome}
                </p>
                <div className="flex items-center gap-1">
                  <div
                    className="h-1.5 rounded-full bg-rose-500"
                    style={{ width: `${Math.max(8, (h.marcacoes / (rankingHabitos[0]?.marcacoes || 1)) * 60)}px` }}
                  />
                  <span className={`text-[11px] font-black ${dk ? 'text-slate-400' : 'text-slate-500'}`}>
                    {h.marcacoes}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
