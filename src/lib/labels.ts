import { Priority, Status } from '../types';

export const PRIORITY_LABEL: Record<Priority, string> = {
  [Priority.NONE]: 'Sin prioridad',
  [Priority.LOW]: 'Baja',
  [Priority.MEDIUM]: 'Media',
  [Priority.HIGH]: 'Alta',
};

export const PRIORITY_BADGE_CLASS: Record<Priority, string> = {
  [Priority.NONE]: 'bg-slate-100 text-slate-600',
  [Priority.LOW]: 'bg-sky-50 text-sky-700 border border-sky-100',
  [Priority.MEDIUM]: 'bg-indigo-100 text-indigo-700',
  [Priority.HIGH]: 'bg-red-50 text-red-700 border border-red-100',
};

export const STATUS_LABEL: Record<Status, string> = {
  [Status.PENDING]: 'Pendiente',
  [Status.IN_PROGRESS]: 'En progreso',
  [Status.COMPLETED]: 'Completado',
};
