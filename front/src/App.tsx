import { BrowserRouter, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/auth-context";
import AuthProvider from "./auth/AuthProvider";
import SseProvider from "./realtime/SseProvider";
import NewsFeed from "./components/NewsFeed";
import Notifications from "./components/Notifications";
import AdminPage from "./pages/AdminPage";
import LoginPage from "./pages/LoginPage";
import RoomsPage from "./pages/RoomsPage";

// Pages visibles selon le rôle du compte connecté.
function AppRoutes() {
  const { user, logout } = useAuth();
  if (!user) return <LoginPage />;
  const page = user.role === "ADMIN" ? { path: "/admin", label: "Admin", element: <AdminPage /> } : { path: "/rooms", label: "Salons", element: <RoomsPage /> };

  return (
    <>
      <nav>
        <NavLink to={page.path}>{page.label}</NavLink> {user.username} <button onClick={logout}>Déconnexion</button>
      </nav>
      <Routes>
        <Route path={page.path} element={page.element} />
        <Route path="*" element={<Navigate to={page.path} replace />} />
      </Routes>
      <NewsFeed />
      <Notifications />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SseProvider>
          <AppRoutes />
        </SseProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
