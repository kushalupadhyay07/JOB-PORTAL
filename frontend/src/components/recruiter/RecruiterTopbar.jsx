import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  Plus,
} from "lucide-react";

import { recruiterNavigation } from "../../config/recruiterNavigation";
import NotificationBell from "../common/NotificationBell";

function RecruiterTopbar({ user, collapsed, onMenuClick, onToggleCollapse }) {
  const location = useLocation();

  const allItems = recruiterNavigation.flatMap((section) => section.items);

  const currentItem = allItems.find((item) => {
    if (item.exact) {
      return location.pathname === item.path;
    }

    return (
      location.pathname === item.path ||
      location.pathname.startsWith(`${item.path}/`)
    );
  });

  const pageTitle = currentItem?.label || "Overview";

  const initials = (user?.name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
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
            <span>Recruiter Workspace</span>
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
        <Link
          to="/recruiter/jobs/create"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700 sm:px-4 sm:text-sm"
        >
          <Plus size={17} />
          <span className="hidden sm:inline">Post a Job</span>
        </Link>

        {/* Notifications */}

        <NotificationBell />

        {/* Recruiter Profile */}

        <Link
          to="/recruiter/profile"
          title="My Profile"
          className="flex items-center gap-2 rounded-xl border border-slate-200 p-1.5 pr-2.5 transition hover:bg-slate-50 sm:pr-3"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
            {initials}
          </div>

          <span className="hidden max-w-28 truncate text-xs font-semibold text-slate-700 sm:block">
            {user?.name || "My Account"}
          </span>
        </Link>
      </div>
    </header>
  );
}

export default RecruiterTopbar;
