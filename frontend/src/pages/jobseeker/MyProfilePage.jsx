import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  GraduationCap,
  BriefcaseBusiness,
  FolderKanban,
  MapPin,
  Globe,
  Plus,
  Trash2,
  Save,
  LoaderCircle,
  CheckCircle2,
  Mail,
  Phone,
  Sparkles,
  Upload,
  ImagePlus,
  FileText,
  Download,
} from "lucide-react";

import {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  uploadMyProfileImage,
  getAssetUrl,
  downloadMyResume,
} from "../../services/jobseekerProfileService";

// ==========================================
// INITIAL FORM DATA
// ==========================================

const initialForm = {
  phone: "",
  profileImage: "",
  headline: "",
  about: "",
  skills: "",

  location: {
    city: "",
    state: "",
    country: "",
    geo: undefined,
  },

  education: [],
  experience: [],
  projects: [],

  socialLinks: {
    linkedin: "",
    github: "",
    portfolio: "",
    website: "",
  },
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const getInitials = (name = "") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

const toDateInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().slice(0, 10);
};

const splitList = (value = "") => {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const getFileName = (value) => {
  if (!value) return "";

  try {
    return decodeURIComponent(value.split("?")[0].split("/").pop());
  } catch {
    return "Previously uploaded file";
  }
};

// ==========================================
// EMPTY ITEM FUNCTIONS
// ==========================================

const emptyEducation = () => ({
  institutionName: "",
  degree: "",
  fieldOfStudy: "",
  specialization: "",
  startYear: "",
  endYear: "",
  currentlyStudying: false,
  grade: "",
  description: "",
});

const emptyExperience = () => ({
  jobTitle: "",
  companyName: "",
  employmentType: "",
  workMode: "",
  startDate: "",
  endDate: "",
  currentlyWorking: false,
  description: "",
});

const emptyProject = () => ({
  title: "",
  description: "",
  technologies: "",
  projectUrl: "",
  githubUrl: "",
});

// ==========================================
// REUSABLE INPUT COMPONENTS
// ==========================================

function FormField({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
  readOnly = false,
  min,
  max,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        min={min}
        max={max}
        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${
          readOnly
            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500"
            : "border-slate-200 bg-white text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
        }`}
      />
    </div>
  );
}

function FormTextarea({ label, value, onChange, placeholder = "", rows = 4 }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <textarea
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
      />
    </div>
  );
}

function ProfileSection({
  icon: Icon,
  title,
  description,
  color = "indigo",
  count,
  children,
}) {
  const colors = {
    indigo: "border-t-indigo-500 bg-indigo-100 text-indigo-700",
    violet: "border-t-violet-500 bg-violet-100 text-violet-700",
    emerald: "border-t-emerald-500 bg-emerald-100 text-emerald-700",
    amber: "border-t-amber-500 bg-amber-100 text-amber-700",
    pink: "border-t-pink-500 bg-pink-100 text-pink-700",
    blue: "border-t-blue-500 bg-blue-100 text-blue-700",
    cyan: "border-t-cyan-500 bg-cyan-100 text-cyan-700",
  };

  const selectedColor = colors[color];

  return (
    <section
      className={`overflow-hidden rounded-3xl border border-slate-200 border-t-4 ${selectedColor.split(" ")[0]} bg-white shadow-sm`}
    >
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${selectedColor.split(" ").slice(1).join(" ")}`}
        >
          <Icon size={23} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            {title}
          </h2>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {description}
          </p>
        </div>

        {count !== undefined && (
          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
            {count} Added
          </span>
        )}
      </div>

      <div className="p-5 sm:p-7">{children}</div>
    </section>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

function MyProfilePage() {
  const photoInputRef = useRef(null);
  const resumeInputRef = useRef(null);

  const [formData, setFormData] = useState(initialForm);
  const [user, setUser] = useState(null);

  const [resumeName, setResumeName] = useState("");
  const [downloadingResume, setDownloadingResume] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [avatarError, setAvatarError] = useState(false);

  // ========================================
  // FETCH PROFILE
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMyProfile();
        const profile = data.profile;

        if (cancelled) return;

        setUser(profile.user || null);

        setFormData({
          phone: profile.phone || "",
          profileImage: getAssetUrl(profile.profileImage || ""),
          headline: profile.headline || "",
          about: profile.about || "",

          skills: Array.isArray(profile.skills)
            ? profile.skills.join(", ")
            : "",

          location: {
            city: profile.location?.city || "",
            state: profile.location?.state || "",
            country: profile.location?.country || "",
            geo: profile.location?.geo,
          },

          education: (profile.education || []).map((item) => ({
            ...item,
            startYear: item.startYear ?? "",
            endYear: item.endYear ?? "",
          })),

          experience: (profile.experience || []).map((item) => ({
            ...item,
            startDate: toDateInput(item.startDate),
            endDate: toDateInput(item.endDate),
          })),

          projects: (profile.projects || []).map((item) => ({
            ...item,
            technologies: Array.isArray(item.technologies)
              ? item.technologies.join(", ")
              : "",
          })),

          socialLinks: {
            ...initialForm.socialLinks,
            ...profile.socialLinks,
          },
        });

        if (profile.resume) {
          setResumeName(getFileName(profile.resume));
        } else {
          setResumeName("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Unable to load your profile.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  // ========================================
  // COMMON INPUT HANDLERS
  // ========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccess("");
  };

  const handleLocationChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      location: {
        ...prev.location,
        [name]: value,
      },
    }));

    setSuccess("");
  };

  const handleSocialChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [name]: value,
      },
    }));

    setSuccess("");
  };

  // ========================================
  // ARRAY HANDLERS
  // ========================================

  const updateArrayItem = (section, index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }));

    setSuccess("");
  };

  const addArrayItem = (section, newItem) => {
    setFormData((prev) => ({
      ...prev,
      [section]: [...prev[section], newItem],
    }));

    setSuccess("");
  };

  const removeArrayItem = (section, index) => {
    setFormData((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, itemIndex) => itemIndex !== index),
    }));

    setSuccess("");
  };

  // ========================================
  // UPLOAD PROFILE PHOTO
  // ========================================

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Profile photo must be smaller than 2 MB.");
      e.target.value = "";
      return;
    }

    try {
      setUploadingPhoto(true);
      setError("");
      setSuccess("");

      const data = await uploadMyProfileImage(file);

      const imagePath = data.profileImage || data.profile?.profileImage;

      const imageUrl = getAssetUrl(imagePath);

      if (!imageUrl) {
        throw new Error("Uploaded image URL was not returned.");
      }

      setFormData((prev) => ({
        ...prev,
        profileImage: imageUrl,
      }));

      setAvatarError(false);
      setSuccess("Profile photo uploaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Profile photo upload failed.",
      );
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  // ========================================
  // UPLOAD RESUME
  // ========================================

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validExtension = /\.(pdf|doc|docx)$/i.test(file.name);

    if (!validExtension) {
      setError("Please upload a PDF, DOC or DOCX file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    try {
      setUploadingResume(true);
      setError("");
      setSuccess("");

      const data = await uploadMyResume(file);

      setResumeName(file.name);

      setSuccess("Resume uploaded successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Resume upload failed.");
    } finally {
      setUploadingResume(false);
      e.target.value = "";
    }
  };
  // ========================================
  // DOWNLOAD RESUME
  // ========================================

  const handleResumeDownload = async () => {
    try {
      setDownloadingResume(true);
      setError("");

      const blob = await downloadMyResume();

      const fileUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = resumeName || "resume";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(fileUrl);
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to download resume.");
    } finally {
      setDownloadingResume(false);
    }
  };

  // ========================================
  // SAVE PROFILE
  // ========================================

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        phone: formData.phone,
        headline: formData.headline,
        about: formData.about,
        skills: splitList(formData.skills),

        location: {
          ...formData.location,
        },

        education: formData.education.map((item) => ({
          ...item,
          startYear: item.startYear === "" ? undefined : Number(item.startYear),

          endYear: item.currentlyStudying
            ? null
            : item.endYear === ""
              ? undefined
              : Number(item.endYear),
        })),

        experience: formData.experience.map((item) => ({
          ...item,
          startDate: item.startDate || undefined,
          endDate: item.currentlyWorking ? null : item.endDate || undefined,
        })),

        projects: formData.projects.map((item) => ({
          ...item,
          technologies: splitList(item.technologies),
        })),

        socialLinks: {
          ...formData.socialLinks,
        },
      };

      const data = await updateMyProfile(payload);

      setSuccess(data.message || "Your profile has been updated successfully.");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // LOADING SCREEN
  // ========================================

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-indigo-600"
          />

          <p className="mt-4 text-sm font-semibold text-slate-600">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  // ========================================
  // LOCATION TEXT
  // ========================================

  const locationText = [
    formData.location.city,
    formData.location.state,
    formData.location.country,
  ]
    .filter(Boolean)
    .join(", ");

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
        {/* PAGE HEADER */}

        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-indigo-700 shadow-sm">
            <Sparkles size={14} />
            Jobseeker Workspace
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
            Manage your personal details, education and professional experience.
          </p>
        </div>

        {/* PROFILE SUMMARY BANNER */}

        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 p-6 text-white shadow-xl sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/20 bg-white/10 text-2xl font-extrabold text-white">
              {formData.profileImage && !avatarError ? (
                <img
                  src={formData.profileImage}
                  alt="Profile"
                  className="h-full w-full object-cover"
                  onError={() => setAvatarError(true)}
                />
              ) : (
                getInitials(user?.name || "User")
              )}
            </div>

            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                <UserRound size={12} />
                Jobseeker Account
              </span>

              <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                {user?.name || "Welcome, Jobseeker"}
              </h2>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-300">
                {user?.email && (
                  <span className="flex items-center gap-2 break-all">
                    <Mail size={15} />
                    {user.email}
                  </span>
                )}

                {formData.phone && (
                  <span className="flex items-center gap-2">
                    <Phone size={15} />
                    {formData.phone}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm font-semibold text-white">
                {formData.headline || "Add your professional headline"}
              </p>

              {locationText && (
                <p className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                  <MapPin size={14} />
                  {locationText}
                </p>
              )}
            </div>

            <div className="hidden rounded-2xl border border-white/10 bg-white/5 p-4 text-center sm:block">
              <Sparkles size={25} className="mx-auto text-violet-300" />

              <p className="mt-2 text-xs font-bold text-white">
                Career Profile
              </p>

              <p className="mt-1 text-[10px] text-slate-400">
                Make it stand out
              </p>
            </div>
          </div>
        </section>

        {/* ERROR MESSAGE */}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {success && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700"
          >
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        {/* PROFILE FORM */}

        <form onSubmit={handleSave} className="space-y-7">
          {/* PROFILE & RESUME UPLOAD */}

          <section className="mb-8 overflow-hidden rounded-3xl border border-blue-200 bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 text-slate-900 shadow-lg shadow-blue-100">
            <div className="border-b border-blue-100 px-6 py-6 sm:px-8">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Personal Documents
              </span>

              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                Profile & Resume
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Upload your profile picture and latest resume.
              </p>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-8">
              {/* PROFILE PHOTO */}

              <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                    <ImagePlus size={23} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">Profile Photo</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      JPG, PNG or WebP · Max 2 MB
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col items-center">
                  <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-blue-200 bg-blue-50 text-2xl font-bold text-blue-700">
                    {formData.profileImage && !avatarError ? (
                      <img
                        src={formData.profileImage}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                        onError={() => setAvatarError(true)}
                      />
                    ) : (
                      getInitials(user?.name || "User")
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={uploadingPhoto}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {uploadingPhoto ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <Upload size={17} />
                    )}

                    {uploadingPhoto ? "Uploading Photo..." : "Upload Photo"}
                  </button>

                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                </div>
              </div>

              {/* RESUME */}

              <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-sky-100 p-3 text-sky-600">
                    <FileText size={23} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">Resume / CV</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      PDF, DOC or DOCX · Max 5 MB
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-blue-200 bg-sky-50 px-4 text-center">
                  <FileText size={34} className="text-blue-500" />

                  <p className="mt-3 max-w-full break-all text-sm font-semibold text-slate-800">
                    {resumeName || "No resume uploaded"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Keep your latest resume ready for employers.
                  </p>

                  {resumeName && (
                    <button
                      type="button"
                      onClick={handleResumeDownload}
                      disabled={downloadingResume}
                      className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-blue-600 transition hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {downloadingResume ? (
                        <LoaderCircle size={15} className="animate-spin" />
                      ) : (
                        <Download size={15} />
                      )}

                      {downloadingResume
                        ? "Downloading..."
                        : "Download Current Resume"}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => resumeInputRef.current?.click()}
                  disabled={uploadingResume}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-sky-700 disabled:opacity-50"
                >
                  {uploadingResume ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Upload size={17} />
                  )}

                  {uploadingResume ? "Uploading Resume..." : "Upload Resume"}
                </button>

                <input
                  ref={resumeInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={handleResumeUpload}
                />
              </div>
            </div>
          </section>

          {/* ================================= */}
          {/* PERSONAL INFORMATION */}
          {/* ================================= */}

          <ProfileSection
            icon={UserRound}
            title="Personal Information"
            description="Your basic contact and profile details"
            color="indigo"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Full Name" value={user?.name || ""} readOnly />

              <FormField
                label="Email Address"
                value={user?.email || ""}
                readOnly
              />

              <FormField
                label="Phone Number"
                value={formData.phone}
                onChange={(e) =>
                  handleChange({
                    target: { name: "phone", value: e.target.value },
                  })
                }
                placeholder="Enter phone number"
              />
            </div>

            <p className="mt-4 rounded-xl bg-indigo-50 px-4 py-3 text-xs text-indigo-700">
              Your name and email are managed through your registered account.
            </p>
          </ProfileSection>

          {/* ================================= */}
          {/* PROFESSIONAL SUMMARY */}
          {/* ================================= */}

          <ProfileSection
            icon={BriefcaseBusiness}
            title="Professional Summary"
            description="Tell employers about your professional identity"
            color="violet"
          >
            <div className="space-y-5">
              <FormField
                label="Professional Headline"
                value={formData.headline}
                onChange={(e) =>
                  handleChange({
                    target: { name: "headline", value: e.target.value },
                  })
                }
                placeholder="e.g. B.Tech CSE Student | Full Stack Developer"
              />

              <FormTextarea
                label="About Me"
                value={formData.about}
                onChange={(e) =>
                  handleChange({
                    target: { name: "about", value: e.target.value },
                  })
                }
                placeholder="Tell employers about yourself, your interests, achievements and career goals..."
                rows={5}
              />

              <div>
                <FormTextarea
                  label="Technical Skills"
                  value={formData.skills}
                  onChange={(e) =>
                    handleChange({
                      target: { name: "skills", value: e.target.value },
                    })
                  }
                  placeholder="Java, React.js, Node.js, MongoDB, DSA..."
                  rows={3}
                />

                <p className="mt-2 text-xs text-slate-400">
                  Separate multiple skills with commas.
                </p>
              </div>

              {formData.skills.trim() && (
                <div className="flex flex-wrap gap-2">
                  {splitList(formData.skills).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </ProfileSection>

          {/* ================================= */}
          {/* LOCATION */}
          {/* ================================= */}

          <ProfileSection
            icon={MapPin}
            title="Location"
            description="Let employers know where you are based"
            color="blue"
          >
            <div className="grid gap-5 sm:grid-cols-3">
              <FormField
                label="City"
                value={formData.location.city}
                onChange={(e) =>
                  handleLocationChange({
                    target: { name: "city", value: e.target.value },
                  })
                }
                placeholder="e.g. Greater Noida"
              />

              <FormField
                label="State"
                value={formData.location.state}
                onChange={(e) =>
                  handleLocationChange({
                    target: { name: "state", value: e.target.value },
                  })
                }
                placeholder="e.g. Uttar Pradesh"
              />

              <FormField
                label="Country"
                value={formData.location.country}
                onChange={(e) =>
                  handleLocationChange({
                    target: { name: "country", value: e.target.value },
                  })
                }
                placeholder="e.g. India"
              />
            </div>
          </ProfileSection>

          {/* ================================= */}
          {/* EDUCATION */}
          {/* ================================= */}

          <ProfileSection
            icon={GraduationCap}
            title="Education"
            description="Showcase your academic qualifications"
            color="emerald"
            count={formData.education.length}
          >
            <div className="space-y-5">
              {formData.education.map((item, index) => (
                <div
                  key={item._id || index}
                  className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 sm:p-6"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">
                      Education #{index + 1}
                    </h3>

                    <button
                      type="button"
                      onClick={() => removeArrayItem("education", index)}
                      className="rounded-xl p-2 text-red-500 hover:bg-red-100"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      label="Institution / College"
                      value={item.institutionName}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "institutionName",
                          e.target.value,
                        )
                      }
                      placeholder="College name"
                    />

                    <FormField
                      label="Degree"
                      value={item.degree}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "degree",
                          e.target.value,
                        )
                      }
                      placeholder="e.g. B.Tech"
                    />

                    <FormField
                      label="Field of Study"
                      value={item.fieldOfStudy}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "fieldOfStudy",
                          e.target.value,
                        )
                      }
                      placeholder="e.g. Computer Science"
                    />

                    <FormField
                      label="Specialization"
                      value={item.specialization}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "specialization",
                          e.target.value,
                        )
                      }
                      placeholder="e.g. Data Science"
                    />

                    <FormField
                      label="Start Year"
                      type="number"
                      min="1950"
                      max="2100"
                      value={item.startYear}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "startYear",
                          e.target.value,
                        )
                      }
                      placeholder="e.g. 2024"
                    />

                    {!item.currentlyStudying && (
                      <FormField
                        label="End Year"
                        type="number"
                        min="1950"
                        max="2100"
                        value={item.endYear}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            index,
                            "endYear",
                            e.target.value,
                          )
                        }
                        placeholder="e.g. 2028"
                      />
                    )}

                    <FormField
                      label="Grade / CGPA / Percentage"
                      value={item.grade}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "grade",
                          e.target.value,
                        )
                      }
                      placeholder="e.g. 8.0 CGPA"
                    />
                  </div>

                  <label className="mt-5 flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={Boolean(item.currentlyStudying)}
                      onChange={(e) => {
                        const checked = e.target.checked;

                        updateArrayItem(
                          "education",
                          index,
                          "currentlyStudying",
                          checked,
                        );

                        if (checked) {
                          updateArrayItem("education", index, "endYear", "");
                        }
                      }}
                      className="h-4 w-4 accent-emerald-600"
                    />
                    I am currently studying here
                  </label>

                  <div className="mt-5">
                    <FormTextarea
                      label="Description"
                      value={item.description}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "description",
                          e.target.value,
                        )
                      }
                      placeholder="Additional academic information..."
                      rows={3}
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => addArrayItem("education", emptyEducation())}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-300 px-4 py-3.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50"
              >
                <Plus size={18} />
                Add Education
              </button>
            </div>
          </ProfileSection>

          {/* ================================= */}
          {/* EXPERIENCE */}
          {/* ================================= */}

          <ProfileSection
            icon={BriefcaseBusiness}
            title="Work Experience"
            description="Add your jobs, internships and freelance experience"
            color="amber"
            count={formData.experience.length}
          >
            <div className="space-y-5">
              {formData.experience.map((item, index) => (
                <div
                  key={item._id || index}
                  className="rounded-2xl border border-amber-100 bg-amber-50/40 p-4 sm:p-6"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">
                      Experience #{index + 1}
                    </h3>

                    <button
                      type="button"
                      onClick={() => removeArrayItem("experience", index)}
                      className="rounded-xl p-2 text-red-500 hover:bg-red-100"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      label="Job Title"
                      value={item.jobTitle}
                      onChange={(e) =>
                        updateArrayItem(
                          "experience",
                          index,
                          "jobTitle",
                          e.target.value,
                        )
                      }
                      placeholder="e.g. Software Developer"
                    />

                    <FormField
                      label="Company Name"
                      value={item.companyName}
                      onChange={(e) =>
                        updateArrayItem(
                          "experience",
                          index,
                          "companyName",
                          e.target.value,
                        )
                      }
                      placeholder="Company name"
                    />

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Employment Type
                      </label>

                      <select
                        value={item.employmentType || ""}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            index,
                            "employmentType",
                            e.target.value,
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                      >
                        <option value="">Select employment type</option>
                        <option value="full-time">Full Time</option>
                        <option value="part-time">Part Time</option>
                        <option value="internship">Internship</option>
                        <option value="contract">Contract</option>
                        <option value="freelance">Freelance</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Work Mode
                      </label>

                      <select
                        value={item.workMode || ""}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            index,
                            "workMode",
                            e.target.value,
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                      >
                        <option value="">Select work mode</option>
                        <option value="onsite">On-site</option>
                        <option value="hybrid">Hybrid</option>
                        <option value="remote">Remote</option>
                      </select>
                    </div>

                    <FormField
                      label="Start Date"
                      type="date"
                      value={item.startDate}
                      onChange={(e) =>
                        updateArrayItem(
                          "experience",
                          index,
                          "startDate",
                          e.target.value,
                        )
                      }
                    />

                    {!item.currentlyWorking && (
                      <FormField
                        label="End Date"
                        type="date"
                        value={item.endDate}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            index,
                            "endDate",
                            e.target.value,
                          )
                        }
                      />
                    )}
                  </div>

                  <label className="mt-5 flex cursor-pointer items-center gap-2 rounded-xl border border-amber-100 bg-white px-4 py-3 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={Boolean(item.currentlyWorking)}
                      onChange={(e) => {
                        const checked = e.target.checked;

                        updateArrayItem(
                          "experience",
                          index,
                          "currentlyWorking",
                          checked,
                        );

                        if (checked) {
                          updateArrayItem("experience", index, "endDate", "");
                        }
                      }}
                      className="h-4 w-4 accent-amber-600"
                    />
                    I currently work here
                  </label>

                  <div className="mt-5">
                    <FormTextarea
                      label="Responsibilities / Description"
                      value={item.description}
                      onChange={(e) =>
                        updateArrayItem(
                          "experience",
                          index,
                          "description",
                          e.target.value,
                        )
                      }
                      placeholder="Describe your responsibilities and achievements..."
                      rows={3}
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => addArrayItem("experience", emptyExperience())}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-amber-300 px-4 py-3.5 text-sm font-bold text-amber-700 transition hover:bg-amber-50"
              >
                <Plus size={18} />
                Add Experience
              </button>
            </div>
          </ProfileSection>

          {/* ================================= */}
          {/* PROJECTS */}
          {/* ================================= */}

          <ProfileSection
            icon={FolderKanban}
            title="Projects"
            description="Showcase your academic, personal and professional work"
            color="pink"
            count={formData.projects.length}
          >
            <div className="space-y-5">
              {formData.projects.map((item, index) => (
                <div
                  key={item._id || index}
                  className="rounded-2xl border border-pink-100 bg-pink-50/40 p-4 sm:p-6"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">
                      Project #{index + 1}
                    </h3>

                    <button
                      type="button"
                      onClick={() => removeArrayItem("projects", index)}
                      className="rounded-xl p-2 text-red-500 hover:bg-red-100"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="space-y-5">
                    <FormField
                      label="Project Title"
                      value={item.title}
                      onChange={(e) =>
                        updateArrayItem(
                          "projects",
                          index,
                          "title",
                          e.target.value,
                        )
                      }
                      placeholder="Enter project name"
                    />

                    <FormTextarea
                      label="Project Description"
                      value={item.description}
                      onChange={(e) =>
                        updateArrayItem(
                          "projects",
                          index,
                          "description",
                          e.target.value,
                        )
                      }
                      placeholder="Explain what your project does..."
                      rows={3}
                    />

                    <FormField
                      label="Technologies Used"
                      value={item.technologies}
                      onChange={(e) =>
                        updateArrayItem(
                          "projects",
                          index,
                          "technologies",
                          e.target.value,
                        )
                      }
                      placeholder="React, Node.js, MongoDB"
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        label="Live Project URL"
                        value={item.projectUrl}
                        onChange={(e) =>
                          updateArrayItem(
                            "projects",
                            index,
                            "projectUrl",
                            e.target.value,
                          )
                        }
                        placeholder="https://example.com"
                      />

                      <FormField
                        label="GitHub URL"
                        value={item.githubUrl}
                        onChange={(e) =>
                          updateArrayItem(
                            "projects",
                            index,
                            "githubUrl",
                            e.target.value,
                          )
                        }
                        placeholder="https://github.com/..."
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => addArrayItem("projects", emptyProject())}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-pink-300 px-4 py-3.5 text-sm font-bold text-pink-700 transition hover:bg-pink-50"
              >
                <Plus size={18} />
                Add Project
              </button>
            </div>
          </ProfileSection>

          {/* ================================= */}
          {/* SOCIAL LINKS */}
          {/* ================================= */}

          <ProfileSection
            icon={Globe}
            title="Social & Professional Links"
            description="Help recruiters explore your professional presence"
            color="cyan"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                label="LinkedIn Profile"
                value={formData.socialLinks.linkedin}
                onChange={(e) =>
                  handleSocialChange({
                    target: { name: "linkedin", value: e.target.value },
                  })
                }
                placeholder="https://linkedin.com/in/..."
              />

              <FormField
                label="GitHub Profile"
                value={formData.socialLinks.github}
                onChange={(e) =>
                  handleSocialChange({
                    target: { name: "github", value: e.target.value },
                  })
                }
                placeholder="https://github.com/..."
              />

              <FormField
                label="Portfolio"
                value={formData.socialLinks.portfolio}
                onChange={(e) =>
                  handleSocialChange({
                    target: { name: "portfolio", value: e.target.value },
                  })
                }
                placeholder="https://yourportfolio.com"
              />

              <FormField
                label="Personal Website"
                value={formData.socialLinks.website}
                onChange={(e) =>
                  handleSocialChange({
                    target: { name: "website", value: e.target.value },
                  })
                }
                placeholder="https://yourwebsite.com"
              />
            </div>
          </ProfileSection>

          {/* ================================= */}
          {/* SAVE PROFILE */}
          {/* ================================= */}

          <div className="sticky bottom-3 z-20 flex flex-col-reverse items-stretch justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-xl sm:flex-row sm:items-center sm:p-5">
            <div>
              <p className="text-sm font-bold text-slate-800">
                Keep your profile updated
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Save your personal, education and professional details.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving Profile...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Profile
                </>
              )}
            </button>
          </div>
        </form>

        {/* FOOTER NOTE */}

        <div className="mt-7 flex items-center justify-center gap-2 text-center text-xs text-slate-400">
          <CheckCircle2 size={14} className="text-emerald-500" />
          Your profile information is managed securely.
        </div>
      </div>
    </div>
  );
}

export default MyProfilePage;
