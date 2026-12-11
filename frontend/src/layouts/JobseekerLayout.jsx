import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { SavedJobsProvider } from "../context/SavedJobsContext";

import JobseekerSidebar from "../components/jobseeker/JobseekerSidebar";
import JobseekerTopbar from "../components/jobseeker/JobseekerTopbar";

function JobseekerLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <SavedJobsProvider>
      <div className="min-h-screen bg-[#F4F7FB]">
        {/* MOBILE OVERLAY */}

        {mobileOpen && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
            aria-label="Close navigation"
          />
        )}

        {/* SIDEBAR */}

        <JobseekerSidebar
          user={user}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
          onLogout={handleLogout}
        />

        {/* MAIN CONTENT */}

        <div
          className={`min-h-screen transition-[padding] duration-300 ${
            collapsed ? "lg:pl-[88px]" : "lg:pl-[300px]"
          }`}
        >
          <JobseekerTopbar
            user={user}
            collapsed={collapsed}
            onMenuClick={() => setMobileOpen(true)}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
          />

          <main className="w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </SavedJobsProvider>
  );
}

export default JobseekerLayout;
