import api from "./api";

export const getMyBranchRequests = async () => {
  const response = await api.get("/branch-requests");
  return response.data;
};

export const createBranchRequest = async (requestData) => {
  const response = await api.post("/branch-requests", requestData);
  return response.data;
};
