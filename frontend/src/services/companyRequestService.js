import api from "./api";

// Register a new company
export const createCompanyRequest = async (companyData) => {
  const response = await api.post("/company-requests", companyData);
  return response.data;
};

// Get company registration request history
export const getMyCompanyRegistrationRequests = async () => {
  const response = await api.get("/company-requests");
  return response.data;
};

// Associate with or change an existing company
export const createCompanyAssociationRequest = async (formData) => {
  const response = await api.post("/recruiter-company-requests", formData);
  return response.data;
};

// Get association/change request history
export const getMyCompanyAssociationRequests = async () => {
  const response = await api.get("/recruiter-company-requests");
  return response.data;
};
