import {
  LayoutDashboard,
  BriefcaseBusiness,
  PlusCircle,
  Users,
  CalendarDays,
  Building2,
  MapPin,
  Bell,
  MessageSquare,
  UserRound,
  Settings,
} from "lucide-react";

export const recruiterNavigation = [
  {
    title: "WORKSPACE",
    items: [
      {
        label: "Overview",
        path: "/recruiter",
        icon: LayoutDashboard,
      },
    ],
  },

  {
    title: "HIRING MANAGEMENT",
    items: [
      {
        label: "My Jobs",
        path: "/recruiter/jobs",
        icon: BriefcaseBusiness,
      },
      {
        label: "Post a Job",
        path: "/recruiter/jobs/create",
        icon: PlusCircle,
      },
      {
        label: "Applicants",
        path: "/recruiter/applicants",
        icon: Users,
      },
      {
        label: "Interviews",
        path: "/recruiter/interviews",
        icon: CalendarDays,
      },
    ],
  },

  {
    title: "ORGANIZATION",
    items: [
      {
        label: "Company",
        path: "/recruiter/company",
        icon: Building2,
      },
      {
        label: "Branches",
        path: "/recruiter/branches",
        icon: MapPin,
      },
    ],
  },

  {
    title: "COMMUNICATION",
    items: [
      {
        label: "Notifications",
        path: "/recruiter/notifications",
        icon: Bell,
      },
      {
        label: "Messages",
        path: "/recruiter/messages",
        icon: MessageSquare,
        disabled: true,
        disabledReason: "Coming soon",
      },
    ],
  },

  {
    title: "ACCOUNT",
    items: [
      {
        label: "My Profile",
        path: "/recruiter/profile",
        icon: UserRound,
      },
    ],
  },
];
