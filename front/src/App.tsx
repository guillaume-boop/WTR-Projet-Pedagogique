import { BrowserRouter, NavLink, Navigate, Route, Routes } from "react-router-dom";
import ChatGlobal from "./pages/ChatGlobal";
import MessagesPrives from "./pages/MessagesPrives";
import Salons from "./pages/Salons";
import AdminAnnonces from "./pages/AdminAnnonces";

// Une route par page.
const PAGES = [
  { path: "/chat-global", label: "Chat global", element: <ChatGlobal /> },
  { path: "/messages-prives", label: "Messages privés", element: <MessagesPrives /> },
  { path: "/salons", label: "Salons", element: <Salons /> },
  { path: "/admin-annonces", label: "Admin", element: <AdminAnnonces /> },
];

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        {PAGES.map((page) => (
          <NavLink key={page.path} to={page.path} style={{ marginRight: "1rem" }}>{page.label}</NavLink>
        ))}
      </nav>
      <Routes>
        {PAGES.map((page) => <Route key={page.path} path={page.path} element={page.element} />)}
        <Route path="*" element={<Navigate to={PAGES[0].path} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
