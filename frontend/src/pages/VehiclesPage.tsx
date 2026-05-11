import { useEffect, useState } from "react";
import { createVehicle, getVehicles } from "../api/vehicles";
import { VehicleForm } from "../components/VehicleForm";
import { VehiclesTable } from "../components/VehiclesTable";
import type { Vehicle } from "../types/domain";

export const VehiclesPage = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadVehicles = async () => {
    try {
      const data = await getVehicles();
      setVehicles(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Failed to load vehicles");
    }
  };

  useEffect(() => {
    void loadVehicles();
  }, []);

  const create = async (payload: {
    make: string;
    model: string;
    year: number | null;
    user_id: string;
  }) => {
    await createVehicle(payload);
    await loadVehicles();
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <VehicleForm onCreate={create} />
        <VehiclesTable vehicles={vehicles} />
      </div>
      {error ? <p className="text-red-400">{error}</p> : null}
    </div>
  );
};
