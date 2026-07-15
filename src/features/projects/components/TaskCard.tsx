import { useState } from 'react';
import { usePomodoro } from '../../pomodoro/PomodoroContext';
import PomodoroTimer from '../../pomodoro/PomodoroTimer';
import { PRIORITY_BADGE_CLASS, PRIORITY_LABEL } from '../../../lib/labels';
import { Priority, Status, type Task } from '../../../types';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStart: (task: Task) => void;
}

export default function TaskCard({ task, onEdit, onDelete, onStart }: TaskCardProps) {
  const esAlta = task.priority === Priority.HIGH;
  const { timers, start } = usePomodoro();
  const tienePomodoroActivo = !!timers[task.id];
  const [arrastrando, setArrastrando] = useState(false);

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
        setArrastrando(true);
      }}
      onDragEnd={() => setArrastrando(false)}
      className={`group relative bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between border-l-4 hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing ${
        arrastrando ? 'opacity-40' : ''
      }`}
      style={{ borderLeftColor: esAlta ? '#ef4444' : '#3b82f6' }}
    >
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(task)}
          className="h-6 w-6 flex items-center justify-center rounded-md text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
          title="Editar tarea"
        >
          ✏️
        </button>
        <button
          onClick={() => onDelete(task)}
          className="h-6 w-6 flex items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
          title="Eliminar tarea"
        >
          🗑️
        </button>
      </div>

      <div>
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${PRIORITY_BADGE_CLASS[task.priority]}`}>
          {PRIORITY_LABEL[task.priority]}
        </span>
        <h4 className="text-sm font-bold text-slate-800 mt-2 tracking-tight pr-10">{task.name}</h4>
        <p className="text-slate-500 text-xs mt-1 line-clamp-2">{task.description || 'Sin descripción'}</p>

        {!!task.tags?.length && (
          <div className="flex flex-wrap gap-1 mt-2">
            {task.tags.map((tag) => (
              <span
                key={tag.id}
                className="text-[9px] font-semibold px-1.5 py-0.5 rounded text-white"
                style={{ backgroundColor: tag.color }}
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}

        {task.status === Status.PENDING && (
          <button
            type="button"
            onClick={() => {
              start(task.id);
              onStart(task);
            }}
            className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 rounded-lg transition-colors"
          >
            ▶️ Iniciar
          </button>
        )}

        {task.status === Status.IN_PROGRESS && (
          tienePomodoroActivo ? (
            <PomodoroTimer taskId={task.id} />
          ) : (
            <button
              type="button"
              onClick={() => start(task.id)}
              className="mt-3 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 rounded-lg transition-colors"
            >
              ▶️ Iniciar Pomodoro
            </button>
          )
        )}
      </div>
    </div>
  );
}
