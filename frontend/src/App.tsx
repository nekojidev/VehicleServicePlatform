import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { UsersPage } from "./pages/UsersPage";
import { VehiclesPage } from "./pages/VehiclesPage";
import { Layout } from "./components/Layout";

type Page = "dashboard" | "users" | "vehicles";

const AppInner = () => {
  const { auth } = useAuth();
  const [activePage, setActivePage] = useState<Page>("dashboard");

  if (!auth) return <LoginPage />;

  return (
    <Layout activePage={activePage} onNavigate={setActivePage}>
      {activePage === "dashboard" && <DashboardPage />}
      {activePage === "users" && <UsersPage />}
      {activePage === "vehicles" && <VehiclesPage />}
    </Layout>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}

export default App;
