import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  Video,
  MapPin,
  Phone,
  UserRound,
  BriefcaseBusiness,
  CheckCircle2,
  XCircle,
  CalendarClock,
  Search,
  RefreshCw,
  Loader2,
  ExternalLink,
  AlertCircle,
  X,
  Sparkles,
  Building2,
  ShieldCheck,
} from "lucide-react";

import {
  getRecruiterInterviews,
  rescheduleInterview,
  cancelInterview,
  completeInterview,
} from "../../services/recruiterService";

const formatDate = (date) => {
  if (!date || Number.isNaN(new Date(date).getTime())) {
    return "Date unavailable";
  }

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date || Number.isNaN(new Date(date).getTime())) {
    return "Time unavailable";
  }

  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const isUpcoming = (date) => new Date(date) > new Date();

const statusStyles = {
  scheduled: "bg-blue-50 text-blue-700 border-blue-200",
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  reschedule_requested: "bg-amber-50 text-amber-700 border-amber-200",
  completed: "bg-violet-50 text-violet-700 border-violet-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200",
  no_show: "bg-slate-100 text-slate-600 border-slate-200",
};

const statusLabels = {
  scheduled: "Scheduled",
  confirmed: "Confirmed",
  reschedule_requested: "Reschedule Requested",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No Show",
};

const getInterviewIcon = (type) => {
  if (type === "online") return Video;
  if (type === "phone") return Phone;
  return MapPin;
};

export default function InterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [modal, setModal] = useState(null);
  const [completeModal, setCompleteModal] = useState(null);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [completingId, setCompletingId] = useState(null);

  const [newDate, setNewDate] = useState("");
  const [cancellationReason, setCancellationReason] = useState("");

  const fetchInterviews = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await getRecruiterInterviews();
      setInterviews(response.interviews || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load interviews.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  const stats = useMemo(() => {
    return {
      total: interviews.length,
      upcoming: interviews.filter(
        (item) =>
          isUpcoming(item.scheduledAt) &&
          !["cancelled", "completed", "no_show"].includes(item.status),
      ).length,
      confirmed: interviews.filter((item) => item.status === "confirmed")
        .length,
      completed: interviews.filter((item) => item.status === "completed")
        .length,
    };
  }, [interviews]);

  const filteredInterviews = useMemo(() => {
    return interviews.filter((item) => {
      const applicant = item.application?.applicant?.name || "";
      const jobTitle = item.application?.job?.title || "";
      const company = item.application?.job?.company?.name || "";

      const searchText =
        `${applicant} ${jobTitle} ${company} ${item.roundName}`.toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      let matchesFilter = true;

      if (activeFilter === "upcoming") {
        matchesFilter =
          isUpcoming(item.scheduledAt) &&
          !["cancelled", "completed", "no_show"].includes(item.status);
      } else if (activeFilter !== "all") {
        matchesFilter = item.status === activeFilter;
      }

      return matchesSearch && matchesFilter;
    });
  }, [interviews, search, activeFilter]);

  const openRescheduleModal = (interview) => {
    setActionError("");
    setNewDate("");
    setModal({ type: "reschedule", interview });
  };

  const openCancelModal = (interview) => {
    setActionError("");
    setCancellationReason("");
    setModal({ type: "cancel", interview });
  };

  const closeModal = () => {
    if (actionLoading) return;

    setModal(null);
    setActionError("");
  };

  const handleReschedule = async (e) => {
    e.preventDefault();

    if (!modal || !newDate) {
      setActionError("Please select a new interview date and time.");
      return;
    }

    const selectedDate = new Date(newDate);

    if (selectedDate <= new Date()) {
      setActionError("Please select a future date and time.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      await rescheduleInterview(
        modal.interview._id,
        selectedDate.toISOString(),
      );

      setModal(null);
      await fetchInterviews(true);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to reschedule interview.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async (e) => {
    e.preventDefault();

    if (!cancellationReason.trim()) {
      setActionError("Please enter a cancellation reason.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      await cancelInterview(modal.interview._id, cancellationReason.trim());

      setModal(null);
      await fetchInterviews(true);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to cancel interview.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Complete interview after confirmation
  const handleComplete = async () => {
    if (!completeModal) return;

    try {
      setCompletingId(completeModal._id);
      setError("");

      await completeInterview(completeModal._id);

      setCompleteModal(null);
      await fetchInterviews(true);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to complete interview.");
    } finally {
      setCompletingId(null);
    }
  };

  const closeCompleteModal = () => {
    if (completingId) return;
    setCompleteModal(null);
  };

  const filters = [
    { label: "All Interviews", value: "all" },
    { label: "Upcoming", value: "upcoming" },
    { label: "Scheduled", value: "scheduled" },
    { label: "Confirmed", value: "confirmed" },
    { label: "Completed", value: "completed" },
    { label: "Cancelled", value: "cancelled" },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-violet-600" size={38} />
          <p className="mt-3 text-sm text-slate-500">
            Loading your interviews...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-violet-600">
            <Sparkles size={16} />
            Hiring Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Interviews
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your candidate interviews, schedules and outcomes.
          </p>
        </div>

        <button
          onClick={() => fetchInterviews(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Interviews"
          value={stats.total}
          subtitle="All scheduled interviews"
          icon={CalendarDays}
          color="violet"
        />

        <StatCard
          title="Upcoming"
          value={stats.upcoming}
          subtitle="Interviews ahead"
          icon={CalendarClock}
          color="blue"
        />

        <StatCard
          title="Confirmed"
          value={stats.confirmed}
          subtitle="Confirmed by candidates"
          icon={CheckCircle2}
          color="emerald"
        />

        <StatCard
          title="Completed"
          value={stats.completed}
          subtitle="Successfully completed"
          icon={UserRound}
          color="amber"
        />
      </div>

      {/* Search and Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="relative mb-4">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by candidate, job or company..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeFilter === filter.value
                  ? "bg-violet-600 text-white shadow-md shadow-violet-200"
                  : "bg-slate-100 text-slate-600 hover:bg-violet-50 hover:text-violet-700"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interview List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Interview Schedule
          </h2>

          <span className="rounded-lg bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
            {filteredInterviews.length} found
          </span>
        </div>

        {filteredInterviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <CalendarDays size={27} />
            </div>

            <h3 className="mt-4 font-bold text-slate-800">
              No interviews found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Interviews matching your search or filter will appear here.
            </p>
          </div>
        ) : (
          filteredInterviews.map((interview) => {
            const application = interview.application || {};
            const applicant = application.applicant || {};
            const job = application.job || {};
            const company = job.company || {};
            const InterviewIcon = getInterviewIcon(interview.interviewType);

            const canManage = !["cancelled", "completed", "no_show"].includes(
              interview.status,
            );

            return (
              <div
                key={interview._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-violet-200 hover:shadow-md"
              >
                <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">
                  {/* Candidate Details */}
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-blue-100 text-lg font-bold text-violet-700">
                      {(applicant.name || "C").charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900">
                          {applicant.name || "Candidate"}
                        </h3>

                        <span
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                            statusStyles[interview.status] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {statusLabels[interview.status] || interview.status}
                        </span>
                      </div>

                      <p className="mt-1 break-all text-sm text-slate-500">
                        {applicant.email || "Email not available"}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600">
                        <span className="flex items-center gap-1.5">
                          <BriefcaseBusiness
                            size={15}
                            className="text-violet-500"
                          />
                          {job.title || "Job title unavailable"}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Building2 size={15} className="text-violet-500" />
                          {company.name || "Company"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Interview Details */}
                  <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 sm:min-w-[300px]">
                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Interview Date
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-800">
                        <CalendarDays size={15} className="text-violet-600" />
                        {formatDate(interview.scheduledAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400">Time</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-800">
                        <Clock size={15} className="text-violet-600" />
                        {formatTime(interview.scheduledAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Interview Round
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {interview.roundName}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Duration
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {interview.duration} minutes
                      </p>
                    </div>

                    <div className="col-span-2 flex items-center gap-2 border-t border-slate-200 pt-3 text-sm font-medium text-slate-600">
                      <InterviewIcon size={16} className="text-violet-600" />
                      {interview.interviewType === "online"
                        ? "Online Interview"
                        : interview.interviewType === "phone"
                          ? "Phone Interview"
                          : "In-person Interview"}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 lg:w-[150px] lg:flex-col">
                    {interview.interviewType === "online" &&
                      interview.meetingLink && (
                        <a
                          href={interview.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                        >
                          <ExternalLink size={15} />
                          Meeting Link
                        </a>
                      )}

                    {interview.status === "confirmed" && (
                      <button
                        onClick={() => setCompleteModal(interview)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                      >
                        <CheckCircle2 size={15} />
                        Mark Complete
                      </button>
                    )}

                    {canManage && (
                      <>
                        <button
                          onClick={() => openRescheduleModal(interview)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-50 px-3 py-2.5 text-xs font-bold text-violet-700 transition hover:bg-violet-100"
                        >
                          <CalendarClock size={15} />
                          Reschedule
                        </button>

                        <button
                          onClick={() => openCancelModal(interview)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
                        >
                          <XCircle size={15} />
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {interview.status === "cancelled" &&
                  interview.cancellationReason && (
                    <div className="border-t border-rose-100 bg-rose-50 px-5 py-3 text-sm text-rose-700">
                      <strong>Cancellation reason:</strong>{" "}
                      {interview.cancellationReason}
                    </div>
                  )}

                {interview.notes && (
                  <div className="border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
                    <strong className="text-slate-700">Notes:</strong>{" "}
                    {interview.notes}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Reschedule / Cancel Modal */}
      {modal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-md">
          <div className="my-auto w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {modal.type === "reschedule"
                    ? "Reschedule Interview"
                    : "Cancel Interview"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {modal.type === "reschedule"
                    ? "Choose a new date and time."
                    : "Please provide a reason for cancellation."}
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={actionLoading}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            {actionError && (
              <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                {actionError}
              </div>
            )}

            {modal.type === "reschedule" ? (
              <form onSubmit={handleReschedule} className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    New Date & Time
                  </span>

                  <input
                    type="datetime-local"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    min={new Date(Date.now() + 60000)
                      .toISOString()
                      .slice(0, 16)}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={actionLoading}
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="flex-1 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-60"
                  >
                    {actionLoading ? "Saving..." : "Confirm"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCancel} className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    Cancellation Reason
                  </span>

                  <textarea
                    rows={4}
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    placeholder="Explain why this interview is being cancelled..."
                    required
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                  />
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={actionLoading}
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                  >
                    {actionLoading ? "Cancelling..." : "Cancel Interview"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Full Screen Mark Complete Confirmation Modal */}
      {completeModal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-md"
          onClick={closeCompleteModal}
        >
          <div
            className="relative my-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal top accent */}
            <div className="h-2 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500" />

            <div className="p-6 text-center sm:p-8">
              <button
                onClick={closeCompleteModal}
                disabled={!!completingId}
                className="absolute right-4 top-5 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close confirmation"
              >
                <X size={20} />
              </button>

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
                <ShieldCheck size={38} strokeWidth={1.8} />
              </div>

              <h2 className="mt-7 text-2xl font-extrabold tracking-tight text-slate-900">
                Complete Interview?
              </h2>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
                Are you sure you want to mark this interview as completed? This
                will update the interview status.
              </p>

              <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Interview Details
                </p>

                <p className="mt-2 font-bold text-slate-900">
                  {completeModal.roundName || "Interview"}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {completeModal.application?.applicant?.name || "Candidate"}
                </p>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    {formatDate(completeModal.scheduledAt)}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Clock size={14} />
                    {formatTime(completeModal.scheduledAt)}
                  </span>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={closeCompleteModal}
                  disabled={!!completingId}
                  className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  No, Go Back
                </button>

                <button
                  type="button"
                  onClick={handleComplete}
                  disabled={!!completingId}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {completingId ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Completing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={17} />
                      Yes, Complete
                    </>
                  )}
                </button>
              </div>

              <p className="mt-5 text-xs text-slate-400">
                Please verify the interview details before confirming.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  const colors = {
    violet: "bg-violet-100 text-violet-700",
    blue: "bg-blue-100 text-blue-700",
    emerald: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-extrabold text-slate-900">
            {value}
          </h3>
          <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colors[color]}`}
        >
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}
