import {
  LayoutDashboard,
  Search,
  MapPin,
  Building2,
  UserRound,
  Bookmark,
  FileText,
  Bell,
  MessageCircle,
  CalendarDays,
  BrainCircuit,
  FileUser,
  Settings,
} from "lucide-react";

export const jobseekerNavigation = [
  {
    title: "WORKSPACE",
    items: [
      {
        label: "Overview",
        path: "/jobseeker",
        icon: LayoutDashboard,
        exact: true,
      },
    ],
  },
  {
    title: "DISCOVER OPPORTUNITIES",
    items: [
      {
        label: "Find Jobs",
        path: "/jobseeker/jobs",
        icon: Search,
      },
      {
        label: "Nearby Jobs",
        path: "/jobseeker/nearby-jobs",
        icon: MapPin,
      },
      {
        label: "Companies & Jobs",
        path: "/jobseeker/companies",
        icon: Building2,
      },
    ],
  },
  {
    title: "MY CAREER",
    items: [
      {
        label: "My Profile",
        path: "/jobseeker/profile",
        icon: UserRound,
      },
      {
        label: "Saved Jobs",
        path: "/jobseeker/saved-jobs",
        icon: Bookmark,
      },
      {
        label: "My Applications",
        path: "/jobseeker/applications",
        icon: FileText,
      },
      {
        label: "Interviews",
        path: "/jobseeker/interviews",
        icon: CalendarDays,
      },
    ],
  },
  {
    title: "COMMUNICATION",
    items: [
      {
        label: "Notifications",
        path: "/jobseeker/notifications",
        icon: Bell,
      },
      {
        label: "Messages",
        icon: MessageCircle,
        comingSoon: true,
      },
    ],
  },
  {
    title: "AI CAREER TOOLS",
    items: [
      {
        label: "AI Resume Analyzer",
        icon: BrainCircuit,
        comingSoon: true,
      },
      {
        label: "Resume Builder",
        icon: FileUser,
        comingSoon: true,
      },
    ],
  },
];
