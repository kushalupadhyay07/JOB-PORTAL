import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "./AuthContext";

import {
  getMySavedJobs,
  saveJob as saveJobApi,
  removeSavedJob as removeSavedJobApi,
} from "../services/jobService";

const SavedJobsContext = createContext(null);

// Get job ID whether job is populated or just an ObjectId
const getSavedJobId = (savedJob) => {
  const job = savedJob?.job;

  return String(job?._id || job || "");
};

export function SavedJobsProvider({ children }) {
  const { user } = useAuth();

  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingJobIds, setPendingJobIds] = useState(() => new Set());

  // Fetch all saved jobs of the logged-in jobseeker
  const refreshSavedJobs = useCallback(async () => {
    if (!user || user.role !== "jobseeker") {
      setSavedJobs([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getMySavedJobs();

      setSavedJobs(Array.isArray(data.savedJobs) ? data.savedJobs : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to fetch saved jobs.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshSavedJobs();
  }, [refreshSavedJobs]);

  // Create a Set for quick saved-job lookup
  const savedJobIds = useMemo(() => {
    return new Set(savedJobs.map(getSavedJobId).filter(Boolean));
  }, [savedJobs]);

  // Save or unsave a job
  const toggleSavedJob = useCallback(
    async (job) => {
      const jobId = String(typeof job === "object" ? job?._id : job || "");

      if (!jobId) {
        throw new Error("Invalid job ID.");
      }

      if (!user || user.role !== "jobseeker") {
        throw new Error("Please login as a jobseeker.");
      }

      if (pendingJobIds.has(jobId)) {
        return savedJobIds.has(jobId);
      }

      setPendingJobIds((previous) => {
        const next = new Set(previous);
        next.add(jobId);
        return next;
      });

      setError("");

      try {
        const isSaved = savedJobIds.has(jobId);

        if (isSaved) {
          await removeSavedJobApi(jobId);

          setSavedJobs((previous) =>
            previous.filter((savedJob) => getSavedJobId(savedJob) !== jobId),
          );

          return false;
        }

        const data = await saveJobApi(jobId);

        setSavedJobs((previous) => {
          const alreadyExists = previous.some(
            (savedJob) => getSavedJobId(savedJob) === jobId,
          );

          if (alreadyExists) {
            return previous;
          }

          return [
            {
              ...data.savedJob,
              job: typeof job === "object" ? job : data.savedJob?.job,
            },
            ...previous,
          ];
        });

        return true;
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to update saved job.",
        );

        throw err;
      } finally {
        setPendingJobIds((previous) => {
          const next = new Set(previous);
          next.delete(jobId);
          return next;
        });
      }
    },
    [user, savedJobIds, pendingJobIds],
  );

  const value = useMemo(
    () => ({
      savedJobs,
      savedJobIds,
      pendingJobIds,
      loading,
      error,
      toggleSavedJob,
      refreshSavedJobs,
    }),
    [
      savedJobs,
      savedJobIds,
      pendingJobIds,
      loading,
      error,
      toggleSavedJob,
      refreshSavedJobs,
    ],
  );

  return (
    <SavedJobsContext.Provider value={value}>
      {children}
    </SavedJobsContext.Provider>
  );
}

export function useSavedJobs() {
  const context = useContext(SavedJobsContext);

  // Allows JobCard to continue working on public pages
  // where SavedJobsProvider is not mounted.
  if (!context) {
    return {
      savedJobs: [],
      savedJobIds: new Set(),
      pendingJobIds: new Set(),
      loading: false,
      error: "",
      toggleSavedJob: async () => false,
      refreshSavedJobs: async () => {},
    };
  }

  return context;
}
