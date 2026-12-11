import api from "./api";

// Get recruiter profile
export const getMyRecruiterProfile = async () => {
  const response = await api.get("/recruiter/profile");
  return response.data;
};

// Update recruiter profile
export const updateMyRecruiterProfile = async (profileData) => {
  const response = await api.put("/recruiter/profile", profileData);
  return response.data;
};

// Get all jobs posted by logged-in recruiter
export const getMyJobs = async () => {
  const response = await api.get("/jobs/my-jobs");
  return response.data;
};

// Get interviews scheduled by recruiter
export const getRecruiterInterviews = async () => {
  const response = await api.get("/interviews/recruiter");
  return response.data;
};

// Get applicants for a particular job
export const getJobApplicants = async (jobId) => {
  const response = await api.get(`/jobs/${jobId}/applicants`);
  return response.data;
};

// Close a job
export const closeMyJob = async (jobId) => {
  const response = await api.put(`/jobs/${jobId}/close`);
  return response.data;
};

// Deactivate a job
export const deactivateMyJob = async (jobId) => {
  const response = await api.put(`/jobs/${jobId}/deactivate`);
  return response.data;
};

export const createJob = async (jobData) => {
  const response = await api.post("/jobs", jobData);
  return response.data;
};

export const uploadRecruiterProfileImage = async (formData) => {
  const response = await api.post("/recruiter/profile/photo", formData);

  return response.data;
};

// Get applicant's complete profile for a particular application
export const getApplicantProfile = async (applicationId) => {
  const response = await api.get(
    `/applications/${applicationId}/applicant-profile`,
  );

  return response.data;
};

// Update application status: shortlisted / rejected / selected
export const updateApplicationStatus = async (applicationId, newStatus) => {
  const response = await api.patch(
    `/applications/${applicationId}/status/${newStatus}`,
  );

  return response.data;
};

// Download applicant resume
export const downloadApplicantResume = async (applicationId) => {
  const response = await api.get(`/${applicationId}/resume`, {
    responseType: "blob",
  });

  return response;
};

// Schedule interview
export const scheduleInterview = async (applicationId, interviewData) => {
  const response = await api.post(
    `/applications/${applicationId}/interviews`,
    interviewData,
  );
  return response.data;
};

// Reschedule interview
export const rescheduleInterview = async (interviewId, scheduledAt) => {
  const response = await api.put(`/interviews/${interviewId}/reschedule`, {
    scheduledAt,
  });
  return response.data;
};

// Cancel interview
export const cancelInterview = async (interviewId, cancellationReason) => {
  const response = await api.put(`/interviews/${interviewId}/cancel`, {
    cancellationReason,
  });
  return response.data;
};

// Complete interview
export const completeInterview = async (interviewId) => {
  const response = await api.put(`/interviews/${interviewId}/complete`);
  return response.data;
};

// Update an existing job
export const updateJob = async (jobId, jobData) => {
  const response = await api.put(`/jobs/${jobId}`, jobData);
  return response.data;
};
