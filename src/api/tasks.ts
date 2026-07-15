import api from './client';
import type { Task, TaskPayload } from '../types';

// El tablero Kanban muestra todas las tareas del proyecto de una sola vez (no pagina por columna),
// así que se pide con un límite alto en vez del default del backend (10).
const TASKS_FETCH_LIMIT = 1000;

export const getTasksByProject = async (projectId: string): Promise<Task[]> => {
  const { data } = await api.get('/tasks', { params: { projectId, limit: TASKS_FETCH_LIMIT, offset: 0 } });
  return Array.isArray(data) ? data : data?.data ?? data?.results ?? [];
};

export const createTask = async (payload: TaskPayload): Promise<Task> => {
  const { data } = await api.post<Task>('/tasks', payload);
  return data;
};

export type UpdateTaskPayload = Partial<Omit<TaskPayload, 'projectId'>>;

export const updateTask = async (id: string, payload: UpdateTaskPayload): Promise<Task> => {
  const { data } = await api.patch<Task>(`/tasks/${id}`, payload);
  return data;
};

export const deleteTask = async (id: string): Promise<void> => {
  await api.delete(`/tasks/${id}`);
};
