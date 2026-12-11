import { Building2 } from "lucide-react";

import JobCard from "../job/JobCard";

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
          /* Reusable Job Cards */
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
