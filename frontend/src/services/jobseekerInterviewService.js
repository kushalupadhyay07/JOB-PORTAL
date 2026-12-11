import api from "./api";

// Get all interviews of logged-in jobseeker
export const getMyInterviews = async () => {
  const response = await api.get("/interviews/my-interviews");
  return response.data;
};

// Confirm a scheduled interview
export const confirmMyInterview = async (interviewId) => {
  const response = await api.patch(`/interviews/${interviewId}/confirm`);

  return response.data;
};
