import { useState } from "react";

import {
  MapPin,
  BriefcaseBusiness,
  Clock3,
  BadgeCheck,
  ArrowRight,
  Bookmark,
} from "lucide-react";

import { Link, useLocation } from "react-router-dom";

import { useSavedJobs } from "../../context/SavedJobsContext";

// ==========================================
// FORMAT SALARY
// ==========================================

export function formatSalary(salary) {
  if (!salary || (salary.min == null && salary.max == null)) {
    return "Compensation not disclosed";
  }

  const currency = salary.currency || "INR";
  const isAnnualINR = currency === "INR" && salary.period === "year";

  const formatAmount = (amount) => {
    if (isAnnualINR) {
      const lpa = (amount / 100000).toFixed(1).replace(/\.0$/, "");
      return `${lpa} LPA`;
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const suffix = isAnnualINR ? "" : salary.period ? ` / ${salary.period}` : "";

  if (salary.min != null && salary.max != null) {
    return `${formatAmount(salary.min)} - ${formatAmount(salary.max)}${suffix}`;
  }

  if (salary.min != null) {
    return `From ${formatAmount(salary.min)}${suffix}`;
  }

  return `Up to ${formatAmount(salary.max)}${suffix}`;
}

// ==========================================
// FORMAT LABELS
// ==========================================

export function formatLabel(value = "") {
  return value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

// ==========================================
// FORMAT EXPERIENCE
// ==========================================

export function getExperience(experience) {
  const min = experience?.minYears;
  const max = experience?.maxYears;

  if (min == null && max == null) {
    return "Experience not specified";
  }

  if (min === 0 && max === 0) {
    return "Fresher";
  }

  if (min != null && max != null) {
    return `${min} - ${max} Years`;
  }

  if (min != null) {
    return `${min}+ Years`;
  }

  return `Up to ${max} Years`;
}

// ==========================================
// FORMAT LOCATION
// ==========================================

export function getLocation(job) {
  const city = job.location?.city || job.branch?.city;
  const state = job.location?.state || job.branch?.state;

  const location = [city, state].filter(Boolean).join(", ");

  return location || job.location?.country || "Location not specified";
}

// ==========================================
// COMPANY INITIALS
// ==========================================

export function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

// ==========================================
// FORMAT DATE
// ==========================================

export function getPostedDate(date) {
  if (!date) return null;

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return null;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ==========================================
// REUSABLE JOB CARD
// ==========================================

function JobCard({ job }) {
  const location = useLocation();

  const [saveError, setSaveError] = useState("");

  const {
    savedJobIds,
    pendingJobIds,
    loading: savedJobsLoading,
    toggleSavedJob,
  } = useSavedJobs();

  if (!job) return null;

  const companyName = job.company?.name || "Company not specified";

  const isVerified = job.company?.verificationStatus === "verified";

  // ========================================
  // WORKSPACE DETECTION
  // ========================================

  const isJobseekerWorkspace = location.pathname.startsWith("/jobseeker");

  // ========================================
  // SAVED JOB STATUS
  // ========================================

  const jobId = String(job._id);

  const isSaved = savedJobIds.has(jobId);
  const isSavePending = pendingJobIds.has(jobId);

  const handleToggleSavedJob = async () => {
    setSaveError("");

    try {
      await toggleSavedJob(job);
    } catch (error) {
      setSaveError(
        error.response?.data?.message ||
          error.message ||
          "Unable to update saved job.",
      );
    }
  };

  // ========================================
  // NAVIGATION URLS
  // ========================================

  const jobDetailsUrl = isJobseekerWorkspace
    ? `/jobseeker/jobs/${job._id}`
    : `/jobs/${job._id}`;

  const companyDetailsUrl = isJobseekerWorkspace
    ? `/jobseeker/companies/${job.company?._id}`
    : `/companies/${job.company?._id}`;

  // Preserve current page and query parameters
  const previousPageUrl = `${location.pathname}${location.search}`;

  // ========================================
  // INTERNSHIP DETAILS
  // ========================================

  const internshipLabel =
    job.jobType === "internship"
      ? job.isPaid === false
        ? "Unpaid Internship"
        : job.isPaid === true
          ? "Paid Internship"
          : "Internship"
      : null;

  const compensation = internshipLabel
    ? internshipLabel
    : formatSalary(job.salary);

  const postedDate = getPostedDate(job.createdAt);

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-blue-100/80 bg-white/95 p-5 shadow-[0_4px_20px_rgba(37,99,235,0.05)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_16px_35px_rgba(37,99,235,0.12)] sm:p-6">
      {/* COMPANY INFORMATION */}

      <div className="flex items-start gap-3">
        {/* COMPANY LOGO */}

        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-50 text-base font-bold text-brand-600">
          {job.company?.logo ? (
            <img
              src={job.company.logo}
              alt={`${companyName} logo`}
              className="h-full w-full rounded-xl object-contain"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            getInitials(companyName)
          )}
        </div>

        {/* COMPANY NAME */}

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-1 font-bold text-ink">
            {job.company?._id ? (
              <Link
                to={companyDetailsUrl}
                state={{
                  from: previousPageUrl,
                }}
                className="transition-colors hover:text-brand-600 hover:underline"
              >
                {companyName}
              </Link>
            ) : (
              companyName
            )}
          </h3>

          {isVerified && (
            <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
              <BadgeCheck size={14} />
              Verified Company
            </span>
          )}
        </div>

        {/* POSTED DATE AND SAVE BUTTON */}

        <div className="flex shrink-0 flex-col items-end gap-2">
          {postedDate && (
            <span className="text-[11px] text-slate-400">{postedDate}</span>
          )}

          {isJobseekerWorkspace && (
            <button
              type="button"
              onClick={handleToggleSavedJob}
              disabled={savedJobsLoading || isSavePending}
              aria-label={isSaved ? "Remove saved job" : "Save job"}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                isSaved
                  ? "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} />

              {savedJobsLoading
                ? "Loading..."
                : isSavePending
                  ? "Saving..."
                  : isSaved
                    ? "Saved"
                    : "Save"}
            </button>
          )}
        </div>
      </div>

      {/* SAVE ERROR */}

      {isJobseekerWorkspace && saveError && (
        <p className="mt-2 text-xs font-medium text-red-600">{saveError}</p>
      )}

      {/* JOB TITLE */}

      <div className="mt-5">
        <h2 className="text-lg font-bold text-ink sm:text-xl">
          <Link
            to={jobDetailsUrl}
            state={{
              from: previousPageUrl,
            }}
            className="transition-colors hover:text-brand-600"
          >
            {job.title}
          </Link>
        </h2>

        <p className="mt-2 text-sm font-semibold text-brand-600">
          {compensation}
        </p>
      </div>

      {/* JOB DETAILS */}

      <div className="mt-5 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
          <MapPin size={14} />
          {getLocation(job)}
        </span>

        {job.jobType && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
            <BriefcaseBusiness size={14} />
            {formatLabel(job.jobType)}
          </span>
        )}

        {job.workMode && (
          <span className="rounded-lg bg-purple-50 px-3 py-2 text-xs font-medium text-purple-700">
            {formatLabel(job.workMode)}
          </span>
        )}

        <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
          <Clock3 size={14} />
          {getExperience(job.experience)}
        </span>
      </div>

      {/* REQUIRED SKILLS */}

      {job.skills?.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold text-slate-500">
            Required Skills
          </p>

          <div className="flex flex-wrap gap-2">
            {job.skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600"
              >
                {skill}
              </span>
            ))}

            {job.skills.length > 4 && (
              <span className="rounded-md bg-slate-100 px-2.5 py-1.5 text-xs text-slate-500">
                +{job.skills.length - 4} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* CARD FOOTER */}

      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs font-medium text-slate-500">
          {job.applicationDeadline
            ? `Deadline: ${getPostedDate(job.applicationDeadline)}`
            : "Explore this opportunity"}
        </span>

        <Link
          to={jobDetailsUrl}
          state={{
            from: previousPageUrl,
          }}
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700"
        >
          Job Details
          <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}

export default JobCard;
