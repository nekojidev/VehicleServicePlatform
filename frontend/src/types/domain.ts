export type User = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
};

export type Vehicle = {
  id: string;
  make: string;
  model: string;
  year: number | null;
  user_id: string;
  auto_created: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ApiError = {
  message: string;
  details?: unknown;
};
