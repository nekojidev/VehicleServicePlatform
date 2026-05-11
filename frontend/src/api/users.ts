import type { User } from "../types/domain";
import { fetchJson } from "./http";

const baseUrl = import.meta.env.VITE_USER_SERVICE_URL ?? "http://localhost:3001";

export const getUsers = () => fetchJson<User[]>(`${baseUrl}/users`);

export const getUser = (id: string) => fetchJson<User>(`${baseUrl}/users/${id}`);

export const createUser = (payload: { name: string; email: string }) =>
  fetchJson<User>(`${baseUrl}/users`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateUser = (id: string, payload: Partial<{ name: string; email: string }>) =>
  fetchJson<User>(`${baseUrl}/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteUser = (id: string) =>
  fetchJson<void>(`${baseUrl}/users/${id}`, {
    method: "DELETE",
  });
