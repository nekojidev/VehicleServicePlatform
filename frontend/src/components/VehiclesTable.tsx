import type { Vehicle } from "../types/domain";

type VehiclesTableProps = {
  vehicles: Vehicle[];
  title?: string;
};

export const VehiclesTable = ({ vehicles, title = "Vehicles" }: VehiclesTableProps) => {
  return (
    <div className="bg-slate-800 rounded-lg p-4 overflow-x-auto">
      <h3 className="font-semibold text-lg mb-3">{title}</h3>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-slate-300 border-b border-slate-700">
            <th className="py-2">Make</th>
            <th className="py-2">Model</th>
            <th className="py-2">Year</th>
            <th className="py-2">User ID</th>
            <th className="py-2">Type</th>
          </tr>
        </thead>
        <tbody>
          {vehicles.map((vehicle) => (
            <tr key={vehicle.id} className="border-b border-slate-700/70">
              <td className="py-2">{vehicle.make}</td>
              <td className="py-2">{vehicle.model}</td>
              <td className="py-2">{vehicle.year ?? "-"}</td>
              <td className="py-2">{vehicle.user_id}</td>
              <td className="py-2">{vehicle.auto_created ? "Auto" : "Manual"}</td>
            </tr>
          ))}
          {vehicles.length === 0 ? (
            <tr>
              <td className="py-3 text-slate-400" colSpan={5}>
                No vehicles found.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
};
