import type { Vehicle } from "../types/domain";
import { fetchJson } from "./http";

const baseUrl = import.meta.env.VITE_VEHICLE_SERVICE_URL ?? "http://localhost:3002";

export const getVehicles = (filters?: { user_id?: string }) => {
  const query = new URLSearchParams();
  if (filters?.user_id) {
    query.set("user_id", filters.user_id);
  }

  const queryString = query.toString();
  const url = queryString ? `${baseUrl}/vehicles?${queryString}` : `${baseUrl}/vehicles`;
  return fetchJson<Vehicle[]>(url);
};

export const getVehicle = (id: string) => fetchJson<Vehicle>(`${baseUrl}/vehicles/${id}`);

export const createVehicle = (payload: {
  make: string;
  model: string;
  year: number | null;
  user_id: string;
}) =>
  fetchJson<Vehicle>(`${baseUrl}/vehicles`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateVehicle = (
  id: string,
  payload: Partial<{ make: string; model: string; year: number | null; user_id: string }>,
) =>
  fetchJson<Vehicle>(`${baseUrl}/vehicles/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteVehicle = (id: string) =>
  fetchJson<void>(`${baseUrl}/vehicles/${id}`, {
    method: "DELETE",
  });
