import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export type PomodoroPhase = 'work' | 'break';

interface PomodoroState {
  phase: PomodoroPhase;
  remainingSeconds: number;
  running: boolean;
}

interface PomodoroConfig {
  workMinutes: number;
  breakMinutes: number;
}

interface PomodoroContextValue {
  timers: Record<string, PomodoroState>;
  config: PomodoroConfig;
  setConfig: (config: PomodoroConfig) => void;
  start: (taskId: string) => void;
  pause: (taskId: string) => void;
  resume: (taskId: string) => void;
  stop: (taskId: string) => void;
  clear: (taskId: string) => void;
}

const DEFAULT_CONFIG: PomodoroConfig = { workMinutes: 25, breakMinutes: 5 };

const PomodoroContext = createContext<PomodoroContextValue | null>(null);

// Estado 100% local (useState + un único interval). No se persiste: al recargar se reinicia.
export function PomodoroProvider({ children }: { children: ReactNode }) {
  const [timers, setTimers] = useState<Record<string, PomodoroState>>({});
  const [config, setConfig] = useState<PomodoroConfig>(DEFAULT_CONFIG);
  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        let changed = false;
        const next: Record<string, PomodoroState> = {};
        for (const [taskId, timer] of Object.entries(prev)) {
          if (!timer.running) {
            next[taskId] = timer;
            continue;
          }
          changed = true;
          if (timer.remainingSeconds > 1) {
            next[taskId] = { ...timer, remainingSeconds: timer.remainingSeconds - 1 };
          } else {
            // Ciclo continuo: trabajo <-> descanso, hasta que se detenga o la tarea se complete.
            const nextPhase: PomodoroPhase = timer.phase === 'work' ? 'break' : 'work';
            const minutes = nextPhase === 'work' ? configRef.current.workMinutes : configRef.current.breakMinutes;
            next[taskId] = { phase: nextPhase, remainingSeconds: minutes * 60, running: true };
          }
        }
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const start = useCallback((taskId: string) => {
    setTimers((prev) => ({
      ...prev,
      [taskId]: { phase: 'work', remainingSeconds: configRef.current.workMinutes * 60, running: true },
    }));
  }, []);

  const pause = useCallback((taskId: string) => {
    setTimers((prev) => (prev[taskId] ? { ...prev, [taskId]: { ...prev[taskId], running: false } } : prev));
  }, []);

  const resume = useCallback((taskId: string) => {
    setTimers((prev) => (prev[taskId] ? { ...prev, [taskId]: { ...prev[taskId], running: true } } : prev));
  }, []);

  const stop = useCallback((taskId: string) => {
    setTimers((prev) => {
      if (!(taskId in prev)) return prev;
      const next = { ...prev };
      delete next[taskId];
      return next;
    });
  }, []);

  return (
    <PomodoroContext.Provider value={{ timers, config, setConfig, start, pause, resume, stop, clear: stop }}>
      {children}
    </PomodoroContext.Provider>
  );
}

export function usePomodoro() {
  const ctx = useContext(PomodoroContext);
  if (!ctx) throw new Error('usePomodoro debe usarse dentro de <PomodoroProvider>');
  return ctx;
}
