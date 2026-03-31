import { NavLink, Outlet, createBrowserRouter } from "react-router-dom";

import { ChatPage } from "@/pages/ChatPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { ProfilePage } from "@/pages/ProfilePage";

function AppShell(): JSX.Element {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">AI Tutoring MVP</p>
          <h1>Tutor Control Center</h1>
          <p className="muted">
            Placeholder frontend for onboarding, routing, chat orchestration, and future analytics.
          </p>
        </div>

        <nav className="nav-links">
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/chat">Chat</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
      </aside>

      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <DashboardPage />
      },
      {
        path: "chat",
        element: <ChatPage />
      },
      {
        path: "profile",
        element: <ProfilePage />
      }
    ]
  }
]);
