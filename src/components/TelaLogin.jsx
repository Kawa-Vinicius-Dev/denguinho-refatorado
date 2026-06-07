export default function TelaLogin({ onLogin, darkMode, toggleDark }) {
  return (
    <div className={`h-[100dvh] flex flex-col items-center justify-center p-8 transition-colors duration-500 ${darkMode ? 'bg-slate-950 text-white' : 'bg-[#F8FAFC]'}`}>
      <div className="animate-in fade-in zoom-in-95 duration-500 flex flex-col items-center w-full max-w-sm">

        <h1 className="text-6xl font-[1000] italic mb-1 tracking-tighter text-center uppercase select-none">
          DENGUINHO<span className="text-rose-500">.</span>
        </h1>
        <p className="text-slate-400 text-[9px] font-black uppercase tracking-[0.4em] mb-16 opacity-60">
          Privativo & Exclusivo
        </p>

        <div className="w-full space-y-4">
          {['Kawã', 'Rilary'].map(nome => (
            <button
              key={nome}
              onClick={() => onLogin(nome)}
              className={`w-full py-8 rounded-[2.2rem] transition-all duration-300 text-3xl font-black uppercase active:scale-90 shadow-2xl ${
                darkMode
                  ? 'bg-slate-900 text-white shadow-black/40'
                  : 'bg-white text-slate-800 shadow-slate-200/60'
              }`}
            >
              {nome}
            </button>
          ))}
        </div>

        <button
          onClick={toggleDark}
          className="mt-16 text-4xl hover:scale-110 active:scale-75 transition-all p-4 duration-500 select-none"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>
    </div>
  );
}
