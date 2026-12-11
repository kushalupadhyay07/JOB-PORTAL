import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  BriefcaseBusiness,
  Plus,
  Users,
  CalendarDays,
  ArrowUpRight,
  Clock3,
  MapPin,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
  getMyJobs,
  getRecruiterInterviews,
} from "../../services/recruiterService";

import recruiterHero from "../../assets/recruiter/recruiter-hero.png";

// ==========================================
// HELPERS
// ==========================================

function formatDate(dateValue) {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatCard({ title, value, description, icon: Icon, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${styles[color]}`}>
          <Icon size={22} />
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-400">{description}</p>
    </div>
  );
}

// ==========================================
// STATUS BADGE
// ==========================================

function JobStatus({ status }) {
  const normalizedStatus = String(status || "unknown").toLowerCase();

  const styles = {
    active: "bg-emerald-50 text-emerald-700",
    closed: "bg-slate-100 text-slate-600",
    expired: "bg-amber-50 text-amber-700",
    deleted: "bg-red-50 text-red-600",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${
        styles[normalizedStatus] || "bg-slate-100 text-slate-600"
      }`}
    >
      {normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)}
    </span>
  );
}

// ==========================================
// MAIN DASHBOARD
// ==========================================

function RecruiterDashboard() {
  const { user } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [interviews, setInterviews] = useState([]);

  const [jobsLoading, setJobsLoading] = useState(true);
  const [interviewsLoading, setInterviewsLoading] = useState(true);

  const [jobsError, setJobsError] = useState("");
  const [interviewsError, setInterviewsError] = useState("");

  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  // ==========================================
  // FETCH JOBS AND INTERVIEWS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const fetchDashboardData = async () => {
      try {
        const jobsPromise = getMyJobs();
        const interviewsPromise = getRecruiterInterviews();

        const [jobsResult, interviewsResult] = await Promise.allSettled([
          jobsPromise,
          interviewsPromise,
        ]);

        if (cancelled) return;

        if (jobsResult.status === "fulfilled") {
          const data = jobsResult.value;

          setJobs(Array.isArray(data.jobs) ? data.jobs : []);
          setJobsError("");
        } else {
          setJobsError(
            jobsResult.reason?.response?.data?.message ||
              "Unable to load your jobs.",
          );
        }

        if (interviewsResult.status === "fulfilled") {
          const data = interviewsResult.value;

          setInterviews(Array.isArray(data.interviews) ? data.interviews : []);

          setInterviewsError("");
        } else {
          setInterviewsError(
            interviewsResult.reason?.response?.data?.message ||
              "Unable to load interviews.",
          );
        }
      } finally {
        if (!cancelled) {
          setJobsLoading(false);
          setInterviewsLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const activeJobs = jobs.filter(
    (job) => job.status === "active" && job.moderationStatus !== "suspended",
  ).length;

  const now = new Date();

  const upcomingInterviews = interviews.filter((interview) => {
    const status = String(interview.status || "").toLowerCase();
    const scheduledDate = new Date(interview.scheduledAt);

    return (
      ["scheduled", "confirmed", "reschedule_requested"].includes(status) &&
      !Number.isNaN(scheduledDate.getTime()) &&
      scheduledDate >= now
    );
  });

  const recentJobs = [...jobs]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  const recentInterviews = [...upcomingInterviews]
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
    .slice(0, 4);

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* WELCOME BANNER */}

      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#e9edff] via-[#e6edff] to-[#cfe4ff] p-6 text-slate-900 shadow-xl shadow-indigo-200/60 sm:p-9">
        {/* Recruiter Illustration */}
        <img
          src={recruiterHero}
          alt="Recruiter reviewing candidate profiles"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Content */}
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex rounded-full border border-indigo-200 bg-white/70 px-3 py-1.5 text-xs font-semibold text-indigo-700 backdrop-blur-sm">
            RECRUITER WORKSPACE
          </span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Welcome back, {firstName}!
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-700 sm:text-base">
            Find the right talent, manage your job openings and keep your hiring
            process moving forward.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/recruiter/jobs/create"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-800"
            >
              <Plus size={17} />
              Post a Job
            </Link>

            <Link
              to="/recruiter/jobs"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-300 bg-white/70 px-5 py-3 text-sm font-bold text-indigo-800 backdrop-blur-sm transition hover:bg-white"
            >
              <BriefcaseBusiness size={17} />
              Manage Jobs
            </Link>
          </div>
        </div>
      </section>

      {/* STATISTICS */}

      <section>
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-900">Hiring Overview</h3>

          <p className="mt-1 text-xs text-slate-500">
            A snapshot of your recruitment activity.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Jobs"
            value={jobsLoading ? "..." : jobsError ? "—" : jobs.length}
            description="Total jobs posted by you"
            icon={BriefcaseBusiness}
            color="blue"
          />

          <StatCard
            title="Active Jobs"
            value={jobsLoading ? "..." : jobsError ? "—" : activeJobs}
            description="Currently active job openings"
            icon={RefreshCw}
            color="emerald"
          />

          <StatCard
            title="Total Interviews"
            value={
              interviewsLoading
                ? "..."
                : interviewsError
                  ? "—"
                  : interviews.length
            }
            description="Interviews scheduled by you"
            icon={Users}
            color="violet"
          />

          <StatCard
            title="Upcoming Interviews"
            value={
              interviewsLoading
                ? "..."
                : interviewsError
                  ? "—"
                  : upcomingInterviews.length
            }
            description="Scheduled future interviews"
            icon={CalendarDays}
            color="amber"
          />
        </div>
      </section>

      {/* RECENT JOBS */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Recent Job Openings
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Keep track of your latest job postings.
            </p>
          </div>

          <Link
            to="/recruiter/jobs"
            className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-700"
          >
            View All
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {jobsLoading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading your jobs...
          </div>
        ) : jobsError ? (
          <div className="py-10 text-center text-sm text-red-600">
            {jobsError}
          </div>
        ) : recentJobs.length > 0 ? (
          <div className="mt-5 divide-y divide-slate-100">
            {recentJobs.map((job) => {
              const location = [
                job.branch?.city || job.location?.city,
                job.branch?.state || job.location?.state,
              ]
                .filter(Boolean)
                .join(", ");

              return (
                <div
                  key={job._id}
                  className="flex flex-wrap items-center justify-between gap-4 py-5"
                >
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate font-bold text-slate-800">
                      {job.title}
                    </h4>

                    <p className="mt-1 text-sm text-slate-500">
                      {job.company?.name || "Company details unavailable"}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400">
                      {location && (
                        <span className="flex items-center gap-1">
                          <MapPin size={13} />
                          {location}
                        </span>
                      )}

                      <span className="flex items-center gap-1">
                        <Clock3 size={13} />
                        Posted {formatDate(job.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <JobStatus status={job.status} />

                    <Link
                      to="/recruiter/jobs"
                      title="Manage jobs"
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <ArrowUpRight size={17} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-10 text-center">
            <BriefcaseBusiness size={32} className="mx-auto text-slate-300" />

            <h4 className="mt-3 font-bold text-slate-800">
              No job openings yet
            </h4>

            <p className="mt-2 text-sm text-slate-500">
              Create your first job opening to start hiring.
            </p>

            <Link
              to="/recruiter/jobs/create"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
            >
              <Plus size={16} />
              Post Your First Job
            </Link>
          </div>
        )}
      </section>

      {/* UPCOMING INTERVIEWS */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Upcoming Interviews
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Stay prepared for your upcoming candidate meetings.
            </p>
          </div>

          <Link
            to="/recruiter/interviews"
            className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-700"
          >
            View All
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {interviewsLoading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading interviews...
          </div>
        ) : interviewsError ? (
          <div className="py-10 text-center text-sm text-red-600">
            {interviewsError}
          </div>
        ) : recentInterviews.length > 0 ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {recentInterviews.map((interview) => {
              const application = interview.application;

              const candidateName =
                application?.applicant?.name ||
                application?.name ||
                "Candidate";

              const jobTitle = application?.job?.title || "Interview";

              return (
                <div
                  key={interview._id}
                  className="rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="truncate font-bold text-slate-800">
                        {candidateName}
                      </h4>

                      <p className="mt-1 truncate text-sm text-slate-500">
                        {jobTitle}
                      </p>
                    </div>

                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600">
                      {interview.status}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={14} />
                      {formatDate(interview.scheduledAt)}
                    </span>

                    <span>{interview.roundName || "Interview"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-10 text-center">
            <CalendarDays size={32} className="mx-auto text-slate-300" />

            <h4 className="mt-3 font-bold text-slate-800">
              No upcoming interviews
            </h4>

            <p className="mt-2 text-sm text-slate-500">
              Your scheduled interviews will appear here.
            </p>
          </div>
        )}
      </section>

      {/* QUICK ACTIONS */}

      <section>
        <h3 className="text-lg font-bold text-slate-900">Quick Actions</h3>

        <p className="mt-1 text-xs text-slate-500">
          Manage your hiring activities.
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Link
            to="/recruiter/jobs/create"
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
          >
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Plus size={22} />
            </div>

            <div>
              <h4 className="font-bold text-slate-800">Post a Job</h4>
              <p className="mt-1 text-xs text-slate-500">
                Create a new opening.
              </p>
            </div>
          </Link>

          <Link
            to="/recruiter/applicants"
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
          >
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <Users size={22} />
            </div>

            <div>
              <h4 className="font-bold text-slate-800">Applicants</h4>
              <p className="mt-1 text-xs text-slate-500">
                Review job applications.
              </p>
            </div>
          </Link>

          <Link
            to="/recruiter/interviews"
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
          >
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CalendarDays size={22} />
            </div>

            <div>
              <h4 className="font-bold text-slate-800">Interviews</h4>
              <p className="mt-1 text-xs text-slate-500">
                Manage candidate interviews.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* FOOTER */}

      <div className="border-t border-slate-200 pt-5 text-center">
        <p className="text-xs text-slate-400">
          Great hiring starts with the right people.
        </p>
      </div>
    </div>
  );
}

export default RecruiterDashboard;
