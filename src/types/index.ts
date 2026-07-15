// Enums espejo de los definidos en el backend (ver "Modelos de Datos.md")

export const Status = {
  PENDING: 'pending',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
} as const;
export type Status = (typeof Status)[keyof typeof Status];

export const Priority = {
  NONE: 0,
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
} as const;
export type Priority = (typeof Priority)[keyof typeof Priority];

export interface User {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
  roles: string[];
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  status: Status;
  priority: Priority;
  isFavorite: boolean;
  startDate: string | null;
  endDate: string | null;
  assignedTime: number;
  usedTime: number;
  isActive: boolean;
  image: string | null;
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'email' | 'fullName'>;
  tags?: Tag[];
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
  color?: string;
  status?: Status;
  priority?: Priority;
  isFavorite?: boolean;
  startDate?: string;
  endDate?: string;
  assignedTime?: number;
  image?: string;
  tagIds?: string[];
}

export interface Task {
  id: string;
  name: string;
  description: string;
  status: Status;
  priority: Priority;
  tags?: Tag[];
}

export interface TaskPayload {
  name: string;
  description?: string;
  status?: Status;
  priority?: Priority;
  projectId: string;
  tagIds?: string[];
}
