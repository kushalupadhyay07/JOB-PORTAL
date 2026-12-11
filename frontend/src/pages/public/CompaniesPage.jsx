import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

import {
  Search,
  Building2,
  BadgeCheck,
  Users,
  Globe,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
  BriefcaseBusiness,
} from "lucide-react";

import { getCompanies } from "../../services/companyService";
import companiesHeroImage from "../../assets/companies-hero.png";

const PAGE_LIMIT = 9;

// ==========================================
// COMPANY INITIALS
// ==========================================

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

// ==========================================
// COMPANY CARD
// ==========================================

function CompanyCard({ company }) {
  const location = useLocation();
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [company.logo]);

  // Detect Jobseeker Workspace
  const isJobseekerWorkspace = location.pathname.startsWith("/jobseeker");

  // Generate correct company URL
  const companyDetailsUrl = isJobseekerWorkspace
    ? `/jobseeker/companies/${company._id}`
    : `/companies/${company._id}`;

  // Preserve current listing URL and search parameters
  const previousPageUrl = `${location.pathname}${location.search}`;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_16px_35px_rgba(79,70,229,0.10)]">
      {/* COMPANY HEADER */}

      <div className="flex items-start gap-4">
        {/* LOGO */}

        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-brand-50 text-lg font-bold text-brand-600">
          {company.logo && !imageError ? (
            <img
              src={company.logo}
              alt={`${company.name} logo`}
              className="h-full w-full object-contain p-1"
              onError={() => setImageError(true)}
            />
          ) : (
            getInitials(company.name)
          )}
        </div>

        {/* NAME AND VERIFICATION */}

        <div className="min-w-0 flex-1">
          <Link
            to={companyDetailsUrl}
            state={{
              from: previousPageUrl,
            }}
            className="line-clamp-2 text-lg font-bold text-slate-900 transition-colors hover:text-brand-600"
          >
            {company.name}
          </Link>

          {company.verificationStatus === "verified" && (
            <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
              <BadgeCheck size={15} />
              Verified Company
            </span>
          )}
        </div>
      </div>

      {/* DESCRIPTION */}

      <p className="mt-5 min-h-[66px] text-sm leading-6 text-slate-500 line-clamp-3">
        {company.description || "Explore career opportunities at this company."}
      </p>

      {/* COMPANY INFORMATION */}

      <div className="mt-5 flex flex-wrap gap-2">
        {company.industry && (
          <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700">
            {company.industry}
          </span>
        )}

        {company.companySize && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
            <Users size={13} />
            {company.companySize} Employees
          </span>
        )}
      </div>

      {/* CARD FOOTER */}

      <div className="mt-auto mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <Link
          to={companyDetailsUrl}
          state={{
            from: previousPageUrl,
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700"
        >
          View Company
          <ArrowUpRight size={16} />
        </Link>

        {company.website && (
          <a
            href={company.website}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit ${company.name} website`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-brand-600"
          >
            <Globe size={14} />
            Website
          </a>
        )}
      </div>
    </article>
  );
}

// ==========================================
// COMPANIES PAGE
// ==========================================

function CompaniesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const queryString = searchParams.toString();
  const page = Math.max(1, Number(searchParams.get("page") || 1));

  const [search, setSearch] = useState(searchParams.get("search") || "");

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
  });

  // ========================================
  // WORKSPACE DETECTION
  // ========================================

  const isJobseekerWorkspace = location.pathname.startsWith("/jobseeker");

  const jobsUrl = isJobseekerWorkspace ? "/jobseeker/jobs" : "/jobs";

  // ========================================
  // SYNC SEARCH WITH URL
  // ========================================

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
  }, [queryString]);

  // ========================================
  // FETCH COMPANIES
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const fetchCompanies = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page,
          limit: PAGE_LIMIT,
        };

        const currentSearch = searchParams.get("search");

        if (currentSearch) {
          params.search = currentSearch;
        }

        const data = await getCompanies(params);

        if (cancelled) return;

        setCompanies(data.companies || []);

        setPagination({
          currentPage: data.currentPage || page,
          totalPages: data.totalPages || 1,
          totalCount: data.totalCount || 0,
        });
      } catch (err) {
        if (cancelled) return;

        setCompanies([]);

        setError(
          err.response?.data?.message ||
            "Unable to load companies. Please try again.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCompanies();

    return () => {
      cancelled = true;
    };
  }, [queryString]);

  // ========================================
  // SEARCH COMPANIES
  // ========================================

  const handleSearch = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();
    const value = search.trim();

    if (value) {
      params.set("search", value);
    }

    params.set("page", "1");

    setSearchParams(params);
  };

  // ========================================
  // CLEAR SEARCH
  // ========================================

  const handleClearSearch = () => {
    setSearch("");
    setSearchParams({ page: "1" });
  };

  // ========================================
  // PAGINATION
  // ========================================

  const changePage = (nextPage) => {
    const params = new URLSearchParams(searchParams);

    params.set("page", String(nextPage));

    setSearchParams(params);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-sky-50">
      {/* ================================= */}
      {/* PAGE HEADER */}
      {/* ================================= */}

      <section className="relative isolate overflow-hidden border-b border-indigo-100">
        {/* BACKGROUND IMAGE */}

        <img
          src={companiesHeroImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />

        {/* GRADIENT OVERLAY */}

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-white/95 via-white/85 to-white/45" />

        {/* HEADER CONTENT */}

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/90 px-4 py-2 text-xs font-bold uppercase tracking-wider text-brand-600 shadow-sm">
              <BadgeCheck size={15} />
              Trusted Companies
            </span>

            <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Discover Companies
              <span className="mt-1 block text-brand-600">
                Where Careers Grow
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-700 sm:text-lg">
              Explore verified companies, learn about their workplace and
              discover opportunities to build your future.
            </p>

            {/* SEARCH */}

            <form
              onSubmit={handleSearch}
              className="mt-8 flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-white/95 p-3 shadow-lg sm:flex-row sm:items-center"
            >
              <div className="relative min-w-0 flex-1">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by company name..."
                  className="w-full rounded-xl bg-slate-50 py-3.5 pl-11 pr-10 text-sm text-slate-700 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-100"
                />

                {search && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                <Search size={17} />
                Search Companies
              </button>
            </form>

            <p className="mt-4 flex items-center gap-2 text-xs text-slate-600">
              <BadgeCheck size={15} className="text-emerald-600" />
              All listed companies are verified.
            </p>
          </div>
        </div>
      </section>

      {/* ================================= */}
      {/* COMPANIES LISTING */}
      {/* ================================= */}

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* RESULTS HEADING */}

        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
              Explore Organizations
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Verified Companies
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {loading
                ? "Discovering companies..."
                : `${pagination.totalCount} companies found`}
            </p>
          </div>

          {/* WORKSPACE-AWARE FIND JOBS LINK */}

          <Link
            to={jobsUrl}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 py-2.5 text-sm font-semibold text-brand-600 shadow-sm transition hover:border-brand-200 hover:bg-brand-50"
          >
            <BriefcaseBusiness size={16} />
            Explore Jobs
          </Link>
        </div>

        {/* SEARCH INDICATOR */}

        {searchParams.get("search") && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-white p-4">
            <p className="text-sm text-slate-600">
              Showing results for{" "}
              <span className="font-semibold text-slate-900">
                "{searchParams.get("search")}"
              </span>
            </p>

            <button
              type="button"
              onClick={handleClearSearch}
              className="text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Clear search
            </button>
          </div>
        )}

        {/* ERROR STATE */}

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* LOADING STATE */}

        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        )}

        {/* COMPANIES GRID */}

        {!loading && !error && companies.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <CompanyCard key={company._id} company={company} />
            ))}
          </div>
        )}

        {/* EMPTY STATE */}

        {!loading && !error && companies.length === 0 && (
          <div className="rounded-2xl border border-dashed border-indigo-200 bg-white px-5 py-20 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-brand-600">
              <Building2 size={32} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              No companies found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              We couldn't find companies matching your search. Try another
              company name.
            </p>

            <button
              type="button"
              onClick={handleClearSearch}
              className="mt-6 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              View All Companies
            </button>
          </div>
        )}

        {/* PAGINATION */}

        {!loading && !error && companies.length > 0 && (
          <div className="mt-10 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <button
              type="button"
              disabled={pagination.currentPage <= 1}
              onClick={() => changePage(pagination.currentPage - 1)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
              <span className="hidden sm:inline">Previous</span>
            </button>

            <span className="text-sm font-medium text-slate-500">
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
      </section>
    </div>
  );
}

export default CompaniesPage;
