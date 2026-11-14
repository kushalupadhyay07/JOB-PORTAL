import {
  MapPin,
  BriefcaseBusiness,
  Clock3,
  BadgeCheck,
  ArrowRight,
  Building2,
} from "lucide-react";

// Format salary for display
function formatSalary(salary) {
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

// Format job type
function formatLabel(value = "") {
  return value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

// Format experience
function getExperience(experience) {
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

// Format location
function getLocation(job) {
  const city = job.location?.city || job.branch?.city;
  const state = job.location?.state || job.branch?.state;

  const location = [city, state].filter(Boolean).join(", ");

  return location || job.location?.country || "Location not specified";
}

// Get company initials
function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

// Format posted date
function getPostedDate(date) {
  if (!date) return null;

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return null;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Single Job Card
function JobCard({ job }) {
  const companyName = job.company?.name || "Company not specified";

  const isVerified = job.company?.verificationStatus === "verified";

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

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-blue-100/80 bg-white/95 p-5 shadow-[0_4px_20px_rgba(37,99,235,0.05)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_16px_35px_rgba(37,99,235,0.12)] sm:p-6">
      {/* Company Information */}
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-base font-bold text-brand-600">
          {job.company?.logo ? (
            <img
              src={job.company.logo}
              alt={`${companyName} logo`}
              className="h-full w-full rounded-xl object-contain"
            />
          ) : (
            getInitials(companyName)
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-1 font-bold text-ink transition-colors group-hover:text-brand-600">
            {companyName}
          </h3>

          {isVerified && (
            <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
              <BadgeCheck size={14} />
              Verified Company
            </span>
          )}
        </div>

        {postedDate && (
          <span className="shrink-0 text-[11px] text-slate-400">
            {postedDate}
          </span>
        )}
      </div>

      {/* Job Title */}
      <div className="mt-5">
        <h2 className="text-lg font-bold text-ink sm:text-xl">{job.title}</h2>

        <p className="mt-2 text-sm font-semibold text-brand-600">
          {compensation}
        </p>
      </div>

      {/* Job Details */}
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

      {/* Required Skills */}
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

      {/* Card Footer */}
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-5">
        <span className="text-xs font-medium text-slate-500">
          {job.applicationDeadline
            ? `Deadline: ${getPostedDate(job.applicationDeadline)}`
            : "Explore this opportunity"}
        </span>

        <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
          Job Details
          <ArrowRight size={16} />
        </span>
      </div>
    </article>
  );
}

// Latest Jobs Section
function LatestJobs({ jobs = [], loading = false }) {
  return (
    <section
      id="jobs"
      className="relative isolate overflow-hidden bg-gradient-to-br from-[#EAF2FF] via-[#F4F7FF] to-[#EEF6FF] py-16 sm:py-20"
    >
      {/* Decorative Background Effects */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-300/20 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-indigo-300/20 blur-3xl" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-brand-600">
              Fresh Opportunities
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Latest Job Openings
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Explore current opportunities and find a role that matches your
              skills and career goals.
            </p>
          </div>

          {!loading && jobs.length > 0 && (
            <span className="text-sm font-medium text-slate-500">
              Showing {jobs.length} opportunities
            </span>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : jobs.length > 0 ? (
          /* Job Cards */
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <Building2 size={38} className="mx-auto text-slate-400" />

            <h3 className="mt-4 font-semibold text-ink">No jobs found</h3>

            <p className="mt-2 text-sm text-muted">
              Try changing your search or location.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default LatestJobs;
