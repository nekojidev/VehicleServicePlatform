import { useState } from "react";
import { deleteVehicle, updateVehicle } from "../api/vehicles";
import type { Vehicle } from "../types/domain";

type VehiclesTableProps = {
  vehicles: Vehicle[];
  title?: string;
  onRefresh?: () => void;
};

export const VehiclesTable = ({ vehicles, title = "Vehicles", onRefresh }: VehiclesTableProps) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMake, setEditMake] = useState("");
  const [editModel, setEditModel] = useState("");
  const [editYear, setEditYear] = useState("");
  const [search, setSearch] = useState("");

  const filtered = vehicles.filter(
    (v) =>
      v.make.toLowerCase().includes(search.toLowerCase()) ||
      v.model.toLowerCase().includes(search.toLowerCase()),
  );

  const startEdit = (v: Vehicle) => {
    setEditingId(v.id);
    setEditMake(v.make);
    setEditModel(v.model);
    setEditYear(v.year != null ? String(v.year) : "");
  };

  const saveEdit = async (id: string) => {
    const year = editYear.trim() !== "" ? Number(editYear) : null;
    await updateVehicle(id, { make: editMake, model: editModel, year });
    setEditingId(null);
    onRefresh?.();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this vehicle?")) return;
    await deleteVehicle(id);
    onRefresh?.();
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="text-xs text-slate-500">{vehicles.length} entries</p>
        </div>
        <div className="relative">
          <svg className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search…"
            className="bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 w-44"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Vehicle</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Year</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Type</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((vehicle) =>
              editingId === vehicle.id ? (
                <tr key={vehicle.id} className="bg-emerald-500/5">
                  <td className="px-5 py-3" colSpan={3}>
                    <div className="flex gap-2">
                      <input value={editMake} onChange={(e) => setEditMake(e.target.value)} className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-white flex-1 focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Make" />
                      <input value={editModel} onChange={(e) => setEditModel(e.target.value)} className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-white flex-1 focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Model" />
                      <input value={editYear} onChange={(e) => setEditYear(e.target.value)} type="number" className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-white w-24 focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Year" />
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => void saveEdit(vehicle.id)} className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg">Save</button>
                      <button onClick={() => setEditingId(null)} className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700">Cancel</button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={vehicle.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-medium text-white">{vehicle.make} {vehicle.model}</p>
                        <p className="text-xs text-slate-500 font-mono">{vehicle.user_id.slice(0, 12)}…</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-400">{vehicle.year ?? <span className="text-slate-600">—</span>}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg font-medium ${vehicle.auto_created ? "bg-amber-500/15 text-amber-400 border border-amber-500/20" : "bg-sky-500/15 text-sky-400 border border-sky-500/20"}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${vehicle.auto_created ? "bg-amber-400" : "bg-sky-400"}`} />
                      {vehicle.auto_created ? "Auto" : "Manual"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => startEdit(vehicle)} className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 hover:border-slate-500 hover:text-white transition-all">
                        Edit
                      </button>
                      <button onClick={() => void handleDelete(vehicle.id)} className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 hover:border-red-500 hover:text-red-400 transition-all">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              )
            )}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-slate-500 text-sm">
                  {search ? "No vehicles match your search" : "No vehicles found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
