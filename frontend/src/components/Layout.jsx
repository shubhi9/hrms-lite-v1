import { NavLink } from "react-router-dom";

const links = [
  { to: "/",           label: "Dashboard",  icon: "⬡" },
  { to: "/employees",  label: "Employees",  icon: "👥" },
  { to: "/attendance", label: "Attendance", icon: "📋" },
];

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 bg-white border-r border-gray-200 flex flex-col fixed h-full z-40 shadow-sm">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center shadow-sm">
              <span className="text-white text-sm font-bold">H</span>
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm leading-tight">HRMS Lite</p>
              <p className="text-gray-400 text-xs">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {links.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                 ${isActive
                   ? "bg-gray-900 text-white shadow-sm"
                   : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                 }`
              }
            >
              <span className="text-base w-5 text-center">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100">
          <p className="text-xs text-gray-400">v2.0.0 · Single Admin</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-56 min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-8 py-4
                           flex items-center justify-between shadow-sm">
          <div />
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center
                            text-white text-xs font-bold shadow-sm">
              A
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800 leading-tight">Admin</p>
              <p className="text-xs text-gray-400">Super User</p>
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="p-8 animate-fade-up">
          {children}
        </div>
      </main>
    </div>
  );
}
