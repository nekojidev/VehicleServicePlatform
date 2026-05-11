import type { ApiError } from "../types/domain";

export const fetchJson = async <T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> => {
  const token = localStorage.getItem("token");

  const response = await fetch(input, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let parsedError: ApiError | null = null;
    try {
      parsedError = (await response.json()) as ApiError;
    } catch {
      parsedError = null;
    }
    throw new Error(parsedError?.message ?? `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};
