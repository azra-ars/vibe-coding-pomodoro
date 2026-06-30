import { useState, useEffect, useRef, useCallback } from "react";

type Mode = "work" | "short" | "long";

const MODES: Record<Mode, { label: string; minutes: number; color: string; ring: string }> = {
  work: { label: "Odaklanma", minutes: 25, color: "from-rose-500 to-orange-400", ring: "stroke-rose-400" },
  short: { label: "Kısa Mola", minutes: 5, color: "from-emerald-500 to-teal-400", ring: "stroke-emerald-400" },
  long: { label: "Uzun Mola", minutes: 15, color: "from-sky-500 to-indigo-400", ring: "stroke-sky-400" },
};

export default function App() {
  const [mode, setMode] = useState<Mode>("work");
  const [secondsLeft, setSecondsLeft] = useState(MODES.work.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const intervalRef = useRef<number | null>(null);

  const totalSeconds = MODES[mode].minutes * 60;

  // Mod değiştiğinde sayaç sıfırlanır
  const switchMode = useCallback((newMode: Mode) => {
    setMode(newMode);
    setIsRunning(false);
    setSecondsLeft(MODES[newMode].minutes * 60);
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(intervalRef.current!);
            setIsRunning(false);

            // Otomatik sıradaki moda geçiş
            if (mode === "work") {
              const nextCycle = cyclesCompleted + 1;
              setCyclesCompleted(nextCycle);
              const nextMode: Mode = nextCycle % 4 === 0 ? "long" : "short";
              setMode(nextMode);
              return MODES[nextMode].minutes * 60;
            } else {
              setMode("work");
              return MODES.work.minutes * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [isRunning, mode, cyclesCompleted]);

  const toggleRunning = () => setIsRunning((r) => !r);

  const reset = () => {
    setIsRunning(false);
    setSecondsLeft(MODES[mode].minutes * 60);
  };

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (secondsLeft % 60).toString().padStart(2, "0");

  const progress = 1 - secondsLeft / totalSeconds;
  const circumference = 2 * Math.PI * 120;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="min-h-screen w-full bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center px-4 py-10 selection:bg-rose-500/30">
      {/* Arka plan glow efekti */}
      <div
        className={`pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br ${MODES[mode].color} opacity-[0.07] blur-3xl transition-all duration-700`}
      />

      <div className="w-full max-w-md flex flex-col items-center gap-8">
        {/* Başlık */}
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">
            Pomodoro
          </h1>
          <p className="text-sm text-neutral-500">Odaklan, mola ver, tekrarla.</p>
        </div>

        {/* Mod seçici */}
        <div className="flex gap-1 p-1 rounded-2xl bg-neutral-900 border border-neutral-800 w-full">
          {(Object.keys(MODES) as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`flex-1 py-2 text-sm font-medium rounded-xl transition-all duration-300 ${
                mode === m
                  ? "bg-neutral-800 text-neutral-50 shadow-inner"
                  : "text-neutral-500 hover:text-neutral-300"
              }`}
            >
              {MODES[m].label}
            </button>
          ))}
        </div>

        {/* Dairesel sayaç */}
        <div className="relative w-72 h-72 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 260 260">
            <circle
              cx="130"
              cy="130"
              r="120"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-neutral-900"
            />
            <circle
              cx="130"
              cy="130"
              r="120"
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={`${MODES[mode].ring} transition-all duration-1000 ease-linear`}
            />
          </svg>

          <div className="absolute flex flex-col items-center gap-2">
            <span className="text-6xl font-bold tabular-nums tracking-tighter text-neutral-50">
              {minutes}:{seconds}
            </span>
            <span className="text-xs uppercase tracking-widest text-neutral-500">
              {MODES[mode].label}
            </span>
          </div>
        </div>

        {/* Kontrol butonları */}
        <div className="flex items-center gap-4">
          <button
            onClick={reset}
            className="w-12 h-12 rounded-full flex items-center justify-center bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-neutral-100 hover:border-neutral-700 transition-all duration-200 active:scale-95"
            aria-label="Sıfırla"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
          </button>

          <button
            onClick={toggleRunning}
            className={`w-20 h-20 rounded-full flex items-center justify-center font-semibold bg-gradient-to-br ${MODES[mode].color} text-neutral-950 shadow-lg shadow-black/40 hover:scale-105 active:scale-95 transition-all duration-200`}
          >
            {isRunning ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-neutral-900 border border-neutral-800 text-xs font-medium text-neutral-400">
            {cyclesCompleted}
          </div>
        </div>

        <p className="text-xs text-neutral-600">
          Tamamlanan odaklanma turu: <span className="text-neutral-400">{cyclesCompleted}</span>
        </p>
      </div>
    </div>
  );
}