import api from "./api";

// APPLY FOR JOB
export const applyForJob = async (jobId, applicationData) => {
  const response = await api.post(`/jobs/${jobId}/apply`, applicationData);

  return response.data;
};

// GET MY APPLICATIONS
export const getMyApplications = async () => {
  const response = await api.get("/applications/my-applications");

  return response.data;
};

// WITHDRAW APPLICATION
export const withdrawApplication = async (applicationId) => {
  const response = await api.put(`/applications/${applicationId}/withdraw`);

  return response.data;
};
