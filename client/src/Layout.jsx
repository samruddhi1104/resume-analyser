
import { NavLink, Outlet } from "react-router";
import { useTheme } from "./theme";

const links = [
  ["/", "Dashboard"],
  ["/analyse", "Analyse"],
  ["/insights", "Insights"],
  ["/versions", "Versions"],
  ["/history", "History"],
];

export default function Layout({ name, onLogout }) {
  const [dark, setDark] = useTheme();

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 py-4">
        <b>Resume Analyser</b>

        <nav className="flex flex-wrap gap-4">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                isActive ? "font-semibold underline" : "text-slate-500"
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <span className="ml-auto text-sm text-slate-500">{name}</span>

        <button className="text-sm underline" onClick={() => setDark(!dark)}>
          {dark ? "Light" : "Dark"} mode
        </button>

        <button className="text-sm underline" onClick={onLogout}>
          Log out
        </button>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
