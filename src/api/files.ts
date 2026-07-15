import api from './client';

export interface UploadImageResponse {
  secureUrl: string;
}

export const uploadProjectImage = async (file: File): Promise<UploadImageResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<UploadImageResponse>('/files/project', formData);
  return data;
};
