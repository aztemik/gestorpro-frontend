import api from './client';
import type { CreateProjectPayload, Project } from '../types';

export interface GetProjectsParams {
  limit?: number;
  offset?: number;
}

export const getProjects = async (params: GetProjectsParams = {}): Promise<Project[]> => {
  const { data } = await api.get<Project[]>('/projects', { params });
  return data;
};

export const getProject = async (id: string): Promise<Project> => {
  const { data } = await api.get<Project>(`/projects/${id}`);
  return data;
};

export const createProject = async (payload: CreateProjectPayload): Promise<Project> => {
  const { data } = await api.post<Project>('/projects', payload);
  return data;
};

export const updateProject = async (
  id: string,
  payload: Partial<CreateProjectPayload>
): Promise<Project> => {
  const { data } = await api.patch<Project>(`/projects/${id}`, payload);
  return data;
};

export const deleteProject = async (id: string): Promise<void> => {
  await api.delete(`/projects/${id}`);
};
