import { usePomodoro } from './PomodoroContext';
import { formatMMSS } from './utils';

interface PomodoroTimerProps {
  taskId: string;
}

export default function PomodoroTimer({ taskId }: PomodoroTimerProps) {
  const { timers, pause, resume, stop } = usePomodoro();
  const timer = timers[taskId];

  if (!timer) return null;

  const isWork = timer.phase === 'work';

  return (
    <div
      className={`mt-3 rounded-lg border px-3 py-2 flex items-center justify-between ${
        isWork ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'
      }`}
    >
      <div className="flex items-center gap-2">
        <span className={`text-[10px] font-bold uppercase tracking-wide ${isWork ? 'text-rose-600' : 'text-emerald-600'}`}>
          {isWork ? '🍅 Trabajo' : '☕ Descanso'}
        </span>
        <span className="text-sm font-mono font-bold text-slate-800">{formatMMSS(timer.remainingSeconds)}</span>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => (timer.running ? pause(taskId) : resume(taskId))}
          className="h-6 w-6 flex items-center justify-center rounded-md text-slate-500 hover:bg-white hover:text-slate-900 transition-colors"
          title={timer.running ? 'Pausar' : 'Reanudar'}
        >
          {timer.running ? '⏸️' : '▶️'}
        </button>
        <button
          type="button"
          onClick={() => stop(taskId)}
          className="h-6 w-6 flex items-center justify-center rounded-md text-slate-500 hover:bg-white hover:text-rose-600 transition-colors"
          title="Detener"
        >
          ⏹️
        </button>
      </div>
    </div>
  );
}
