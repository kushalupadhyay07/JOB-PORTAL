import { Link } from "react-router-dom";
import {
  Users,
  BriefcaseBusiness,
  Building2,
  ShieldCheck,
  ArrowUpRight,
  UserRoundCheck,
  GitBranch,
  Clock3,
  ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";

import adminHeroArt from "../../assets/admin-hero-art.png";

import {
  getAdminUsers,
  getAdminJobs,
  getAdminRecruiters,
  getAdminCompanyRequests,
  getAdminRecruiterRequests,
  getAdminBranchRequests,
} from "../../services/adminService";

const verificationItems = [
  {
    title: "Company Requests",
    description: "Review new company registrations",
    path: "/admin/company-requests",
    icon: Building2,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    title: "Recruiter Requests",
    description: "Review recruiter-company associations",
    path: "/admin/recruiter-requests",
    icon: ShieldCheck,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
  },
  {
    title: "Branch Requests",
    description: "Review new branch registrations",
    path: "/admin/branch-requests",
    icon: GitBranch,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
];

function AdminDashboard() {
  const [stats, setStats] = useState({
    users: null,
    recruiters: null,
    jobs: null,
    companyRequests: null,
    recruiterRequests: null,
    branchRequests: null,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          usersRes,
          recruitersRes,
          jobsRes,
          companyRequestsRes,
          recruiterRequestsRes,
          branchRequestsRes,
        ] = await Promise.all([
          getAdminUsers({ limit: 1 }),
          getAdminRecruiters(),
          getAdminJobs({ limit: 1 }),
          getAdminCompanyRequests(),
          getAdminRecruiterRequests(),
          getAdminBranchRequests(),
        ]);

        setStats({
          users: usersRes.total,
          recruiters: recruitersRes.count,
          jobs: jobsRes.count,
          companyRequests: companyRequestsRes.count,
          recruiterRequests: recruiterRequestsRes.count,
          branchRequests: branchRequestsRes.count,
        });
      } catch (err) {
        console.error("Admin dashboard error:", err);

        setError(
          err.response?.data?.message || "Unable to load dashboard statistics.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const pendingRequests =
    stats.companyRequests !== null &&
    stats.recruiterRequests !== null &&
    stats.branchRequests !== null
      ? stats.companyRequests + stats.recruiterRequests + stats.branchRequests
      : null;

  const overviewCards = [
    {
      title: "Total Users",
      value: stats.users,
      description: "Registered platform users",
      icon: Users,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Total Recruiters",
      value: stats.recruiters,
      description: "Recruiter accounts",
      icon: UserRoundCheck,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-600",
    },
    {
      title: "Total Jobs",
      value: stats.jobs,
      description: "Jobs posted on platform",
      icon: BriefcaseBusiness,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      title: "Pending Requests",
      value: pendingRequests,
      description: "Awaiting admin review",
      icon: Clock3,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* WELCOME BANNER */}
      <section className="relative isolate min-h-[300px] overflow-hidden rounded-[26px] bg-[#0D1535] shadow-lg shadow-indigo-950/10 sm:min-h-[320px]">
        <img
          src={adminHeroArt}
          alt=""
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 -z-[5] bg-gradient-to-r from-[#080F2D]/95 via-[#101344]/80 to-transparent" />

        <div className="relative z-10 flex min-h-[300px] items-center px-6 py-10 sm:min-h-[320px] sm:px-10 lg:px-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-300/25 bg-violet-400/10 px-4 py-2 text-[11px] font-bold tracking-wide text-violet-200">
              <ShieldCheck size={14} />
              ADMIN CONTROL CENTER
            </span>

            <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[42px]">
              Welcome back, Admin!
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Manage your platform, review verification requests and monitor
              everything happening across your job portal.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/admin/company-requests"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500"
              >
                Review Requests
                <ArrowUpRight size={17} />
              </Link>

              <Link
                to="/admin/users"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                Manage Users
                <Users size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORM OVERVIEW */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            Platform Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            A quick snapshot of your platform.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {overviewCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconBg}`}
                  >
                    <Icon size={21} className={card.iconColor} />
                  </div>
                </div>

                <h3 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900">
                  {loading
                    ? "..."
                    : card.value === null
                      ? "—"
                      : card.value.toLocaleString("en-IN")}
                </h3>

                <p className="mt-2 text-xs text-slate-400">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* VERIFICATION REQUESTS */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Verification Management
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Review and manage incoming verification requests.
            </p>
          </div>

          <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
            Admin Actions
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {verificationItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className="group flex items-center gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-violet-200 hover:bg-violet-50/40"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
                >
                  <Icon size={22} className={item.iconColor} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-800">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {item.description}
                  </p>
                </div>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-violet-600"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* PLATFORM MANAGEMENT */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
              <Users size={21} className="text-blue-600" />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">User Management</h2>

              <p className="text-xs text-slate-500">
                Manage platform accounts and access.
              </p>
            </div>
          </div>

          <Link
            to="/admin/users"
            className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-violet-600 hover:text-violet-700"
          >
            Explore Users
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
              <BriefcaseBusiness size={21} className="text-emerald-600" />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">Job Management</h2>

              <p className="text-xs text-slate-500">
                Monitor and moderate platform job listings.
              </p>
            </div>
          </div>

          <Link
            to="/admin/jobs"
            className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-violet-600 hover:text-violet-700"
          >
            Explore Jobs
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
