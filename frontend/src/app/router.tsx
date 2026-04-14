import { NavLink, Navigate, Outlet, createBrowserRouter, useNavigate } from "react-router-dom";

import { LoginPage } from "@/pages/LoginPage";
import { ChatPage } from "@/pages/ChatPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { clearAuthSession, getCurrentUser, hasAuthToken } from "@/services/localState";

function RequireAuth(): JSX.Element {
  if (!hasAuthToken()) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function AppShell(): JSX.Element {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">AI Tutoring MVP</p>
          <h1>Tutor Control Center</h1>
          <p className="muted">Onboarding, dashboard signals, session history, and routed tutoring in one local app.</p>
          <p className="status-text">Signed in as {currentUser?.email ?? "unknown user"}</p>
        </div>

        <nav className="nav-links">
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/chat">Chat</NavLink>
        </nav>
        <button
          className="button button-secondary"
          onClick={() => {
            clearAuthSession();
            navigate("/login", { replace: true });
          }}
          type="button"
        >
          Logout
        </button>
      </aside>

      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />
  },
  {
    element: <RequireAuth />,
    children: [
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
          }
        ]
      }
    ]
  }
]);
