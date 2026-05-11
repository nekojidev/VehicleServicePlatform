import { useEffect, useState } from "react";
import { createUser, getUsers } from "../api/users";
import { getVehicles } from "../api/vehicles";
import { UserForm } from "../components/UserForm";
import { UsersTable } from "../components/UsersTable";
import { VehiclesTable } from "../components/VehiclesTable";
import type { User, Vehicle } from "../types/domain";

export const UsersPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserVehicles, setSelectedUserVehicles] = useState<Vehicle[]>([]);
  const [vehiclesLoading, setVehiclesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load users");
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const create = async (payload: { name: string; email: string }) => {
    await createUser(payload);
    await loadUsers();
  };

  const showVehicles = async (userId: string) => {
    if (selectedUserId === userId) {
      setSelectedUserId(null);
      setSelectedUserVehicles([]);
      return;
    }
    setSelectedUserId(userId);
    setVehiclesLoading(true);
    try {
      const data = await getVehicles({ user_id: userId });
      setSelectedUserVehicles(data);
    } finally {
      setVehiclesLoading(false);
    }
  };

  const refreshSelectedVehicles = async () => {
    if (!selectedUserId) return;
    const data = await getVehicles({ user_id: selectedUserId });
    setSelectedUserVehicles(data);
  };

  const selectedUser = users.find((u) => u.id === selectedUserId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <p className="text-slate-400 mt-1">Manage registered users. Creating a user fires a RabbitMQ event.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div>
          <UserForm onCreate={create} />
        </div>
        <div className="xl:col-span-2">
          <UsersTable
            users={users}
            onSelectVehicles={(id) => void showVehicles(id)}
            selectedUserId={selectedUserId}
            onRefresh={loadUsers}
          />
        </div>
      </div>

      {selectedUserId && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-slate-800" />
            <span className="text-xs text-slate-500 font-medium px-3">
              Vehicles for {selectedUser?.name ?? selectedUserId}
            </span>
            <div className="h-px flex-1 bg-slate-800" />
          </div>
          {vehiclesLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <VehiclesTable
              vehicles={selectedUserVehicles}
              title={`Vehicles — ${selectedUser?.name ?? selectedUserId}`}
              onRefresh={refreshSelectedVehicles}
            />
          )}
        </div>
      )}
    </div>
  );
};
