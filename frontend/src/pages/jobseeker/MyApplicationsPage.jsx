import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  MapPin,
  Clock3,
  ArrowUpRight,
  RotateCcw,
  LoaderCircle,
  FileText,
  Inbox,
  AlertCircle,
  X,
  AlertTriangle,
} from "lucide-react";

import {
  getMyApplications,
  withdrawApplication,
} from "../../services/applicationService";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const formatDate = (value) => {
  if (!value) return "Date not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatLabel = (value = "") => {
  return value
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getInitials = (name = "") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

const statusStyles = {
  applied: "bg-blue-50 text-blue-700 border-blue-200",
  shortlisted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  selected: "bg-violet-50 text-violet-700 border-violet-200",
  withdrawn: "bg-slate-100 text-slate-600 border-slate-200",
};

// ==========================================
// MAIN COMPONENT
// ==========================================

function MyApplicationsPage() {
  const location = useLocation();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [withdrawingId, setWithdrawingId] = useState(null);

  // Custom confirmation modal state
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [selectedApplicationId, setSelectedApplicationId] = useState(null);

  // ========================================
  // FETCH APPLICATIONS
  // ========================================

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyApplications();

      setApplications(data.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your applications. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // ========================================
  // OPEN WITHDRAW MODAL
  // ========================================

  const handleWithdraw = (applicationId) => {
    setSelectedApplicationId(applicationId);
    setShowWithdrawModal(true);
    setError("");
    setSuccess("");
  };

  // ========================================
  // CLOSE WITHDRAW MODAL
  // ========================================

  const closeWithdrawModal = () => {
    if (withdrawingId) return;

    setShowWithdrawModal(false);
    setSelectedApplicationId(null);
  };

  // ========================================
  // CONFIRM WITHDRAW APPLICATION
  // ========================================

  const confirmWithdraw = async () => {
    if (!selectedApplicationId) return;

    const applicationId = selectedApplicationId;

    try {
      setWithdrawingId(applicationId);
      setError("");
      setSuccess("");

      const data = await withdrawApplication(applicationId);

      setApplications((previous) =>
        previous.map((application) =>
          application._id === applicationId
            ? {
                ...application,
                status: data.application?.status || "withdrawn",
              }
            : application,
        ),
      );

      setSuccess(data.message || "Application withdrawn successfully.");

      setShowWithdrawModal(false);
      setSelectedApplicationId(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to withdraw application.",
      );

      setShowWithdrawModal(false);
      setSelectedApplicationId(null);
    } finally {
      setWithdrawingId(null);
    }
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-indigo-600"
          />

          <p className="mt-4 text-sm font-semibold text-slate-500">
            Loading your applications...
          </p>
        </div>
      </div>
    );
  }

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
            <FileText size={14} />
            Jobseeker Workspace
          </span>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">
            My Applications
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Track your job applications and stay updated on their progress.
          </p>
        </div>

        <Link
          to="/jobseeker/jobs"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
        >
          Find Jobs
          <ArrowUpRight size={17} />
        </Link>
      </div>

      {/* SUMMARY */}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <BriefcaseBusiness size={21} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Total Applications</p>

              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {applications.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CalendarDays size={21} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Shortlisted Applications</p>

              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {
                  applications.filter(
                    (application) => application.status === "shortlisted",
                  ).length
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} className="shrink-0" />
          {error}
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700"
        >
          {success}
        </div>
      )}

      {/* APPLICATION LIST */}

      {applications.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
            <Inbox size={32} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No Applications Yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            You haven't applied for any jobs yet. Explore opportunities and
            submit your first application.
          </p>

          <Link
            to="/jobseeker/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
          >
            Explore Jobs
            <ArrowUpRight size={17} />
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {applications.map((application) => {
            const job = application.job;

            const companyName = job?.company?.name || "Company not specified";

            const applicationStatus = application.status || "applied";

            const badgeClass =
              statusStyles[applicationStatus] ||
              "bg-slate-100 text-slate-600 border-slate-200";

            const locationParts = [
              job?.location?.city || job?.branch?.city,
              job?.location?.state || job?.branch?.state,
              job?.location?.country || job?.branch?.country,
            ].filter(Boolean);

            const jobLocation =
              locationParts.join(", ") || "Location not specified";

            const canWithdraw = ["applied", "shortlisted"].includes(
              applicationStatus,
            );

            return (
              <article
                key={application._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="p-5 sm:p-6">
                  {/* CARD HEADER */}

                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex min-w-0 items-start gap-4">
                      {/* COMPANY AVATAR */}

                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-lg font-extrabold text-indigo-700">
                        {getInitials(companyName)}
                      </div>

                      <div className="min-w-0">
                        <h2 className="break-words text-lg font-bold text-slate-900">
                          {job?.title || "Job no longer available"}
                        </h2>

                        <p className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-600">
                          <Building2
                            size={15}
                            className="shrink-0 text-indigo-500"
                          />

                          {companyName}
                        </p>
                      </div>
                    </div>

                    {/* STATUS */}

                    <span
                      className={`inline-flex w-fit shrink-0 items-center rounded-full border px-3 py-1.5 text-xs font-bold ${badgeClass}`}
                    >
                      {formatLabel(applicationStatus)}
                    </span>
                  </div>

                  {/* JOB INFORMATION */}

                  <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-100 pt-5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays size={15} className="text-indigo-500" />
                      Applied: {formatDate(application.appliedAt)}
                    </span>

                    {job?.jobType && (
                      <span className="inline-flex items-center gap-2">
                        <BriefcaseBusiness
                          size={15}
                          className="text-indigo-500"
                        />

                        {formatLabel(job.jobType)}
                      </span>
                    )}

                    {job?.workMode && (
                      <span className="inline-flex items-center gap-2">
                        <Clock3 size={15} className="text-indigo-500" />

                        {formatLabel(job.workMode)}
                      </span>
                    )}

                    <span className="inline-flex items-center gap-2">
                      <MapPin size={15} className="text-indigo-500" />

                      {jobLocation}
                    </span>
                  </div>

                  {/* ACTIONS */}

                  <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    {job?._id ? (
                      <Link
                        to={`/jobseeker/jobs/${job._id}`}
                        state={{
                          from: `${location.pathname}${location.search}`,
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
                      >
                        View Job Details
                        <ArrowUpRight size={16} />
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-400">
                        Job details are no longer available.
                      </span>
                    )}

                    {canWithdraw && (
                      <button
                        type="button"
                        onClick={() => handleWithdraw(application._id)}
                        disabled={withdrawingId === application._id}
                        className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {withdrawingId === application._id ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                          <RotateCcw size={16} />
                        )}

                        {withdrawingId === application._id
                          ? "Withdrawing..."
                          : "Withdraw Application"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* =====================================
          CUSTOM WITHDRAW CONFIRMATION MODAL
      ====================================== */}

      {showWithdrawModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !withdrawingId) {
              closeWithdrawModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="withdraw-modal-title"
            className="relative w-full max-w-md animate-in fade-in zoom-in-95 duration-200 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7"
          >
            {/* CLOSE BUTTON */}

            <button
              type="button"
              onClick={closeWithdrawModal}
              disabled={Boolean(withdrawingId)}
              className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Close confirmation"
            >
              <X size={20} />
            </button>

            {/* WARNING ICON */}

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle size={28} />
            </div>

            {/* MODAL CONTENT */}

            <h2
              id="withdraw-modal-title"
              className="mt-5 text-xl font-extrabold text-slate-900"
            >
              Withdraw Application?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to withdraw this job application? You may
              lose your opportunity to be considered for this position.
            </p>

            <p className="mt-3 text-xs font-medium text-slate-400">
              This action will update your application status to withdrawn.
            </p>

            {/* MODAL ACTIONS */}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeWithdrawModal}
                disabled={Boolean(withdrawingId)}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmWithdraw}
                disabled={Boolean(withdrawingId)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {withdrawingId ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Withdrawing...
                  </>
                ) : (
                  <>
                    <RotateCcw size={17} />
                    Yes, Withdraw
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyApplicationsPage;
