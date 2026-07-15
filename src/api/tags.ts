import api from './client';
import type { Tag } from '../types';

export interface TagPayload {
  name: string;
  color: string;
}

export const getTags = async (): Promise<Tag[]> => {
  const { data } = await api.get<Tag[]>('/tags');
  return data;
};

export const createTag = async (payload: TagPayload): Promise<Tag> => {
  const { data } = await api.post<Tag>('/tags', payload);
  return data;
};

export const updateTag = async (id: string, payload: Partial<TagPayload>): Promise<Tag> => {
  const { data } = await api.patch<Tag>(`/tags/${id}`, payload);
  return data;
};

export const deleteTag = async (id: string): Promise<void> => {
  await api.delete(`/tags/${id}`);
};
