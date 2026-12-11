import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  BriefcaseBusiness,
  Building2,
  UserRound,
  MapPin,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  ShieldAlert,
  X,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  ExternalLink,
} from "lucide-react";

import {
  getAdminJobs,
  getAdminJobById,
  updateAdminJobModeration,
} from "../../services/adminService";

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [moderationStatus, setModerationStatus] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 10,
  });

  const [selectedJob, setSelectedJob] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [actionJob, setActionJob] = useState(null);
  const [actionType, setActionType] = useState("");
  const [reason, setReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminJobs({
        page,
        limit: 10,
        search,
        status,
        moderationStatus,
      });

      setJobs(response.jobs || []);
      setPagination({
        total: response.pagination?.total || 0,
        totalPages: response.pagination?.totalPages || 1,
        limit: response.pagination?.limit || 10,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [page, search, status, moderationStatus]);

  const openJobDetails = async (jobId) => {
    try {
      setDetailsLoading(true);
      setError("");

      const response = await getAdminJobById(jobId);
      setSelectedJob(response.job || response);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load job details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const openModerationModal = (job, type) => {
    setActionJob(job);
    setActionType(type);
    setReason("");
  };

  const closeModerationModal = () => {
    if (actionLoading) return;
    setActionJob(null);
    setActionType("");
    setReason("");
  };

  const handleModeration = async () => {
    if (!actionJob) return;

    if (actionType === "suspended" && !reason.trim()) {
      setError("Please provide a reason for suspending this job.");
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      await updateAdminJobModeration(actionJob._id, actionType, reason.trim());

      setSuccess(
        actionType === "suspended"
          ? "Job suspended successfully."
          : "Job made visible successfully.",
      );

      setActionJob(null);
      setActionType("");
      setReason("");

      await fetchJobs();

      if (selectedJob?._id === actionJob._id) {
        setSelectedJob((current) =>
          current ? { ...current, moderationStatus: actionType } : null,
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update job moderation.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusStyle = (value) => {
    switch (value) {
      case "active":
      case "visible":
        return "bg-green-50 text-green-700";
      case "suspended":
      case "deleted":
        return "bg-red-50 text-red-700";
      case "closed":
        return "bg-slate-100 text-slate-600";
      case "expired":
        return "bg-amber-50 text-amber-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const formatDate = (date) => {
    return date ? new Date(date).toLocaleDateString() : "—";
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Jobs Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor published jobs and manage job moderation.
          </p>
        </div>

        <button
          onClick={fetchJobs}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Jobs</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {pagination.total}
              </h2>
            </div>
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <BriefcaseBusiness size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Jobs on This Page</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {jobs.length}
              </h2>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Building2 size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* FILTERS */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:grid-cols-3">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search job title..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
        >
          <option value="">All Job Statuses</option>
          <option value="active">Active</option>
          <option value="closed">Closed</option>
          <option value="expired">Expired</option>
          <option value="deleted">Deleted</option>
        </select>

        <select
          value={moderationStatus}
          onChange={(e) => {
            setModerationStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
        >
          <option value="">All Moderation Statuses</option>
          <option value="visible">Visible</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* MESSAGES */}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle size={17} />
          {success}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* JOBS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-slate-800">All Jobs</h2>
          <p className="mt-1 text-xs text-slate-500">
            Showing {jobs.length} of {pagination.total} jobs
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle size={30} className="animate-spin text-violet-600" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="py-16 text-center">
            <BriefcaseBusiness size={38} className="mx-auto text-slate-300" />
            <h3 className="mt-3 font-semibold text-slate-700">No jobs found</h3>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Job</th>
                    <th className="px-5 py-4 font-semibold">Recruiter</th>
                    <th className="px-5 py-4 font-semibold">Job Status</th>
                    <th className="px-5 py-4 font-semibold">Moderation</th>
                    <th className="px-5 py-4 font-semibold">Posted</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {jobs.map((job) => (
                    <tr key={job._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {job.title || "Untitled Job"}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <Building2 size={13} />
                          {job.company?.name || "Company unavailable"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-slate-700">
                          {job.recruiter?.name || "—"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {job.recruiter?.email || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(job.status)}`}
                        >
                          {job.status || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(job.moderationStatus)}`}
                        >
                          {job.moderationStatus || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {formatDate(job.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openJobDetails(job._id)}
                            title="View job details"
                            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                          >
                            <Eye size={17} />
                          </button>

                          {job.moderationStatus === "suspended" ? (
                            <button
                              onClick={() =>
                                openModerationModal(job, "visible")
                              }
                              title="Make job visible"
                              className="rounded-lg bg-green-50 p-2 text-green-700 hover:bg-green-100"
                            >
                              <CheckCircle size={17} />
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                openModerationModal(job, "suspended")
                              }
                              title="Suspend job"
                              className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                            >
                              <ShieldAlert size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Page {page} of {pagination.totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((current) => current - 1)}
                  disabled={page <= 1 || loading}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  onClick={() => setPage((current) => current + 1)}
                  disabled={page >= pagination.totalPages || loading}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* JOB DETAILS MODAL */}
      {(selectedJob || detailsLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">Job Details</h2>
              <button
                onClick={() => setSelectedJob(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex justify-center py-12">
                <LoaderCircle
                  size={28}
                  className="animate-spin text-violet-600"
                />
              </div>
            ) : (
              selectedJob && (
                <div className="mt-5 space-y-5">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">
                      {selectedJob.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {selectedJob.company?.name || "Company unavailable"}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Job Type</p>
                      <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                        {selectedJob.jobType || "—"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Work Mode</p>
                      <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                        {selectedJob.workMode || "—"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Recruiter</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {selectedJob.recruiter?.name || "—"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Location</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {[
                          selectedJob.location?.city,
                          selectedJob.location?.state,
                          selectedJob.location?.country,
                        ]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Job Status</p>
                      <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                        {selectedJob.status || "—"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">
                        Moderation Status
                      </p>
                      <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                        {selectedJob.moderationStatus || "—"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-800">
                      Job Description
                    </h4>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                      {selectedJob.description || "No description available."}
                    </p>
                  </div>

                  {selectedJob.skills?.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-slate-800">Skills</h4>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedJob.skills.map((skill, index) => (
                          <span
                            key={`${skill}-${index}`}
                            className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* MODERATION MODAL */}
      {actionJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                {actionType === "suspended"
                  ? "Suspend Job"
                  : "Restore Job Visibility"}
              </h2>

              <button
                onClick={closeModerationModal}
                disabled={actionLoading}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-600">
              {actionType === "suspended"
                ? `Are you sure you want to suspend "${actionJob.title}"?`
                : `Are you sure you want to make "${actionJob.title}" visible again?`}
            </p>

            {actionType === "suspended" && (
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                placeholder="Enter reason for suspending this job..."
                className="mt-4 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={closeModerationModal}
                disabled={actionLoading}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleModeration}
                disabled={
                  actionLoading ||
                  (actionType === "suspended" && !reason.trim())
                }
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${
                  actionType === "suspended"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {actionLoading && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Jobs;
