import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Video,
  MapPin,
  Phone,
  Building2,
  UserRound,
  CheckCircle2,
  XCircle,
  CalendarCheck,
  RefreshCw,
  ExternalLink,
  BriefcaseBusiness,
  AlertCircle,
} from "lucide-react";

import {
  getMyInterviews,
  confirmMyInterview,
} from "../../services/jobseekerInterviewService";

const formatDate = (date) => {
  if (!date || Number.isNaN(new Date(date).getTime()))
    return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date || Number.isNaN(new Date(date).getTime()))
    return "Time unavailable";

  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const statusStyles = {
  scheduled: "bg-amber-50 text-amber-700",
  confirmed: "bg-green-50 text-green-700",
  completed: "bg-blue-50 text-blue-700",
  cancelled: "bg-red-50 text-red-700",
  no_show: "bg-gray-100 text-gray-700",
  reschedule_requested: "bg-purple-50 text-purple-700",
};

const getStatusLabel = (status = "") =>
  status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const InterviewCard = ({ interview, onConfirm, confirmingId }) => {
  const application = interview.application || {};
  const job = application.job || {};
  const company = job.company || {};
  const branch = job.branch || {};
  const recruiter = interview.scheduledBy || {};

  const isConfirming = confirmingId === interview._id;
  const canConfirm = interview.status === "scheduled";

  const interviewType = interview.interviewType;

  const TypeIcon =
    interviewType === "online"
      ? Video
      : interviewType === "in-person"
        ? MapPin
        : Phone;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Building2 size={23} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-900">
              {company.name || "Company"}
            </h3>
            <p className="text-sm text-gray-500">
              {job.title || "Job position"}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            statusStyles[interview.status] || "bg-gray-100 text-gray-700"
          }`}
        >
          {getStatusLabel(interview.status)}
        </span>
      </div>

      <div className="my-5 border-t border-gray-100" />

      <div className="mb-4">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
          Interview round
        </p>
        <h4 className="mt-1 text-lg font-semibold text-gray-900">
          {interview.roundName}
        </h4>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <CalendarDays className="mt-0.5 text-blue-500" size={18} />
          <div>
            <p className="text-sm font-medium text-gray-800">
              {formatDate(interview.scheduledAt)}
            </p>
            <p className="text-xs text-gray-500">
              {formatTime(interview.scheduledAt)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Clock3 className="mt-0.5 text-blue-500" size={18} />
          <div>
            <p className="text-sm font-medium text-gray-800">
              {interview.duration} minutes
            </p>
            <p className="text-xs text-gray-500">Duration</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <TypeIcon className="mt-0.5 text-blue-500" size={18} />
          <div>
            <p className="text-sm font-medium capitalize text-gray-800">
              {interviewType || "Not specified"}
            </p>
            <p className="text-xs text-gray-500">Interview type</p>
          </div>
        </div>

        {interviewType === "in-person" && (
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 text-blue-500" size={18} />
            <div>
              <p className="text-sm font-medium text-gray-800">
                {interview.location || branch.name || "Location not available"}
              </p>
              <p className="text-xs text-gray-500">
                {branch.city || ""}
                {branch.state ? `, ${branch.state}` : ""}
              </p>
            </div>
          </div>
        )}
      </div>

      {interviewType === "online" && interview.meetingLink && (
        <a
          href={interview.meetingLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
        >
          Join Meeting <ExternalLink size={15} />
        </a>
      )}

      {interview.notes && (
        <div className="mt-5 rounded-xl bg-gray-50 p-3">
          <p className="text-xs font-semibold text-gray-500">Recruiter notes</p>
          <p className="mt-1 text-sm text-gray-700">{interview.notes}</p>
        </div>
      )}

      {recruiter.name && (
        <div className="mt-5 flex items-center gap-2 text-sm text-gray-500">
          <UserRound size={16} />
          <span>Scheduled by {recruiter.name}</span>
        </div>
      )}

      {interview.cancellationReason && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          <strong>Cancellation reason:</strong> {interview.cancellationReason}
        </div>
      )}

      {canConfirm && (
        <div className="mt-5 border-t border-gray-100 pt-4">
          <button
            onClick={() => onConfirm(interview._id)}
            disabled={isConfirming}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CheckCircle2 size={17} />
            {isConfirming ? "Confirming..." : "Confirm Interview"}
          </button>
        </div>
      )}
    </div>
  );
};

const JobseekerInterviewsPage = () => {
  const [interviews, setInterviews] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);
  const [actionMessage, setActionMessage] = useState("");

  const fetchInterviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyInterviews();
      setInterviews(response.interviews || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your interviews.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  const handleConfirm = async (interviewId) => {
    try {
      setConfirmingId(interviewId);
      setActionMessage("");

      await confirmMyInterview(interviewId);

      setActionMessage("Interview confirmed successfully.");
      await fetchInterviews();
    } catch (err) {
      setActionMessage(
        err.response?.data?.message || "Unable to confirm this interview.",
      );
    } finally {
      setConfirmingId(null);
    }
  };

  const filteredInterviews = useMemo(() => {
    const now = Date.now();

    return interviews.filter((interview) => {
      const interviewTime = new Date(interview.scheduledAt).getTime();

      if (activeFilter === "upcoming") {
        return (
          interviewTime >= now &&
          ["scheduled", "confirmed"].includes(interview.status)
        );
      }

      if (activeFilter === "completed") {
        return interview.status === "completed";
      }

      if (activeFilter === "cancelled") {
        return ["cancelled", "no_show"].includes(interview.status);
      }

      return true;
    });
  }, [interviews, activeFilter]);

  const upcomingCount = interviews.filter(
    (item) =>
      new Date(item.scheduledAt).getTime() >= Date.now() &&
      ["scheduled", "confirmed"].includes(item.status),
  ).length;

  const completedCount = interviews.filter(
    (item) => item.status === "completed",
  ).length;

  const filters = [
    { label: "All", value: "all", count: interviews.length },
    { label: "Upcoming", value: "upcoming", count: upcomingCount },
    { label: "Completed", value: "completed", count: completedCount },
    {
      label: "Cancelled",
      value: "cancelled",
      count: interviews.filter((item) =>
        ["cancelled", "no_show"].includes(item.status),
      ).length,
    },
  ];

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Interviews</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track and manage your scheduled interviews.
          </p>
        </div>

        <button
          onClick={fetchInterviews}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Interviews</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {interviews.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Upcoming Interviews</p>
          <p className="mt-2 text-2xl font-bold text-blue-600">
            {upcomingCount}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Completed Interviews</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {completedCount}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.value}
            onClick={() => setActiveFilter(filter.value)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeFilter === filter.value
                ? "bg-blue-600 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {filter.label} ({filter.count})
          </button>
        ))}
      </div>

      {actionMessage && (
        <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
          {actionMessage}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-500">
          <RefreshCw className="mr-2 animate-spin" size={20} />
          Loading interviews...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto mb-2 text-red-500" size={28} />
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={fetchInterviews}
            className="mt-3 text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      ) : filteredInterviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
          <CalendarCheck className="mx-auto mb-4 text-gray-300" size={45} />
          <h3 className="text-lg font-semibold text-gray-800">
            No interviews found
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            {activeFilter === "all"
              ? "You don't have any interviews scheduled yet. When a recruiter schedules an interview, it will appear here."
              : `You don't have any ${activeFilter} interviews.`}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {filteredInterviews.map((interview) => (
            <InterviewCard
              key={interview._id}
              interview={interview}
              onConfirm={handleConfirm}
              confirmingId={confirmingId}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default JobseekerInterviewsPage;
