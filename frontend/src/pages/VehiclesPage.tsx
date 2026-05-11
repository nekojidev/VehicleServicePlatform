import { useEffect, useState } from "react";
import { createVehicle, getVehicles } from "../api/vehicles";
import { getUsers } from "../api/users";
import { VehicleForm } from "../components/VehicleForm";
import { VehiclesTable } from "../components/VehiclesTable";
import type { User, Vehicle } from "../types/domain";

export const VehiclesPage = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadVehicles = async () => {
    try {
      const data = await getVehicles();
      setVehicles(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load vehicles");
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const [v, u] = await Promise.all([getVehicles(), getUsers()]);
        setVehicles(v);
        setUsers(u);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load data");
      }
    };
    void load();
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

  const autoCreated = vehicles.filter((v) => v.auto_created).length;
  const manual = vehicles.length - autoCreated;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Vehicles</h1>
        <p className="text-slate-400 mt-1">Manage all vehicles. Auto-entries are created by RabbitMQ events.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-sm">{error}</div>
      )}

      <div className="flex gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-sm text-slate-400">Total: <span className="text-white font-medium">{vehicles.length}</span></span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span className="text-sm text-slate-400">Auto: <span className="text-white font-medium">{autoCreated}</span></span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-sky-400" />
          <span className="text-sm text-slate-400">Manual: <span className="text-white font-medium">{manual}</span></span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div>
          <VehicleForm users={users} onCreate={create} />
        </div>
        <div className="xl:col-span-2">
          <VehiclesTable vehicles={vehicles} onRefresh={loadVehicles} />
        </div>
      </div>
    </div>
  );
};
