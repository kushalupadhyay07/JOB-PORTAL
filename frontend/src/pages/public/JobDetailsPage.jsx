import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Clock3,
  ExternalLink,
  MapPin,
  Wallet,
  X,
  FileText,
  LoaderCircle,
  Send,
  CheckCircle2,
} from "lucide-react";

import { getJobById } from "../../services/jobService";
import { useSavedJobs } from "../../context/SavedJobsContext";
import { getMyProfile } from "../../services/jobseekerProfileService";
import { applyForJob } from "../../services/applicationService";

import {
  formatSalary,
  formatLabel,
  getExperience,
  getLocation,
  getPostedDate,
  getInitials,
} from "../../components/job/JobCard";

// ==========================================
// JOB DETAILS PAGE
// ==========================================

function JobDetailsPage() {
  const { id } = useParams();
  const location = useLocation();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");

  // ========================================
  // APPLICATION STATES
  // ========================================

  const [applicationOpen, setApplicationOpen] = useState(false);
  const [applicationProfile, setApplicationProfile] = useState(null);

  const [applicationPhone, setApplicationPhone] = useState("");
  const [coverLetter, setCoverLetter] = useState("");

  const [loadingApplicationProfile, setLoadingApplicationProfile] =
    useState(false);

  const [submittingApplication, setSubmittingApplication] = useState(false);

  const [applicationError, setApplicationError] = useState("");
  const [applicationSuccess, setApplicationSuccess] = useState("");
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  // ========================================
  // SAVED JOBS CONTEXT
  // ========================================

  const {
    savedJobIds,
    toggleSavedJob,
    pendingJobIds,
    loading: savedJobsLoading,
  } = useSavedJobs();

  // ========================================
  // WORKSPACE AWARE NAVIGATION
  // ========================================

  const isJobseekerWorkspace = location.pathname.startsWith("/jobseeker/");

  const jobsBaseUrl = isJobseekerWorkspace ? "/jobseeker/jobs" : "/jobs";

  const companyBaseUrl = isJobseekerWorkspace
    ? "/jobseeker/companies"
    : "/companies";

  const previousPage = location.state?.from;

  const backToJobsUrl =
    typeof previousPage === "string" &&
    previousPage.startsWith("/") &&
    !previousPage.startsWith("//")
      ? previousPage
      : jobsBaseUrl;

  // ========================================
  // FETCH JOB DETAILS
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        setError("");
        setJob(null);

        const data = await getJobById(id);

        if (!cancelled) {
          setJob(data.job);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load job details. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchJobDetails();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // ========================================
  // OPEN APPLICATION FORM
  // ========================================

  const handleOpenApplication = async () => {
    setApplicationOpen(true);
    setLoadingApplicationProfile(true);

    setApplicationError("");
    setApplicationSuccess("");
    setApplicationProfile(null);
    setApplicationPhone("");
    setCoverLetter("");

    try {
      const data = await getMyProfile();
      const profile = data.profile;

      if (!profile) {
        throw new Error("Unable to load your jobseeker profile.");
      }

      setApplicationProfile(profile);
      setApplicationPhone(profile.phone || "");

      if (!profile.resume) {
        setApplicationError(
          "Please upload your resume from My Profile before applying.",
        );
      }
    } catch (err) {
      setApplicationError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your profile.",
      );
    } finally {
      setLoadingApplicationProfile(false);
    }
  };

  // ========================================
  // SUBMIT JOB APPLICATION
  // ========================================

  const handleApplicationSubmit = async (e) => {
    e.preventDefault();

    if (!applicationPhone.trim()) {
      setApplicationError("Please enter your phone number.");
      return;
    }

    if (
      applicationPhone.trim().length < 7 ||
      applicationPhone.trim().length > 20
    ) {
      setApplicationError("Please enter a valid phone number.");
      return;
    }

    if (!applicationProfile?.resume) {
      setApplicationError("Please upload your resume from My Profile first.");
      return;
    }

    try {
      setSubmittingApplication(true);
      setApplicationError("");

      const response = await applyForJob(id, {
        phone: applicationPhone.trim(),
        coverLetter: coverLetter.trim(),
      });

      setAlreadyApplied(true);
      setApplicationOpen(false);

      setApplicationSuccess(
        response.message || "Application submitted successfully.",
      );
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to submit your application.";

      setApplicationError(message);

      if (message.toLowerCase().includes("already applied")) {
        setAlreadyApplied(true);
      }
    } finally {
      setSubmittingApplication(false);
    }
  };

  // ========================================
  // SAVE / UNSAVE JOB
  // ========================================

  const isSaved = Boolean(savedJobIds?.has?.(job?._id));

  const isSaving = Boolean(pendingJobIds?.has?.(job?._id));

  const handleToggleSave = async () => {
    if (!job?._id || typeof toggleSavedJob !== "function") return;

    try {
      setSaveError("");
      await toggleSavedJob(job);
    } catch (err) {
      setSaveError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update saved job. Please try again.",
      );
    }
  };

  // ========================================
  // JOB DATA
  // ========================================

  const companyName = job?.company?.name || "Company not specified";

  const isVerified = job?.company?.verificationStatus === "verified";

  const postedDate = getPostedDate(job?.createdAt);
  const deadline = getPostedDate(job?.applicationDeadline);

  const internshipLabel =
    job?.jobType === "internship"
      ? job.isPaid === true
        ? "Paid Internship"
        : job.isPaid === false
          ? "Unpaid Internship"
          : "Internship"
      : null;

  const locationParts = [
    job?.location?.address,
    job?.location?.city || job?.branch?.city,
    job?.location?.state || job?.branch?.state,
    job?.location?.country || job?.branch?.country,
  ].filter(Boolean);

  const branchAddress = locationParts.join(", ");

  // ========================================
  // COMPANY DETAILS URL
  // ========================================

  const companyDetailsUrl = job?.company?._id
    ? `${companyBaseUrl}/${job.company._id}`
    : companyBaseUrl;

  const currentPageUrl = `${location.pathname}${location.search}`;

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-slate-50 to-sky-100">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6 h-5 w-32 animate-pulse rounded bg-indigo-200" />

          <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="h-96 animate-pulse rounded-2xl border border-indigo-100 bg-white/80" />

            <div className="h-64 animate-pulse rounded-2xl border border-indigo-100 bg-white/80" />
          </div>
        </div>
      </div>
    );
  }

  // ========================================
  // ERROR / NOT FOUND STATE
  // ========================================

  if (error || !job) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-gradient-to-br from-indigo-100 via-slate-50 to-sky-100 px-4">
        <div className="w-full max-w-md rounded-2xl border border-indigo-100 bg-white p-8 text-center shadow-lg shadow-indigo-100/50">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
            <Building2 size={32} />
          </div>

          <h1 className="text-xl font-bold text-slate-900">Job not found</h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error || "This job may no longer be available."}
          </p>

          <Link
            to={backToJobsUrl}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <ArrowLeft size={17} />
            Browse Jobs
          </Link>
        </div>
      </div>
    );
  }

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-slate-50 to-sky-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* BACK NAVIGATION */}

        <Link
          to={backToJobsUrl}
          className="mb-6 inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-semibold text-slate-600 transition hover:text-indigo-700"
        >
          <ArrowLeft size={17} />
          Back to Jobs
        </Link>

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* ================================= */}
          {/* MAIN JOB INFORMATION */}
          {/* ================================= */}

          <main className="min-w-0 space-y-6">
            {/* JOB HEADER */}

            <section className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-6 shadow-lg shadow-indigo-100/40 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                {/* COMPANY LOGO */}

                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-indigo-100 text-xl font-bold text-indigo-600">
                  {job.company?.logo ? (
                    <img
                      src={job.company.logo}
                      alt={`${companyName} logo`}
                      className="h-full w-full object-contain"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    getInitials(companyName)
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h1 className="text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
                    {job.title}
                  </h1>

                  {/* COMPANY NAME */}

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {job.company?._id ? (
                      <Link
                        to={companyDetailsUrl}
                        state={{
                          from: currentPageUrl,
                        }}
                        className="font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline"
                      >
                        {companyName}
                      </Link>
                    ) : (
                      <span className="font-semibold text-slate-700">
                        {companyName}
                      </span>
                    )}

                    {isVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        <BadgeCheck size={14} />
                        Verified Company
                      </span>
                    )}
                  </div>

                  {/* JOB META */}

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={16} className="text-indigo-500" />
                      {getLocation(job)}
                    </span>

                    {postedDate && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={16} className="text-indigo-500" />
                        Posted {postedDate}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* JOB TAGS */}

              <div className="mt-7 flex flex-wrap gap-2 border-t border-indigo-100 pt-6">
                {job.jobType && (
                  <span className="rounded-lg bg-blue-100 px-3 py-2 text-xs font-semibold text-blue-700">
                    {formatLabel(job.jobType)}
                  </span>
                )}

                {job.workMode && (
                  <span className="rounded-lg bg-violet-100 px-3 py-2 text-xs font-semibold text-violet-700">
                    {formatLabel(job.workMode)}
                  </span>
                )}

                {internshipLabel && (
                  <span className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-700">
                    {internshipLabel}
                  </span>
                )}
              </div>
            </section>

            {/* JOB OVERVIEW */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md shadow-slate-200/50 sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">Job Overview</h2>

              <div className="mt-6 grid gap-7 sm:grid-cols-2">
                {/* SALARY */}

                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Wallet size={20} />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {job.jobType === "internship" ? "Compensation" : "Salary"}
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {job.jobType === "internship"
                        ? internshipLabel
                        : formatSalary(job.salary)}
                    </p>

                    {job.jobType === "internship" && job.stipend != null && (
                      <p className="mt-1 text-xs text-slate-500">
                        Stipend details available in job description.
                      </p>
                    )}
                  </div>
                </div>

                {/* EXPERIENCE */}

                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                    <BriefcaseBusiness size={20} />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Experience
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {getExperience(job.experience)}
                    </p>
                  </div>
                </div>

                {/* WORK MODE */}

                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                    <Clock3 size={20} />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Work Mode
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {formatLabel(job.workMode || "Not specified")}
                    </p>
                  </div>
                </div>

                {/* DEADLINE */}

                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                    <CalendarDays size={20} />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Application Deadline
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {deadline || "Not specified"}
                    </p>
                  </div>
                </div>

                {/* INTERNSHIP DURATION */}

                {job.jobType === "internship" && job.internshipDuration && (
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                      <Clock3 size={20} />
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Internship Duration
                      </p>

                      <p className="mt-1 font-semibold text-slate-800">
                        {job.internshipDuration}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* JOB DESCRIPTION */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md shadow-slate-200/50 sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">
                Job Description
              </h2>

              <div className="mt-5 whitespace-pre-line break-words text-sm leading-7 text-slate-600">
                {job.description || "No job description provided."}
              </div>
            </section>

            {/* REQUIRED SKILLS */}

            {job.skills?.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md shadow-slate-200/50 sm:p-8">
                <h2 className="text-xl font-bold text-slate-900">
                  Required Skills
                </h2>

                <div className="mt-5 flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-sm font-medium text-indigo-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </main>

          {/* ================================= */}
          {/* RIGHT SIDEBAR */}
          {/* ================================= */}

          <aside className="space-y-5 lg:sticky lg:top-24">
            {/* JOB ACTIONS CARD */}

            <section className="rounded-2xl border border-indigo-500 bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 p-6 shadow-xl shadow-indigo-200/70">
              <p className="text-sm font-medium text-indigo-100">
                Interested in this opportunity?
              </p>

              {/* SAVE JOB - JOBSEEKER WORKSPACE ONLY */}

              {isJobseekerWorkspace && (
                <>
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    disabled={savedJobsLoading || isSaving}
                    className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl border px-5 py-3 font-bold transition disabled:cursor-not-allowed disabled:opacity-70 ${
                      isSaved
                        ? "border-white bg-white text-indigo-700 hover:bg-indigo-50"
                        : "border-white/40 bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    <Bookmark
                      size={18}
                      className={isSaved ? "fill-current" : ""}
                    />

                    {savedJobsLoading
                      ? "Loading..."
                      : isSaving
                        ? "Saving..."
                        : isSaved
                          ? "Saved"
                          : "Save Job"}
                  </button>

                  {saveError && (
                    <p className="mt-2 text-center text-xs leading-5 text-red-100">
                      {saveError}
                    </p>
                  )}
                </>
              )}

              {/* APPLY NOW */}

              <button
                type="button"
                onClick={handleOpenApplication}
                disabled={alreadyApplied}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {alreadyApplied ? "Already Applied" : "Apply Now"}

                {!alreadyApplied && <ArrowUpRight size={18} />}
              </button>

              <p className="mt-3 text-center text-xs leading-5 text-indigo-100">
                {alreadyApplied
                  ? "You have already applied for this job."
                  : "Submit your profile and resume to apply for this opportunity."}
              </p>

              {applicationSuccess && (
                <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-700">
                  {applicationSuccess}
                </div>
              )}
            </section>

            {/* ABOUT COMPANY */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md shadow-slate-200/50">
              <div className="flex items-center gap-2">
                <Building2 size={19} className="text-indigo-600" />

                <h2 className="font-bold text-slate-900">About Company</h2>
              </div>

              {job.company?._id ? (
                <Link
                  to={companyDetailsUrl}
                  state={{
                    from: currentPageUrl,
                  }}
                  className="mt-5 inline-block font-semibold text-indigo-600 transition-colors hover:text-indigo-800 hover:underline"
                >
                  {companyName}
                </Link>
              ) : (
                <h3 className="mt-5 font-semibold text-slate-800">
                  {companyName}
                </h3>
              )}

              {job.company?.industry && (
                <p className="mt-2 text-sm text-slate-500">
                  {job.company.industry}
                </p>
              )}

              {job.company?.companySize && (
                <p className="mt-3 text-sm text-slate-600">
                  Company Size: {job.company.companySize}
                </p>
              )}

              {job.company?.website && (
                <a
                  href={job.company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-800"
                >
                  Visit Website
                  <ExternalLink size={15} />
                </a>
              )}
            </section>

            {/* JOB LOCATION */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md shadow-slate-200/50">
              <h2 className="font-bold text-slate-900">Job Location</h2>

              <div className="mt-4 flex items-start gap-2 text-sm leading-6 text-slate-600">
                <MapPin size={18} className="mt-1 shrink-0 text-indigo-600" />

                <span>{branchAddress || "Location not specified"}</span>
              </div>

              {job.branch?.name && (
                <p className="mt-3 text-xs text-slate-500">
                  Branch: {job.branch.name}
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>

      {/* ======================================== */}
      {/* APPLICATION MODAL */}
      {/* ======================================== */}

      {applicationOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
          >
            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-7">
              <div>
                <h2
                  id="application-modal-title"
                  className="text-xl font-extrabold text-slate-900"
                >
                  Apply for this Job
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Review your information before submitting.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setApplicationOpen(false)}
                disabled={submittingApplication}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
                aria-label="Close application form"
              >
                <X size={21} />
              </button>
            </div>

            <div className="p-5 sm:p-7">
              {/* LOADING PROFILE */}

              {loadingApplicationProfile ? (
                <div className="flex flex-col items-center py-12">
                  <LoaderCircle
                    size={35}
                    className="animate-spin text-indigo-600"
                  />

                  <p className="mt-4 text-sm font-medium text-slate-500">
                    Loading your profile...
                  </p>
                </div>
              ) : (
                <form onSubmit={handleApplicationSubmit} className="space-y-5">
                  {/* ERROR */}

                  {applicationError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                      {applicationError}
                    </div>
                  )}

                  {/* PERSONAL INFORMATION */}

                  <div>
                    <h3 className="mb-4 font-bold text-slate-900">
                      Personal Information
                    </h3>

                    <div className="space-y-4">
                      {/* NAME */}

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Full Name
                        </label>

                        <input
                          type="text"
                          value={applicationProfile?.user?.name || ""}
                          readOnly
                          className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-600"
                        />
                      </div>

                      {/* EMAIL */}

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Email Address
                        </label>

                        <input
                          type="email"
                          value={applicationProfile?.user?.email || ""}
                          readOnly
                          className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-600"
                        />
                      </div>

                      {/* PHONE */}

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Phone Number
                        </label>

                        <input
                          type="tel"
                          value={applicationPhone}
                          onChange={(e) => setApplicationPhone(e.target.value)}
                          placeholder="Enter your phone number"
                          minLength={7}
                          maxLength={20}
                          required
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                        />

                        <p className="mt-1 text-xs text-slate-400">
                          You can update your phone number for this application.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* RESUME */}

                  <div className="border-t border-slate-100 pt-5">
                    <h3 className="mb-3 font-bold text-slate-900">
                      Your Resume
                    </h3>

                    <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                      <div className="rounded-xl bg-white p-3 text-indigo-600">
                        <FileText size={23} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="break-all text-sm font-bold text-slate-800">
                          {applicationProfile?.resume
                            ?.replace(/\\/g, "/")
                            .split("/")
                            .pop() || "No resume uploaded"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Resume from your jobseeker profile
                        </p>
                      </div>

                      {applicationProfile?.resume && (
                        <CheckCircle2
                          size={20}
                          className="shrink-0 text-emerald-600"
                        />
                      )}
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      To change your resume, update it from My Profile before
                      applying.
                    </p>
                  </div>

                  {/* COVER LETTER */}

                  <div className="border-t border-slate-100 pt-5">
                    <label className="mb-2 block text-sm font-bold text-slate-800">
                      Cover Letter
                      <span className="ml-2 font-normal text-slate-400">
                        (Optional)
                      </span>
                    </label>

                    <textarea
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      maxLength={5000}
                      rows={5}
                      placeholder="Tell the recruiter why you are interested in this job..."
                      className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                    />

                    <p className="mt-1 text-right text-xs text-slate-400">
                      {coverLetter.length}/5000
                    </p>
                  </div>

                  {/* FORM ACTIONS */}

                  <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setApplicationOpen(false)}
                      disabled={submittingApplication}
                      className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={
                        submittingApplication ||
                        !applicationProfile?.resume ||
                        !applicationPhone.trim()
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submittingApplication ? (
                        <LoaderCircle size={18} className="animate-spin" />
                      ) : (
                        <Send size={17} />
                      )}

                      {submittingApplication
                        ? "Submitting..."
                        : "Submit Application"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobDetailsPage;
