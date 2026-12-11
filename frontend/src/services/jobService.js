import api from "./api";

// Get all jobs with search, filters and pagination
export const getJobs = async (params = {}) => {
  const response = await api.get("/jobs", {
    params,
  });

  return response.data;
};

// Get single job details
export const getJobById = async (jobId) => {
  const response = await api.get(`/jobs/${jobId}`);

  return response.data;
};

// Get all jobs of a particular company
export const getCompanyJobs = async (companyId, params = {}) => {
  const response = await api.get(`/companies/${companyId}/jobs`, {
    params,
  });

  return response.data;
};

// Save a job
export const saveJob = async (jobId) => {
  const response = await api.post(`/saved-jobs/${jobId}`);

  return response.data;
};

// Get logged-in user's saved jobs
export const getMySavedJobs = async () => {
  const response = await api.get("/saved-jobs");

  return response.data;
};

// Remove a saved job
export const removeSavedJob = async (jobId) => {
  const response = await api.delete(`/saved-jobs/${jobId}`);

  return response.data;
};


export const getNearbyJobs = async ({
  latitude,
  longitude,
  radius = 10,
}) => {
  const response = await api.get("/jobs/nearby", {
    params: {
      latitude,
      longitude,
      radius,
    },
  });

  return response.data;
};