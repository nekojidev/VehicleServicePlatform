import type { User } from "../types/domain";

type UsersTableProps = {
  users: User[];
  onSelectVehicles: (userId: string) => void;
};

export const UsersTable = ({ users, onSelectVehicles }: UsersTableProps) => {
  return (
    <div className="bg-slate-800 rounded-lg p-4 overflow-x-auto">
      <h3 className="font-semibold text-lg mb-3">Users</h3>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-slate-300 border-b border-slate-700">
            <th className="py-2">Name</th>
            <th className="py-2">Email</th>
            <th className="py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b border-slate-700/70">
              <td className="py-2">{user.name}</td>
              <td className="py-2">{user.email}</td>
              <td className="py-2">
                <button
                  className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-500"
                  onClick={() => onSelectVehicles(user.id)}
                >
                  Show vehicles
                </button>
              </td>
            </tr>
          ))}
          {users.length === 0 ? (
            <tr>
              <td className="py-3 text-slate-400" colSpan={3}>
                No users yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
};
