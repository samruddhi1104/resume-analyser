import { NavLink, Outlet } from "react-router";
import { useTheme } from "./theme";
const CURRENT_YEAR = new Date().getFullYear();

const links = [
  ["/", "Dashboard", "⌂"],
  ["/analyse", "Analyse", "✦"],
  ["/insights", "Insights", "◈"],
  ["/versions", "Versions", "▤"],
  ["/history", "History", "◷"],
];

export default function Layout({ name, onLogout }) {
  const [dark, setDark] = useTheme();

  const displayName = name || "User";
  const initials = displayName
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#0B1020] dark:text-slate-100">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-[#0B1020]/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-8">

          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white shadow-lg shadow-indigo-600/20">
              R
            </div>

            <div>
              <h1 className="text-base font-bold tracking-tight">
                Resume<span className="text-indigo-500">IQ</span>
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
                AI Resume Platform
              </p>
            </div>
          </NavLink>

          {/* Navigation Links */}
          <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto pb-1 sm:order-none sm:w-auto sm:pb-0">
            {links.map(([to, label, icon]) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  }`
                }
              >
                <span className="text-base">{icon}</span>
                {label}
              </NavLink>
            ))}
          </nav>

          {/* User Actions */}
          <div className="ml-auto flex items-center gap-3 sm:ml-0">

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setDark(!dark)}
              aria-label="Toggle theme"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-lg text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? "☀" : "☾"}
            </button>

            {/* Profile */}
            <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 dark:border-slate-700 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                {initials}
              </div>

              <div className="max-w-28">
                <p className="truncate text-sm font-semibold">{displayName}</p>
                <p className="text-xs text-slate-400">Account</p>
              </div>
            </div>

            {/* Logout */}
            <button
              type="button"
              onClick={onLogout}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-900 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="mx-auto w-full max-w-7xl px-5 py-8 lg:px-8 lg:py-10">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="mx-auto max-w-7xl border-t border-slate-200 px-5 py-5 text-center text-xs text-slate-400 dark:border-slate-800 lg:px-8">
       © {CURRENT_YEAR} ResumeIQ. Built to make your next career move easier.
      </footer>
    </div>
  );
}



// import { NavLink, Outlet } from "react-router";
// import { useTheme } from "./theme";

// const links = [
//   ["/", "Dashboard"],
//   ["/analyse", "Analyse"],
//   ["/insights", "Insights"],
//   ["/versions", "Versions"],
//   ["/history", "History"],
// ];

// export default function Layout({ name, onLogout }) {
//   const [dark, setDark] = useTheme();

//   return (
//     <div className="mx-auto max-w-5xl px-4 pb-16">
//       <header className="flex flex-wrap items-center gap-x-5 gap-y-2 py-4">
//         <b>Resume Analyser</b>

//         <nav className="flex flex-wrap gap-4">
//           {links.map(([to, label]) => (
//             <NavLink
//               key={to}
//               to={to}
//               end
//               className={({ isActive }) =>
//                 isActive ? "font-semibold underline" : "text-slate-500"
//               }
//             >
//               {label}
//             </NavLink>
//           ))}
//         </nav>

//         <span className="ml-auto text-sm text-slate-500">{name}</span>

//         <button className="text-sm underline" onClick={() => setDark(!dark)}>
//           {dark ? "Light" : "Dark"} mode
//         </button>

//         <button className="text-sm underline" onClick={onLogout}>
//           Log out
//         </button>
//       </header>

//       <main>
//         <Outlet />
//       </main>
//     </div>
//   );
// }
