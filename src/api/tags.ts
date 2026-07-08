import api from './client';
import type { Tag } from '../types';

export const getTags = async (): Promise<Tag[]> => {
  const { data } = await api.get<Tag[]>('/tags');
  return data;
};
