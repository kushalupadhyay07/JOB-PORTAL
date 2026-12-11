import { useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
} from "lucide-react";

import { adminNavigation } from "../../config/adminNavigation";
import NotificationBell from "../common/NotificationBell";

function AdminTopbar({ user, collapsed, onMenuClick, onToggleCollapse }) {
  const location = useLocation();
  const navigate = useNavigate();

  const allItems = adminNavigation.flatMap((section) => section.items);

  const currentItem = allItems.find((item) => {
    if (item.exact) {
      return location.pathname === item.path;
    }

    return (
      location.pathname === item.path ||
      location.pathname.startsWith(`${item.path}/`)
    );
  });

  const pageTitle = currentItem?.label || "Dashboard";

  const initials = (user?.name || "Admin")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      {/* LEFT SIDE */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl border border-slate-200 p-2.5 text-slate-700 transition hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-100 lg:flex"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen size={19} />
          ) : (
            <PanelLeftClose size={19} />
          )}
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Admin Dashboard</span>
            <ChevronRight size={13} />
            <span className="truncate text-slate-500">{pageTitle}</span>
          </div>

          <h1 className="mt-1 truncate text-lg font-bold text-slate-900 sm:text-xl">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span className="text-[10px] font-bold tracking-wide text-emerald-700">
            ADMIN ACCESS
          </span>
        </div>

        <div className="rounded-xl border border-slate-200 p-1">
          <NotificationBell />
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/profile")}
          title="View My Profile"
          aria-label="Open admin profile"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-violet-100 bg-violet-50 text-sm font-bold text-violet-700 transition-all duration-200 hover:border-violet-300 hover:bg-violet-100 hover:shadow-md active:scale-95"
        >
          {initials}
        </button>
      </div>
    </header>
  );
}

export default AdminTopbar;
