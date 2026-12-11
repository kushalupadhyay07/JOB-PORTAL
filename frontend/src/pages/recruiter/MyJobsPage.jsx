import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  MapPin,
  Clock3,
  Search,
  Plus,
  Users,
  CalendarDays,
  XCircle,
  Ban,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import {
  getMyJobs,
  closeMyJob,
  deactivateMyJob,
} from "../../services/recruiterService";

const statusStyles = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  closed: "bg-gray-100 text-gray-600 ring-gray-500/20",
  expired: "bg-amber-50 text-amber-700 ring-amber-600/20",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
        statusStyles[status] || "bg-gray-100 text-gray-600 ring-gray-500/20"
      }`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {status || "Unknown"}
    </span>
  );
}

function SummaryCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-gray-900">{value}</h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

function MyJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionJobId, setActionJobId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyJobs();
      const jobsData = Array.isArray(response) ? response : response.jobs || [];

      setJobs(jobsData);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        job.title?.toLowerCase().includes(searchText) ||
        job.company?.name?.toLowerCase().includes(searchText) ||
        job.location?.city?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || job.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [jobs, search, statusFilter]);

  const activeJobs = jobs.filter((job) => job.status === "active").length;
  const closedJobs = jobs.filter((job) => job.status === "closed").length;
  const expiredJobs = jobs.filter((job) => job.status === "expired").length;

  const handleCloseJob = async (job) => {
    try {
      setActionJobId(job._id);
      setError("");
      setNotice("");

      const response = await closeMyJob(job._id);

      setJobs((prev) =>
        prev.map((item) =>
          item._id === job._id
            ? { ...item, status: response.job?.status || "closed" }
            : item,
        ),
      );

      setNotice(response.message || "Job closed successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to close this job.");
    } finally {
      setActionJobId(null);
    }
  };

  const handleDeactivateJob = async (job) => {
    try {
      setActionJobId(job._id);
      setError("");
      setNotice("");

      const response = await deactivateMyJob(job._id);

      setJobs((prev) => prev.filter((item) => item._id !== job._id));

      setNotice(response.message || "Job deactivated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to deactivate this job.");
    } finally {
      setActionJobId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-600">
              Hiring Management
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              My Jobs
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage your job postings and track their status.
            </p>
          </div>

          <Link
            to="/recruiter/jobs/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md"
          >
            <Plus size={19} />
            Post a Job
          </Link>
        </div>

        {/* NOTIFICATIONS */}
        {notice && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <span>{notice}</span>
            <button onClick={() => setNotice("")}>
              <XCircle size={18} />
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <XCircle size={18} />
            </button>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Jobs"
            value={jobs.length}
            icon={BriefcaseBusiness}
            color="bg-blue-50 text-blue-600"
          />

          <SummaryCard
            title="Active Jobs"
            value={activeJobs}
            icon={Users}
            color="bg-emerald-50 text-emerald-600"
          />

          <SummaryCard
            title="Closed Jobs"
            value={closedJobs}
            icon={Ban}
            color="bg-gray-100 text-gray-600"
          />

          <SummaryCard
            title="Expired Jobs"
            value={expiredJobs}
            icon={CalendarDays}
            color="bg-amber-50 text-amber-600"
          />
        </div>

        {/* JOB LIST SECTION */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          {/* FILTER HEADER */}
          <div className="border-b border-gray-100 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  All Job Postings
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {filteredJobs.length} job(s) found
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search jobs..."
                    className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="closed">Closed</option>
                  <option value="expired">Expired</option>
                </select>

                <button
                  onClick={fetchJobs}
                  disabled={loading}
                  title="Refresh jobs"
                  className="flex items-center justify-center rounded-xl border border-gray-200 px-3 py-2.5 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  <RefreshCw size={17} />
                </button>
              </div>
            </div>
          </div>

          {/* JOB LIST */}
          <div className="p-4 sm:p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                <LoaderCircle
                  className="animate-spin text-blue-600"
                  size={30}
                />
                <p className="mt-3 text-sm">Loading your jobs...</p>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="rounded-2xl bg-blue-50 p-5 text-blue-600">
                  <BriefcaseBusiness size={32} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  {jobs.length === 0
                    ? "No jobs posted yet"
                    : "No matching jobs"}
                </h3>

                <p className="mt-2 max-w-sm text-sm text-gray-500">
                  {jobs.length === 0
                    ? "Start hiring by creating your first job posting."
                    : "Try changing your search or status filter."}
                </p>

                {jobs.length === 0 && (
                  <Link
                    to="/recruiter/jobs/create"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <Plus size={18} />
                    Create Your First Job
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredJobs.map((job) => (
                  <div
                    key={job._id}
                    className="group rounded-2xl border border-gray-100 p-4 transition hover:border-blue-200 hover:shadow-md sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                      {/* JOB INFORMATION */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-base font-bold text-gray-900 transition group-hover:text-blue-700 sm:text-lg">
                            {job.title}
                          </h3>
                          <StatusBadge status={job.status} />
                        </div>

                        <p className="mt-1 text-sm font-medium text-gray-500">
                          {job.company?.name || "Company"}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-xs text-gray-500 sm:text-sm">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={15} />
                            {job.location?.city ||
                              job.branch?.city ||
                              "Location not specified"}
                          </span>

                          <span className="inline-flex items-center gap-1.5 capitalize">
                            <BriefcaseBusiness size={15} />
                            {job.jobType?.replace("-", " ") || "Job"}
                          </span>

                          <span className="inline-flex items-center gap-1.5 capitalize">
                            <Clock3 size={15} />
                            {job.workMode || "Not specified"}
                          </span>

                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays size={15} />
                            {job.createdAt
                              ? new Date(job.createdAt).toLocaleDateString()
                              : "Date unavailable"}
                          </span>
                        </div>
                      </div>

                      {/* ACTIONS */}
                      <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4 lg:border-0 lg:pt-0">
                        {/* EDIT JOB */}
                        <Link
                          to={`/recruiter/jobs/${job._id}/edit`}
                          className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 sm:text-sm"
                        >
                          Edit Job
                        </Link>

                        {job.status === "active" && (
                          <button
                            onClick={() =>
                              setConfirmAction({ type: "close", job })
                            }
                            disabled={actionJobId === job._id}
                            className="rounded-lg border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-50 disabled:opacity-50 sm:text-sm"
                          >
                            {actionJobId === job._id
                              ? "Please wait..."
                              : "Close"}
                          </button>
                        )}

                        <button
                          onClick={() =>
                            setConfirmAction({ type: "deactivate", job })
                          }
                          disabled={actionJobId === job._id}
                          title="Deactivate job"
                          className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <Ban size={17} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CONFIRMATION MODAL */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div
              className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${
                confirmAction.type === "close"
                  ? "bg-amber-50 text-amber-600"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {confirmAction.type === "close" ? (
                <XCircle size={24} />
              ) : (
                <Ban size={24} />
              )}
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              {confirmAction.type === "close"
                ? "Close this job?"
                : "Deactivate this job?"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to{" "}
              {confirmAction.type === "close" ? "close" : "deactivate"}{" "}
              <strong className="text-gray-800">
                {confirmAction.job.title}
              </strong>
              ?
              {confirmAction.type === "close"
                ? " Candidates will no longer be able to apply."
                : " This job will be removed from your jobs list."}
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setConfirmAction(null)}
                disabled={actionJobId === confirmAction.job._id}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={async () => {
                  const action = confirmAction;
                  setConfirmAction(null);

                  if (action.type === "close") {
                    await handleCloseJob(action.job);
                  } else {
                    await handleDeactivateJob(action.job);
                  }
                }}
                disabled={actionJobId === confirmAction.job._id}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 ${
                  confirmAction.type === "close"
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {actionJobId === confirmAction.job._id
                  ? "Processing..."
                  : confirmAction.type === "close"
                    ? "Yes, Close Job"
                    : "Yes, Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyJobsPage;
