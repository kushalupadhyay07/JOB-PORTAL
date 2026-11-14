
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
