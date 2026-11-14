
import api from "./api";

// Get all verified companies
export const getCompanies = async (params = {}) => {
  const response = await api.get("/companies", {
    params,
  });

  return response.data;
};

// Get single verified company details
export const getCompanyById = async (companyId) => {
  const response = await api.get(`/companies/${companyId}`);

  return response.data;
};
