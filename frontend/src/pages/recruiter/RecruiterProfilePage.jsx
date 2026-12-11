import { useEffect, useRef, useState } from "react";
import {
  getMyRecruiterProfile,
  updateMyRecruiterProfile,
  uploadRecruiterProfileImage,
} from "../../services/recruiterService";
import api from "../../services/api";

const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  // Remove /api from backend base URL for static uploads
  const baseURL = (api.defaults.baseURL || "").replace(/\/api\/?$/, "");

  const origin = baseURL.startsWith("http") ? baseURL : window.location.origin;

  return `${origin}${imagePath}`;
};

const RecruiterProfilePage = () => {
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    phone: "",
    designation: "",
    linkedinProfile: "",
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    if (!selectedImage) {
      setPreviewImage("");
      return;
    }

    const imageUrl = URL.createObjectURL(selectedImage);
    setPreviewImage(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [selectedImage]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyRecruiterProfile();
      const recruiter = response.profile;

      setProfile(recruiter);

      setFormData({
        phone: recruiter.phone || "",
        designation: recruiter.designation || "",
        linkedinProfile: recruiter.linkedinProfile || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load recruiter profile.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WebP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be less than 2 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setSuccess("");
    setSelectedImage(file);
  };

  const handleUploadPhoto = async () => {
    if (!selectedImage) {
      setError("Please select a photo first.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const data = new FormData();
      data.append("profileImage", selectedImage);

      const response = await uploadRecruiterProfileImage(data);

      setProfile((prev) => ({
        ...prev,
        profileImage: response.profileImage,
      }));

      setSelectedImage(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setSuccess("Profile photo uploaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to upload profile photo.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await updateMyRecruiterProfile(formData);

      // Preserve populated user and company details
      if (response.profile) {
        setProfile((prev) => ({
          ...prev,
          ...response.profile,
          user: prev?.user,
          company: prev?.company,
          profileImage: prev?.profileImage,
        }));
      }

      setSuccess("Profile details updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-gray-600">Loading profile...</div>;
  }

  if (!profile) {
    return (
      <div className="p-6">
        <p className="text-red-600">
          {error || "Recruiter profile not found."}
        </p>
        <button
          onClick={fetchProfile}
          className="mt-3 rounded border border-gray-400 px-4 py-2 text-sm hover:bg-gray-100"
        >
          Retry
        </button>
      </div>
    );
  }

  const currentImage = previewImage || getImageUrl(profile.profileImage);

  return (
    <div className="mx-auto max-w-5xl p-5 md:p-8">
      {/* Page Heading */}
      <div className="mb-7 border-b border-gray-200 pb-5">
        <h1 className="text-2xl font-semibold text-gray-900">My Profile</h1>
        <p className="mt-1 text-sm text-gray-500">
          View and manage your recruiter profile information.
        </p>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-5 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Profile Photo Section */}
      <section className="mb-7 rounded-lg border border-gray-200 bg-white p-5 md:p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">
          Profile Photo
        </h2>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-300 bg-gray-100">
            {currentImage ? (
              <img
                src={currentImage}
                alt="Recruiter profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-3xl font-semibold text-gray-400">
                {profile.user?.name?.charAt(0)?.toUpperCase() || "R"}
              </span>
            )}
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-gray-800">
              Upload your profile photo
            </p>

            <p className="mb-4 text-sm text-gray-500">
              JPG, PNG or WebP. Maximum file size: 2 MB.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleImageSelect}
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="rounded border border-gray-400 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Choose Photo
              </button>

              <button
                type="button"
                onClick={handleUploadPhoto}
                disabled={!selectedImage || uploading}
                className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Upload Photo"}
              </button>
            </div>

            {selectedImage && (
              <p className="mt-3 text-sm text-gray-600">
                Selected: {selectedImage.name}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Personal Information */}
      <form onSubmit={handleSaveChanges}>
        <section className="mb-7 rounded-lg border border-gray-200 bg-white p-5 md:p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            Personal Information
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <input
                type="text"
                value={profile.user?.name || ""}
                readOnly
                className="w-full rounded border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm text-gray-600 outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                value={profile.user?.email || ""}
                readOnly
                className="w-full rounded border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm text-gray-600 outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                className="w-full rounded border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Designation
              </label>
              <input
                type="text"
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                placeholder="e.g. Technical Recruiter"
                className="w-full rounded border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-700"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                LinkedIn Profile
              </label>
              <input
                type="url"
                name="linkedinProfile"
                value={formData.linkedinProfile}
                onChange={handleChange}
                placeholder="https://www.linkedin.com/in/your-profile"
                className="w-full rounded border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-700"
              />
            </div>
          </div>
        </section>

        {/* Company Information */}
        <section className="mb-7 rounded-lg border border-gray-200 bg-white p-5 md:p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            Company Information
          </h2>

          {profile.company ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Company Name
                </label>
                <input
                  type="text"
                  value={profile.company.name || ""}
                  readOnly
                  className="w-full rounded border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm text-gray-600 outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Company Website
                </label>
                <input
                  type="text"
                  value={profile.company.website || ""}
                  readOnly
                  className="w-full rounded border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm text-gray-600 outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Verification Status
                </label>
                <input
                  type="text"
                  value={profile.company.verificationStatus || ""}
                  readOnly
                  className="w-full rounded border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm capitalize text-gray-600 outline-none"
                />
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-600">
              No company is currently associated with your profile.
            </p>
          )}
        </section>

        {/* Save Changes */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-gray-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RecruiterProfilePage;
