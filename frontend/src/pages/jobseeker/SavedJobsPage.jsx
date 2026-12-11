import { Bookmark, BriefcaseBusiness, Search, RefreshCw } from "lucide-react";

import { Link } from "react-router-dom";

import JobCard from "../../components/job/JobCard";
import { useSavedJobs } from "../../context/SavedJobsContext";

function SavedJobsPage() {
  const { savedJobs, loading, error, refreshSavedJobs } = useSavedJobs();

  // Ignore saved records whose original job has been deleted
  const availableSavedJobs = savedJobs.filter(
    (savedJob) =>
      savedJob?.job && typeof savedJob.job === "object" && savedJob.job._id,
  );

  // Loading State
  if (loading) {
    return (
      <div>
        <div className="mb-8">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-3 h-4 w-72 animate-pulse rounded bg-slate-200" />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* PAGE HEADER */}

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Bookmark size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Saved Jobs
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Keep track of the opportunities you're interested in.
              </p>
            </div>
          </div>
        </div>

        <Link
          to="/jobseeker/jobs"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Search size={17} />
          Find Jobs
        </Link>
      </div>

      {/* ERROR STATE */}

      {error && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">{error}</p>

          <button
            type="button"
            onClick={refreshSavedJobs}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* EMPTY STATE */}

      {!error && availableSavedJobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
            <Bookmark size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No saved jobs yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            You haven't saved any jobs yet. Explore available opportunities and
            bookmark the ones that interest you.
          </p>

          <Link
            to="/jobseeker/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <BriefcaseBusiness size={17} />
            Explore Jobs
          </Link>
        </div>
      ) : (
        <>
          {/* SAVED JOBS COUNT */}

          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">
              {availableSavedJobs.length}{" "}
              {availableSavedJobs.length === 1 ? "job" : "jobs"} saved
            </p>
          </div>

          {/* JOB CARDS */}

          <div className="grid gap-5 md:grid-cols-2">
            {availableSavedJobs.map((savedJob) => (
              <JobCard key={savedJob._id} job={savedJob.job} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default SavedJobsPage;
