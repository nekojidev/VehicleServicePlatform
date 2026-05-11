import { useState } from "react";
import { UsersPage } from "./pages/UsersPage";
import { VehiclesPage } from "./pages/VehiclesPage";

function App() {
  const [activePage, setActivePage] = useState<"users" | "vehicles">("users");

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Vehicle Service Platform</h1>
            <p className="text-slate-400">Users and vehicles connected with RabbitMQ events.</p>
          </div>
          <nav className="bg-slate-800 rounded-lg p-1 inline-flex">
            <button
              onClick={() => setActivePage("users")}
              className={`px-4 py-2 rounded-md ${
                activePage === "users" ? "bg-blue-600" : "hover:bg-slate-700"
              }`}
            >
              Users
            </button>
            <button
              onClick={() => setActivePage("vehicles")}
              className={`px-4 py-2 rounded-md ${
                activePage === "vehicles" ? "bg-blue-600" : "hover:bg-slate-700"
              }`}
            >
              Vehicles
            </button>
          </nav>
        </header>

        <main>{activePage === "users" ? <UsersPage /> : <VehiclesPage />}</main>
      </div>
    </div>
  );
}

export default App;
