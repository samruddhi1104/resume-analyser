import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate, Route, Routes } from "react-router";
import { api, ApiError, type User } from "./api";
import AuthPage from "./AuthPage";
import Dashboard from "./Dashboard";
import HistoryPage from "./HistoryPage";
import Insights from "./Insights";
import Layout from "./Layout";
import ResumePage from "./ResumePage";
import Upload from "./Upload";
import VersionsPage from "./VersionsPage";
import { useTheme } from "./theme";

export default function App() {
  const client = useQueryClient();
  useTheme();
  const me = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      try {
        return (await api<{ user: User }>("/auth/me")).user;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
  });

  if (me.isPending) return <p className="p-6">Loading…</p>;
  if (me.isError) return <p className="p-6">Cannot reach the server. Is the backend running?</p>;
  const user = me.data;

  async function logout() {
    await api("/auth/logout", undefined, "POST");
    client.clear();
    window.location.assign("/login");
  }

  if (!user)
    return (
      <Routes>
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );

  return (
    <Routes>
      <Route element={<Layout name={user.name} onLogout={logout} />}>
        <Route index element={<Dashboard />} />
        <Route path="analyse" element={<Upload />} />
        <Route path="resumes/:id" element={<ResumePage />} />
        <Route path="insights" element={<Insights />} />
        <Route path="versions" element={<VersionsPage />} />
        <Route path="history" element={<HistoryPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
