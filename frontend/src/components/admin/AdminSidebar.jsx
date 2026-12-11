import { NavLink, Link } from "react-router-dom";
import { LogOut, X, ShieldCheck } from "lucide-react";

import { adminNavigation } from "../../config/adminNavigation";
import { BRAND } from "../../config/brand";

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function AdminSidebar({ user, collapsed, mobileOpen, onClose, onLogout }) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-slate-800 bg-[#111C35] text-white shadow-2xl transition-all duration-300 ${
        collapsed ? "lg:w-[88px]" : "lg:w-[280px]"
      } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
    >
      {/* BRAND HEADER */}
      <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link
          to="/admin"
          onClick={onClose}
          className="flex min-w-0 items-center gap-3"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-indigo-950/40">
            <ShieldCheck size={22} />
          </div>

          <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
            <h2 className="truncate text-lg font-extrabold tracking-tight">
              {BRAND.name}
            </h2>
            <p className="mt-0.5 text-[9px] font-bold tracking-[2px] text-slate-400">
              ADMIN CONTROL PANEL
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6">
        {adminNavigation.map((section) => (
          <div key={section.title}>
            <h3
              className={`mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-slate-500 ${
                collapsed ? "lg:hidden" : ""
              }`}
            >
              {section.title}
            </h3>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;

                const itemClass =
                  "group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all";

                if (item.disabled) {
                  return (
                    <button
                      key={item.path}
                      type="button"
                      disabled
                      title={
                        collapsed
                          ? `${item.label} - ${item.disabledReason || "Coming soon"}`
                          : item.disabledReason || "Coming soon"
                      }
                      className={`${itemClass} cursor-not-allowed text-slate-500 opacity-60 ${
                        collapsed ? "lg:justify-center" : ""
                      }`}
                    >
                      <Icon size={19} className="shrink-0" />

                      <span
                        className={`min-w-0 flex-1 truncate text-left ${
                          collapsed ? "lg:hidden" : ""
                        }`}
                      >
                        {item.label}
                      </span>

                      <span
                        className={`rounded-md bg-white/5 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500 ${
                          collapsed ? "lg:hidden" : ""
                        }`}
                      >
                        Soon
                      </span>
                    </button>
                  );
                }

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.exact || false}
                    onClick={onClose}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `${itemClass} ${collapsed ? "lg:justify-center" : ""} ${
                        isActive
                          ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-950/30"
                          : "text-slate-300 hover:bg-white/5 hover:text-white"
                      }`
                    }
                  >
                    <Icon size={19} className="shrink-0" />

                    <span
                      className={`min-w-0 flex-1 truncate ${
                        collapsed ? "lg:hidden" : ""
                      }`}
                    >
                      {item.label}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* ADMIN ACCOUNT */}
      <div className="shrink-0 border-t border-white/10 p-3">
        <div
          className={`mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-3 ${
            collapsed ? "lg:justify-center lg:px-1" : ""
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white">
            {getInitials(user?.name || "Admin")}
          </div>

          <div className={`min-w-0 flex-1 ${collapsed ? "lg:hidden" : ""}`}>
            <p className="truncate text-sm font-semibold text-white">
              {user?.name || "Administrator"}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-400">
              {user?.email || "Admin account"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          title={collapsed ? "Logout" : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200 ${
            collapsed ? "lg:justify-center" : ""
          }`}
        >
          <LogOut size={19} />
          <span className={collapsed ? "lg:hidden" : ""}>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
