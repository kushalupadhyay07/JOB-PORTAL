import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function GuestOnlyRoute() {
  const { user, isAuthenticated } = useAuth();

  const dashboardPaths = {
    jobseeker: "/jobseeker",
    recruiter: "/recruiter",
    admin: "/admin",
  };

  // If user is logged in, redirect to their dashboard
  if (isAuthenticated && user) {
    const dashboardPath = dashboardPaths[user.role];

    if (dashboardPath) {
      return <Navigate to={dashboardPath} replace />;
    }
  }

  // Guest users can access public pages
  return <Outlet />;
}

export default GuestOnlyRoute;
