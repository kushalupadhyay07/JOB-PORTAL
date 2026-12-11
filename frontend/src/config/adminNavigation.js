import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  UserRoundCog,
  Building2,
  GitBranch,
  Bell,
  ShieldCheck,
  UserRound,
} from "lucide-react";

export const adminNavigation = [
  {
    title: "WORKSPACE",
    items: [
      {
        label: "Overview",
        path: "/admin",
        icon: LayoutDashboard,
        exact: true,
      },
    ],
  },
  {
    title: "VERIFICATION CENTER",
    items: [
      {
        label: "Company Requests",
        path: "/admin/company-requests",
        icon: Building2,
      },
      {
        label: "Recruiter Requests",
        path: "/admin/recruiter-requests",
        icon: ShieldCheck,
      },
      {
        label: "Branch Requests",
        path: "/admin/branch-requests",
        icon: GitBranch,
      },
    ],
  },
  {
    title: "PLATFORM MANAGEMENT",
    items: [
      {
        label: "Users",
        path: "/admin/users",
        icon: Users,
      },
      {
        label: "Jobs",
        path: "/admin/jobs",
        icon: BriefcaseBusiness,
      },
      {
        label: "Companies",
        path: "/admin/companies",
        icon: Building2,
        disabled: true,
        disabledReason: "Coming soon",
      },
      {
        label: "Branches",
        path: "/admin/branches",
        icon: GitBranch,
        disabled: true,
        disabledReason: "Coming soon",
      },
    ],
  },
  {
    title: "COMMUNICATION",
    items: [
      {
        label: "Notifications",
        path: "/admin/notifications",
        icon: Bell,
      },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      {
        label: "My Profile",
        path: "/admin/profile",
        icon: UserRound,
      },
    ],
  },
];
