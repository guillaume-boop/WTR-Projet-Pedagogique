import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/auth-context";
import AuthProvider from "./auth/AuthProvider";
import SseProvider from "./realtime/SseProvider";
import FlameIcon from "./components/FlameIcon";
import NewsFeed from "./components/NewsFeed";
import Notifications from "./components/Notifications";
import AdminPage from "./pages/AdminPage";
import LoginPage from "./pages/LoginPage";
import RoomsPage from "./pages/RoomsPage";
import { APP_NAME } from "./constants";

// Pages visibles selon le rôle du compte connecté ; le fil d'actualités reste à droite sur toutes les pages.
function AppRoutes() {
  const { user, logout } = useAuth();
  if (!user) return <LoginPage />;
  const page = user.role === "ADMIN" ? { path: "/admin", element: <AdminPage /> } : { path: "/rooms", element: <RoomsPage /> };

  return (
    <>
      <header className="topbar">
        <span className="brand"><FlameIcon size={20} /> {APP_NAME}</span>
        <span className="topbar-user">
          {user.username}
          <button className="button-ghost" onClick={logout}>Déconnexion</button>
        </span>
      </header>
      <div className="layout">
        <main>
          <Routes>
            <Route path={page.path} element={page.element} />
            <Route path="*" element={<Navigate to={page.path} replace />} />
          </Routes>
        </main>
        <NewsFeed />
      </div>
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
