import api from './client';
import type { Task, TaskPayload } from '../types';

export const getTasksByProject = async (projectId: string): Promise<Task[]> => {
  const { data } = await api.get(`/tasks?projectId=${projectId}`);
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
