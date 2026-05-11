import { useEffect, useState } from "react";
import { getVehicles } from "../api/vehicles";
import { createUser, getUsers } from "../api/users";
import { UserForm } from "../components/UserForm";
import { UsersTable } from "../components/UsersTable";
import { VehiclesTable } from "../components/VehiclesTable";
import type { User, Vehicle } from "../types/domain";

export const UsersPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserVehicles, setSelectedUserVehicles] = useState<Vehicle[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Failed to load users");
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
    setSelectedUserId(userId);
    const vehicles = await getVehicles({ user_id: userId });
    setSelectedUserVehicles(vehicles);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <UserForm onCreate={create} />
        <UsersTable users={users} onSelectVehicles={(userId) => void showVehicles(userId)} />
      </div>
      {error ? <p className="text-red-400">{error}</p> : null}
      {selectedUserId ? (
        <VehiclesTable
          vehicles={selectedUserVehicles}
          title={`Vehicles for user ${selectedUserId}`}
        />
      ) : null}
    </div>
  );
};
