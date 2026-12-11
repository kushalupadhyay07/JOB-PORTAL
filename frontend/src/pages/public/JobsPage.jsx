import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  X,
} from "lucide-react";

import { getJobs } from "../../services/jobService";
import { getCompanies } from "../../services/companyService";
import JobCard from "../../components/job/JobCard";

const emptyFilters = {
  search: "",
  city: "",
  company: "",
  skills: "",
  jobType: "",
  workMode: "",
  minExperience: "",
  maxExperience: "",
  minSalary: "",
  maxSalary: "",
  internshipPaid: "",
  state: "",
  country: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

function getFiltersFromParams(queryString) {
  const params = new URLSearchParams(queryString);

  return Object.keys(emptyFilters).reduce((result, key) => {
    result[key] = params.get(key) || "";
    return result;
  }, {});
}

function FilterPanel({
  filters,
  companies,
  companiesLoading,
  onChange,
  onApply,
  onClear,
  onClose,
}) {
  const handleJobTypeChange = (value) => {
    onChange("jobType", value);

    if (value !== "internship") {
      onChange("internshipPaid", "");
    }
  };

  return (
    <form onSubmit={onApply} className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={18} className="text-brand-600" />
          <h2 className="font-semibold text-slate-900">Filters</h2>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close filters"
          >
            <X size={19} />
          </button>
        )}

        <button
          type="button"
          onClick={onClear}
          className="text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          Clear all
        </button>
      </div>

      {/* Company */}
      <div>
        <label className={labelClass}>Company</label>
        <select
          name="company"
          value={filters.company}
          onChange={(e) => onChange("company", e.target.value)}
          className={inputClass}
          disabled={companiesLoading}
        >
          <option value="">
            {companiesLoading ? "Loading companies..." : "All companies"}
          </option>

          {companies.map((company) => (
            <option key={company._id} value={company._id}>
              {company.name}
            </option>
          ))}
        </select>
      </div>

      {/* Skills */}
      <div>
        <label className={labelClass}>Skill</label>
        <input
          type="text"
          name="skills"
          value={filters.skills}
          onChange={(e) => onChange("skills", e.target.value)}
          placeholder="e.g. React.js"
          className={inputClass}
        />
        <p className="mt-1 text-xs text-slate-400">
          Enter a skill to find relevant jobs.
        </p>
      </div>

      {/* Job Type */}
      <div>
        <label className={labelClass}>Job Type</label>
        <select
          name="jobType"
          value={filters.jobType}
          onChange={(e) => handleJobTypeChange(e.target.value)}
          className={inputClass}
        >
          <option value="">All job types</option>
          <option value="full-time">Full Time</option>
          <option value="part-time">Part Time</option>
          <option value="internship">Internship</option>
          <option value="contract">Contract</option>
        </select>
      </div>

      {/* Work Mode */}
      <div>
        <label className={labelClass}>Work Mode</label>
        <select
          name="workMode"
          value={filters.workMode}
          onChange={(e) => onChange("workMode", e.target.value)}
          className={inputClass}
        >
          <option value="">All work modes</option>
          <option value="onsite">On-site</option>
          <option value="hybrid">Hybrid</option>
          <option value="remote">Remote</option>
        </select>
      </div>

      {/* Experience Range */}
      <div>
        <label className={labelClass}>Experience (Years)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            name="minExperience"
            value={filters.minExperience}
            onChange={(e) => onChange("minExperience", e.target.value)}
            placeholder="Minimum"
            className={inputClass}
          />

          <input
            type="number"
            min="0"
            name="maxExperience"
            value={filters.maxExperience}
            onChange={(e) => onChange("maxExperience", e.target.value)}
            placeholder="Maximum"
            className={inputClass}
          />
        </div>
      </div>

      {/* Salary Range */}
      <div>
        <label className={labelClass}>Salary Range (₹)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            name="minSalary"
            value={filters.minSalary}
            onChange={(e) => onChange("minSalary", e.target.value)}
            placeholder="Minimum"
            className={inputClass}
          />

          <input
            type="number"
            min="0"
            name="maxSalary"
            value={filters.maxSalary}
            onChange={(e) => onChange("maxSalary", e.target.value)}
            placeholder="Maximum"
            className={inputClass}
          />
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Enter amounts in the same units used by your job records.
        </p>
      </div>

      {/* Internship Stipend */}
      {filters.jobType === "internship" && (
        <div>
          <label className={labelClass}>Internship Stipend</label>
          <select
            name="internshipPaid"
            value={filters.internshipPaid}
            onChange={(e) => onChange("internshipPaid", e.target.value)}
            className={inputClass}
          >
            <option value="">Paid or unpaid</option>
            <option value="true">Paid</option>
            <option value="false">Unpaid</option>
          </select>
        </div>
      )}

      {/* Location */}
      <div className="border-t border-slate-100 pt-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-900">
          More Location Filters
        </h3>

        <div className="space-y-3">
          <div>
            <label className={labelClass}>State</label>
            <input
              type="text"
              name="state"
              value={filters.state}
              onChange={(e) => onChange("state", e.target.value)}
              placeholder="e.g. Haryana"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Country</label>
            <input
              type="text"
              name="country"
              value={filters.country}
              onChange={(e) => onChange("country", e.target.value)}
              placeholder="e.g. India"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="w-full rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
      >
        Apply Filters
      </button>
    </form>
  );
}

function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryString = searchParams.toString();

  const [filters, setFilters] = useState(() =>
    getFiltersFromParams(queryString),
  );

  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [loading, setLoading] = useState(true);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const [error, setError] = useState("");
  const [companyError, setCompanyError] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
  });

  const page = Math.max(1, Number(searchParams.get("page") || 1));

  // Keep filter inputs in sync with URL parameters
  useEffect(() => {
    setFilters(getFiltersFromParams(queryString));
  }, [queryString]);

  // Fetch verified companies for the company filter
  useEffect(() => {
    let cancelled = false;

    const fetchCompanies = async () => {
      try {
        setCompaniesLoading(true);
        setCompanyError("");

        const data = await getCompanies({
          page: 1,
          limit: 100,
        });

        if (!cancelled) {
          setCompanies(data.companies || []);
        }
      } catch (err) {
        if (!cancelled) {
          setCompanyError(
            err.response?.data?.message || "Unable to load companies.",
          );
        }
      } finally {
        if (!cancelled) setCompaniesLoading(false);
      }
    };

    fetchCompanies();

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch jobs whenever URL search parameters change
  useEffect(() => {
    let cancelled = false;

    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const params = Object.fromEntries(
          new URLSearchParams(queryString).entries(),
        );

        params.page = page;
        params.limit = 10;

        const data = await getJobs(params);

        if (cancelled) return;

        setJobs(data.jobs || []);

        setPagination({
          currentPage: data.currentPage || page,
          totalPages: data.totalPages || 1,
          totalCount: data.totalCount || 0,
        });
      } catch (err) {
        if (cancelled) return;

        setJobs([]);
        setError(
          err.response?.data?.message ||
            "Unable to load jobs. Please try again.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchJobs();

    return () => {
      cancelled = true;
    };
  }, [queryString, page]);

  const activeFilters = useMemo(() => {
    return [...searchParams.entries()].filter(
      ([key, value]) => key !== "page" && key !== "limit" && value !== "",
    );
  }, [queryString]);

  const handleChange = (name, value) => {
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Apply current filters and update URL
  const handleApplyFilters = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "") {
        params.set(key, value);
      }
    });

    params.set("page", "1");
    setSearchParams(params);
    setMobileFiltersOpen(false);
  };

  // Clear all filters
  const handleClearFilters = () => {
    setFilters({ ...emptyFilters });
    setSearchParams({ page: "1" });
    setMobileFiltersOpen(false);
  };

  // Remove one applied filter
  const removeFilter = (key) => {
    const params = new URLSearchParams(searchParams);
    params.delete(key);
    params.set("page", "1");
    setSearchParams(params);
  };

  const changePage = (nextPage) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(nextPage));
    setSearchParams(params);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const getFilterLabel = (key, value) => {
    if (key === "company") {
      return (
        companies.find((company) => company._id === value)?.name || "Company"
      );
    }

    const labels = {
      search: "Search",
      city: "City",
      skills: "Skill",
      jobType: "Job Type",
      workMode: "Work Mode",
      minExperience: "Min Experience",
      maxExperience: "Max Experience",
      minSalary: "Min Salary",
      maxSalary: "Max Salary",
      internshipPaid: "Internship",
      state: "State",
      country: "Country",
    };

    const formattedValue =
      {
        "full-time": "Full Time",
        "part-time": "Part Time",
        onsite: "On-site",
        hybrid: "Hybrid",
        remote: "Remote",
        true: "Paid",
        false: "Unpaid",
      }[value] || value;

    return `${labels[key] || key}: ${formattedValue}`;
  };

  const filterPanelProps = {
    filters,
    companies,
    companiesLoading,
    onChange: handleChange,
    onApply: handleApplyFilters,
    onClear: handleClearFilters,
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand-600">
            Explore Opportunities
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Find Your Next Job
          </h1>

          <p className="mt-2 text-slate-600">
            Discover opportunities and take the next step in your career.
          </p>
        </div>

        {/* Main Search */}
        <form
          onSubmit={handleApplyFilters}
          className="mb-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-[1fr_1fr_auto] sm:p-4"
        >
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleChange("search", e.target.value)}
              placeholder="Job title, skills or company"
              className="w-full rounded-xl border border-transparent bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-brand-300 focus:bg-white"
            />
          </div>

          <div className="relative">
            <MapPin
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={filters.city}
              onChange={(e) => handleChange("city", e.target.value)}
              placeholder="City or location"
              className="w-full rounded-xl border border-transparent bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-brand-300 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Search Jobs
          </button>
        </form>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Desktop Filters */}
          <aside className="sticky top-24 hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:block">
            <FilterPanel {...filterPanelProps} />
          </aside>

          {/* Jobs Section */}
          <section className="min-w-0">
            {/* Results Heading */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Available Jobs
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {loading
                    ? "Finding opportunities..."
                    : `${pagination.totalCount} jobs found`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 lg:hidden"
              >
                <SlidersHorizontal size={17} />
                Filters
                {activeFilters.length > 0 && (
                  <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs text-white">
                    {activeFilters.length}
                  </span>
                )}
              </button>
            </div>

            {/* Company API Error */}
            {companyError && (
              <p className="mb-4 text-sm text-amber-700">
                {companyError} Company filtering may be unavailable.
              </p>
            )}

            {/* Applied Filters */}
            {activeFilters.length > 0 && (
              <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">
                    Applied Filters
                  </span>

                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                  >
                    Clear all
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeFilters.map(([key, value]) => (
                    <span
                      key={key}
                      className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700"
                    >
                      {getFilterLabel(key, value)}

                      <button
                        type="button"
                        onClick={() => removeFilter(key)}
                        className="rounded-full hover:text-brand-900"
                        aria-label={`Remove ${key} filter`}
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Loading */}
            {loading ? (
              <div className="space-y-5">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white"
                  />
                ))}
              </div>
            ) : jobs.length > 0 ? (
              <div className="space-y-5">
                {jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>
            ) : !error ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
                <Briefcase size={38} className="mx-auto mb-4 text-slate-400" />

                <h3 className="text-lg font-semibold text-slate-900">
                  No jobs found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Try changing your search or removing some filters.
                </p>

                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-5 text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  Clear all filters
                </button>
              </div>
            ) : null}

            {/* Pagination */}
            {!loading && jobs.length > 0 && (
              <div className="mt-8 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={pagination.currentPage <= 1}
                  onClick={() => changePage(pagination.currentPage - 1)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                  <span className="hidden sm:inline">Previous</span>
                </button>

                <span className="text-sm text-slate-500">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={pagination.currentPage >= pagination.totalPages}
                  onClick={() => changePage(pagination.currentPage + 1)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-slate-950/50"
          />

          <div className="absolute right-0 top-0 h-full w-full max-w-sm overflow-y-auto bg-white p-5 shadow-2xl">
            <FilterPanel
              {...filterPanelProps}
              onClose={() => setMobileFiltersOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default JobsPage;
