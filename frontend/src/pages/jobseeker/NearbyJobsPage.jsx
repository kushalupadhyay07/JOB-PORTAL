import { useState } from "react";
import {
  MapPin,
  Navigation,
  LocateFixed,
  BriefcaseBusiness,
} from "lucide-react";

import JobCard from "../../components/job/JobCard";
import { getNearbyJobs } from "../../services/jobService";

function NearbyJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [radius, setRadius] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const handleFindNearbyJobs = () => {
    if (!navigator.geolocation) {
      setError("Your browser does not support location services.");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(false);
    setJobs([]);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const data = await getNearbyJobs({
            latitude,
            longitude,
            radius,
          });

          setJobs(Array.isArray(data.jobs) ? data.jobs : []);
          setSearched(true);
        } catch (err) {
          setError(
            err.response?.data?.message ||
              "Unable to fetch nearby jobs. Please try again.",
          );
        } finally {
          setLoading(false);
        }
      },
      (geoError) => {
        if (geoError.code === 1) {
          setError(
            "Location permission denied. Please allow location access in your browser.",
          );
        } else if (geoError.code === 2) {
          setError("Your current location is unavailable.");
        } else if (geoError.code === 3) {
          setError("Location request timed out. Please try again.");
        } else {
          setError("Unable to access your location.");
        }

        setLoading(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  };

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}
      <div>
        <div className="flex items-center gap-2 text-sm font-medium text-indigo-600">
          <MapPin size={17} />
          <span>Discover Opportunities</span>
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Nearby Jobs
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Discover job opportunities around your current location. Find relevant
          openings closer to you.
        </p>
      </div>

      {/* LOCATION SEARCH CARD */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Navigation size={23} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">Find Jobs Around You</h2>

              <p className="mt-1 text-sm text-slate-500">
                Allow location access to discover jobs near you.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleFindNearbyJobs}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LocateFixed size={18} />

            {loading ? "Finding Jobs..." : "Find Jobs Near Me"}
          </button>
        </div>

        {/* RADIUS SELECTION */}
        <div className="mt-7 border-t border-slate-100 pt-5">
          <p className="mb-3 text-sm font-semibold text-slate-700">
            Search Radius
          </p>

          <div className="flex flex-wrap gap-2">
            {[5, 10, 25, 50].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRadius(value)}
                disabled={loading}
                aria-pressed={radius === value}
                className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                  radius === value
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                {value} km
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

          <p className="mt-4 font-semibold text-slate-800">
            Finding jobs near you...
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Searching within {radius} km of your location.
          </p>
        </div>
      )}

      {/* INITIAL STATE */}
      {!loading && !searched && !error && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
          <MapPin size={35} className="mx-auto text-slate-400" />

          <h2 className="mt-4 text-lg font-bold text-slate-800">
            Find Opportunities Around You
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Click the button above and allow location access to see active job
            opportunities within your selected radius.
          </p>
        </div>
      )}

      {/* JOB RESULTS */}
      {!loading && searched && !error && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Jobs Near You
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Within {radius} km of your current location
              </p>
            </div>

            <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
              {jobs.length} {jobs.length === 1 ? "Job" : "Jobs"} Found
            </span>
          </div>

          {jobs.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <BriefcaseBusiness size={35} className="mx-auto text-slate-400" />

              <h3 className="mt-4 font-bold text-slate-800">
                No Nearby Jobs Found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                We couldn't find active jobs within {radius} km. Try increasing
                your search radius.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default NearbyJobsPage;
