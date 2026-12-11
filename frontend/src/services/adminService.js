import api from "./api";

// USERS
export const getAdminUsers = async (params = {}) => {
  const response = await api.get("/admin/users", { params });
  return response.data;
};

export const getAdminUserById = async (userId) => {
  const response = await api.get(`/admin/users/${userId}`);
  return response.data;
};

// JOBS
export const getAdminJobs = async (params = {}) => {
  const response = await api.get("/admin/jobs", { params });
  return response.data;
};

export const getAdminJobById = async (jobId) => {
  const response = await api.get(`/admin/jobs/${jobId}`);
  return response.data;
};

// COMPANY REQUESTS
export const getAdminCompanyRequests = async () => {
  const response = await api.get("/admin/company-requests");
  return response.data;
};

export const approveAdminCompanyRequest = async (requestId) => {
  const response = await api.put(
    `/admin/company-requests/${requestId}/approve`,
  );
  return response.data;
};

export const rejectAdminCompanyRequest = async (requestId, rejectionReason) => {
  const response = await api.put(
    `/admin/company-requests/${requestId}/reject`,
    { rejectionReason },
  );
  return response.data;
};

// RECRUITER-COMPANY REQUESTS
export const getAdminRecruiterRequests = async () => {
  const response = await api.get("/admin/recruiter-company-requests");
  return response.data;
};

export const approveAdminRecruiterRequest = async (requestId) => {
  const response = await api.put(
    `/admin/recruiter-company-requests/${requestId}/approve`,
  );
  return response.data;
};

export const rejectAdminRecruiterRequest = async (
  requestId,
  rejectionReason,
) => {
  const response = await api.put(
    `/admin/recruiter-company-requests/${requestId}/reject`,
    { rejectionReason },
  );
  return response.data;
};

// SECURE IDENTITY PROOF
export const getAdminRecruiterIdentityProof = async (requestId) => {
  const response = await api.get(
    `/admin/recruiter-company-requests/${requestId}/identity-proof`,
    { responseType: "blob" },
  );

  return response.data;
};

// RECRUITERS
export const getAdminRecruiters = async () => {
  const response = await api.get("/admin/recruiters");
  return response.data;
};

// USER STATUS
export const updateAdminUserStatus = async (userId, accountStatus) => {
  const response = await api.patch(`/admin/users/${userId}/status`, {
    accountStatus,
  });
  return response.data;
};

export const updateAdminJobModeration = (
  jobId,
  moderationStatus,
  reason = "",
) => {
  return api.patch(`/admin/jobs/${jobId}/moderation-status`, {
    moderationStatus,
    moderationReason: reason,
  });
};

// BRANCH REQUESTS
export const getAdminBranchRequests = async () => {
  const response = await api.get("/admin/branch-requests");
  return response.data;
};

export const approveAdminBranchRequest = async (requestId) => {
  const response = await api.put(`/admin/branch-requests/${requestId}/approve`);
  return response.data;
};

export const rejectAdminBranchRequest = async (requestId, rejectionReason) => {
  const response = await api.put(`/admin/branch-requests/${requestId}/reject`, {
    rejectionReason,
  });
  return response.data;
};

// Fetch logged-in admin's profile
export const getAdminProfile = async () => {
  const response = await api.get("/admin/profile");
  return response.data;
};

// Update admin's editable profile details
export const updateAdminProfile = async (profileData) => {
  const response = await api.patch("/admin/profile", profileData);
  return response.data;
};
