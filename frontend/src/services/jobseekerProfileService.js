import api from "./api";

// Convert backend file path into a browser-accessible URL
export const getAssetUrl = (filePath) => {
  if (!filePath) return "";

  if (/^https?:\/\//i.test(filePath)) {
    return filePath;
  }

  const serverUrl = import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, "");

  return `${serverUrl}/${filePath.replace(/^\/+/, "")}`;
};

// GET MY PROFILE
export const getMyProfile = async () => {
  const response = await api.get("/jobseeker/profile");
  return response.data;
};

// UPDATE MY PROFILE
export const updateMyProfile = async (profileData) => {
  const response = await api.put("/jobseeker/profile", profileData);
  return response.data;
};

// UPLOAD RESUME
export const uploadMyResume = async (file) => {
  const formData = new FormData();
  formData.append("resume", file);

  const response = await api.post("/jobseeker/profile/resume", formData);

  return response.data;
};

// UPLOAD PROFILE PHOTO
export const uploadMyProfileImage = async (file) => {
  const formData = new FormData();
  formData.append("profileImage", file);

  const response = await api.post("/jobseeker/profile/photo", formData);

  return response.data;
};

// DOWNLOAD MY RESUME
export const downloadMyResume = async () => {
  const response = await api.get("/jobseeker/profile/resume", {
    responseType: "blob",
  });

  return response.data;
};
