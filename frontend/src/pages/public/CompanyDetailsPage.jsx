import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  ExternalLink,
  BriefcaseBusiness,
  Globe,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { getCompanyById } from "../../services/companyService";
import { getCompanyJobs } from "../../services/jobService";
import JobCard from "../../components/job/JobCard";

function CompanyDetailsPage() {
  const { id } = useParams();
  const location = useLocation();

  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = 6;

  // Detect whether the page is inside Jobseeker Workspace
  const isJobseekerWorkspace = location.pathname.startsWith("/jobseeker");

  // Dynamic routes
  const companiesBaseUrl = isJobseekerWorkspace
    ? "/jobseeker/companies"
    : "/companies";

  const jobsBaseUrl = isJobseekerWorkspace ? "/jobseeker/jobs" : "/jobs";

  // Current page URL
  const currentPageUrl = `${location.pathname}${location.search}`;

  // Previous page URL
  const previousPage = location.state?.from;

  const backUrl =
    typeof previousPage === "string" &&
    previousPage.startsWith("/") &&
    !previousPage.startsWith("//")
      ? previousPage
      : companiesBaseUrl;

  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);

  const [companyLoading, setCompanyLoading] = useState(true);
  const [jobsLoading, setJobsLoading] = useState(true);

  const [companyError, setCompanyError] = useState("");
  const [jobsError, setJobsError] = useState("");

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
  });

  // Fetch company details
  useEffect(() => {
    let cancelled = false;

    const fetchCompany = async () => {
      try {
        setCompanyLoading(true);
        setCompanyError("");
        setCompany(null);

        const data = await getCompanyById(id);

        if (!cancelled) {
          setCompany(data.company);
        }
      } catch (err) {
        if (!cancelled) {
          setCompanyError(
            err.response?.data?.message || "Unable to load company details.",
          );
        }
      } finally {
        if (!cancelled) {
          setCompanyLoading(false);
        }
      }
    };

    fetchCompany();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Fetch company jobs with pagination
  useEffect(() => {
    let cancelled = false;

    const fetchCompanyJobs = async () => {
      try {
        setJobsLoading(true);
        setJobsError("");

        const data = await getCompanyJobs(id, {
          page,
          limit,
        });

        if (!cancelled) {
          setJobs(data.jobs || []);

          setPagination({
            currentPage: data.currentPage || page,
            totalPages: data.totalPages || 1,
            totalCount: data.totalCount || 0,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setJobs([]);
          setJobsError(
            err.response?.data?.message || "Unable to load company jobs.",
          );
        }
      } finally {
        if (!cancelled) {
          setJobsLoading(false);
        }
      }
    };

    fetchCompanyJobs();

    return () => {
      cancelled = true;
    };
  }, [id, page]);

  // Change pagination page
  const changePage = (nextPage) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(nextPage));

    // Preserve previous navigation state
    setSearchParams(params, {
      state: location.state,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Loading State
  if (companyLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-slate-50 to-sky-100">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-5 w-32 animate-pulse rounded bg-indigo-200" />

          <div className="mt-6 h-64 animate-pulse rounded-2xl bg-white/80" />

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-60 animate-pulse rounded-2xl bg-white/80"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Company Not Found / Error
  if (companyError || !company) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-gradient-to-br from-indigo-100 via-slate-50 to-sky-100 px-4">
        <div className="w-full max-w-md rounded-2xl border border-indigo-100 bg-white p-8 text-center shadow-lg shadow-indigo-100/50">
          <Building2 size={38} className="mx-auto mb-4 text-indigo-500" />

          <h1 className="text-xl font-bold text-slate-900">
            Company not found
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {companyError || "This company profile is not available."}
          </p>

          <Link
            to={backUrl}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <ArrowLeft size={17} />
            Go Back
          </Link>
        </div>
      </div>
    );
  }

  const isVerified = company.verificationStatus === "verified";

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-slate-50 to-sky-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back Navigation */}
        <Link
          to={backUrl}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-700"
        >
          <ArrowLeft size={17} />
          Back
        </Link>

        {/* Company Profile */}
        <section className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-6 shadow-lg shadow-indigo-100/40 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            {/* Company Logo */}
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-indigo-100 text-2xl font-bold text-indigo-600">
              {company.logo ? (
                <img
                  src={company.logo}
                  alt={`${company.name} logo`}
                  className="h-full w-full object-contain"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                company.name
                  ?.trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((word) => word.charAt(0))
                  .join("")
                  .toUpperCase()
              )}
            </div>

            {/* Company Details */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                  {company.name}
                </h1>

                {isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    <BadgeCheck size={15} />
                    Verified Company
                  </span>
                )}
              </div>

              {company.industry && (
                <p className="mt-2 font-medium text-indigo-600">
                  {company.industry}
                </p>
              )}

              <p className="mt-4 max-w-3xl whitespace-pre-line break-words text-sm leading-7 text-slate-600">
                {company.description || "No company description available."}
              </p>

              {/* Company Meta Information */}
              <div className="mt-6 flex flex-wrap gap-3">
                {company.companySize && (
                  <span className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm">
                    <Users size={16} className="text-indigo-500" />
                    {company.companySize} Employees
                  </span>
                )}

                {company.industry && (
                  <span className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm">
                    <BriefcaseBusiness size={16} className="text-indigo-500" />
                    {company.industry}
                  </span>
                )}
              </div>

              {/* Website */}
              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  <Globe size={17} />
                  Visit Company Website
                  <ExternalLink size={15} />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Company Jobs Section */}
        <section className="mt-12">
          {/* Jobs Heading */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="mb-2 text-sm font-bold uppercase tracking-wider text-indigo-600">
                Career Opportunities
              </p>

              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Jobs at {company.name}
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                {jobsLoading
                  ? "Finding opportunities..."
                  : `${pagination.totalCount} active jobs available`}
              </p>
            </div>

            <Link
              to={jobsBaseUrl}
              state={{ from: currentPageUrl }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
            >
              Explore All Jobs
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Job Loading */}
          {jobsLoading ? (
            <div className="grid gap-5 md:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : jobsError ? (
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
              <p className="text-sm text-red-600">{jobsError}</p>
            </div>
          ) : jobs.length > 0 ? (
            <>
              {/* Job Cards */}
              <div className="grid gap-5 md:grid-cols-2">
                {jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-9 flex items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm">
                  <button
                    type="button"
                    disabled={pagination.currentPage <= 1}
                    onClick={() => changePage(pagination.currentPage - 1)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                  <span className="text-sm font-medium text-slate-600">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={pagination.currentPage >= pagination.totalPages}
                    onClick={() => changePage(pagination.currentPage + 1)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight size={17} />
                  </button>
                </div>
              )}
            </>
          ) : (
            /* No Jobs Available */
            <div className="rounded-2xl border border-dashed border-indigo-200 bg-white/80 px-6 py-16 text-center">
              <BriefcaseBusiness
                size={38}
                className="mx-auto text-indigo-400"
              />

              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                No active jobs right now
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                This company hasn't posted any active jobs yet. Please check
                back later.
              </p>

              <Link
                to={jobsBaseUrl}
                state={{ from: currentPageUrl }}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Browse other jobs
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default CompanyDetailsPage;
