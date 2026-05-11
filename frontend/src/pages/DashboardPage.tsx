import { useEffect, useState } from "react";
import { getUsers } from "../api/users";
import { getVehicles } from "../api/vehicles";
import type { User, Vehicle } from "../types/domain";

type StatCardProps = {
  label: string;
  value: number | string;
  sub: string;
  color: string;
  icon: React.ReactNode;
};

const StatCard = ({ label, value, sub, color, icon }: StatCardProps) => (
  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>{icon}</div>
    </div>
    <p className="text-3xl font-bold text-white mb-1">{value}</p>
    <p className="text-sm font-medium text-white mb-0.5">{label}</p>
    <p className="text-xs text-slate-500">{sub}</p>
  </div>
);

export const DashboardPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [u, v] = await Promise.all([getUsers(), getVehicles()]);
        setUsers(u);
        setVehicles(v);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const autoCreated = vehicles.filter((v) => v.auto_created).length;
  const manual = vehicles.length - autoCreated;
  const usersWithVehicles = new Set(vehicles.map((v) => v.user_id)).size;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">Platform overview and recent activity</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Users"
          value={users.length}
          sub="Registered accounts"
          color="bg-indigo-500/20"
          icon={<svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
        <StatCard
          label="Total Vehicles"
          value={vehicles.length}
          sub="Across all users"
          color="bg-emerald-500/20"
          icon={<svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2 2M13 16H9m4 0l2-2V9a1 1 0 011-1h2l3 4v4h-2M9 16H5" /></svg>}
        />
        <StatCard
          label="Auto-Created"
          value={autoCreated}
          sub="Via RabbitMQ events"
          color="bg-amber-500/20"
          icon={<svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
        />
        <StatCard
          label="Manual Entries"
          value={manual}
          sub="Created via form"
          color="bg-sky-500/20"
          icon={<svg className="w-5 h-5 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent users */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <h2 className="font-semibold text-white">Recent Users</h2>
            <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded-lg">{users.length} total</span>
          </div>
          <div className="divide-y divide-slate-800">
            {users.slice(0, 5).map((user) => (
              <div key={user.id} className="flex items-center gap-3 p-4">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-indigo-400 text-xs font-bold">{user.name.slice(0, 2).toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                </div>
                <span className="text-xs text-slate-600">
                  {new Date(user.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
            {users.length === 0 && (
              <p className="p-4 text-sm text-slate-500">No users yet</p>
            )}
          </div>
        </div>

        {/* Recent vehicles */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <h2 className="font-semibold text-white">Recent Vehicles</h2>
            <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded-lg">{vehicles.length} total</span>
          </div>
          <div className="divide-y divide-slate-800">
            {vehicles.slice(0, 5).map((vehicle) => (
              <div key={vehicle.id} className="flex items-center gap-3 p-4">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{vehicle.make} {vehicle.model}</p>
                  <p className="text-xs text-slate-500 truncate">User: {vehicle.user_id.slice(0, 8)}…</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-lg ${vehicle.auto_created ? "bg-amber-500/20 text-amber-400" : "bg-sky-500/20 text-sky-400"}`}>
                  {vehicle.auto_created ? "Auto" : "Manual"}
                </span>
              </div>
            ))}
            {vehicles.length === 0 && (
              <p className="p-4 text-sm text-slate-500">No vehicles yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Event flow diagram */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-4">Event Flow</h2>
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: "User Created", color: "bg-indigo-500/20 border-indigo-500/30 text-indigo-300" },
            { arrow: true },
            { label: "RabbitMQ Exchange\napp.events", color: "bg-amber-500/20 border-amber-500/30 text-amber-300" },
            { arrow: true },
            { label: "Vehicle Service\nConsumer", color: "bg-emerald-500/20 border-emerald-500/30 text-emerald-300" },
            { arrow: true },
            { label: "Empty Vehicle\nAuto-Created", color: "bg-sky-500/20 border-sky-500/30 text-sky-300" },
          ].map((item, i) =>
            "arrow" in item ? (
              <svg key={i} className="w-5 h-5 text-slate-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            ) : (
              <div key={i} className={`border rounded-xl px-4 py-2.5 text-xs font-medium whitespace-pre-line text-center ${item.color}`}>
                {item.label}
              </div>
            )
          )}
        </div>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="bg-slate-800/50 rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Exchange</p>
            <p className="text-xs font-mono text-slate-300">app.events</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Routing Key</p>
            <p className="text-xs font-mono text-slate-300">user.created</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Queue</p>
            <p className="text-xs font-mono text-slate-300">vehicle.user-created</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Users with vehicles</p>
            <p className="text-xs font-mono text-slate-300">{usersWithVehicles} / {users.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
