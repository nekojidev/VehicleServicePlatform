import { fetchJson } from "./http";

const baseUrl = import.meta.env.VITE_USER_SERVICE_URL ?? "/api";

export type AuthResponse = { token: string; username: string };

export const login = (payload: { username: string; password: string }) =>
  fetchJson<AuthResponse>(`${baseUrl}/auth/login`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const register = (payload: { username: string; password: string }) =>
  fetchJson<AuthResponse>(`${baseUrl}/auth/register`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
