import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Mail,
  Phone,
  Download,
  Eye,
  X,
  CheckCircle2,
  Clock,
  Video,
  Building2,
  Loader2,
  RefreshCw,
  FileText,
  GraduationCap,
  Globe,
  Sparkles,
  CalendarPlus,
  ExternalLink,
  AlertCircle,
  Filter,
  UserRound,
  Award,
  Code2,
} from "lucide-react";

import {
  getMyJobs,
  getJobApplicants,
  getApplicantProfile,
  updateApplicationStatus,
  downloadApplicantResume,
  scheduleInterview,
  getRecruiterInterviews,
} from "../../services/recruiterService";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getId = (value) => {
  if (!value) return "";
  return String(value._id || value.id || value);
};

const getInitials = (name = "Applicant") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const formatDate = (date) => {
  if (!date) return "Not available";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  applied: "bg-blue-50 text-blue-700 border-blue-200",
  shortlisted: "bg-violet-50 text-violet-700 border-violet-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  selected: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const getStatusStyle = (status) =>
  statusStyles[String(status || "").toLowerCase()] ||
  "bg-slate-100 text-slate-600 border-slate-200";

const getApplicant = (application) =>
  application?.applicant || application?.jobseeker || application?.user || {};

const getApplicantName = (application) => {
  const applicant = getApplicant(application);
  return applicant.name || applicant.fullName || "Applicant";
};

const getApplicantEmail = (application) =>
  getApplicant(application).email || "";

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function ApplicantsPage() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [applicants, setApplicants] = useState([]);
  const [interviews, setInterviews] = useState([]);

  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [loadingInterviews, setLoadingInterviews] = useState(false);

  const [pageError, setPageError] = useState("");
  const [pageMessage, setPageMessage] = useState({
    type: "",
    text: "",
  });

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const [updatingApplicationId, setUpdatingApplicationId] = useState("");
  const [downloadingApplicationId, setDownloadingApplicationId] = useState("");
  const [statusConfirmation, setStatusConfirmation] = useState(null);

  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [interviewApplication, setInterviewApplication] = useState(null);
  const [schedulingInterview, setSchedulingInterview] = useState(false);

  const [interviewForm, setInterviewForm] = useState({
    roundName: "Technical Round 1",
    interviewType: "online",
    scheduledAt: "",
    duration: 30,
    meetingLink: "",
    location: "",
    notes: "",
  });

  const showMessage = (type, text) => {
    setPageError("");
    setPageMessage({ type, text });
  };

  // --------------------------------------------------
  // LOAD JOBS
  // --------------------------------------------------

  const loadJobs = useCallback(async () => {
    try {
      setLoadingJobs(true);
      setPageError("");

      const response = await getMyJobs();
      const jobList = response.jobs || [];

      setJobs(jobList);

      if (jobList.length > 0) {
        setSelectedJobId((current) => {
          if (current && jobList.some((job) => getId(job) === current)) {
            return current;
          }
          return getId(jobList[0]);
        });
      } else {
        setSelectedJobId("");
        setApplicants([]);
      }
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to load your jobs.",
      );
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  // --------------------------------------------------
  // LOAD INTERVIEWS
  // --------------------------------------------------

  const loadInterviews = useCallback(async () => {
    try {
      setLoadingInterviews(true);
      const response = await getRecruiterInterviews();
      setInterviews(response.interviews || []);
    } catch (error) {
      console.error("Interview loading error:", error);
    } finally {
      setLoadingInterviews(false);
    }
  }, []);

  // --------------------------------------------------
  // LOAD APPLICANTS
  // --------------------------------------------------

  const loadApplicants = useCallback(async () => {
    if (!selectedJobId) {
      setApplicants([]);
      return;
    }

    try {
      setLoadingApplicants(true);
      setPageError("");

      const response = await getJobApplicants(selectedJobId);
      setApplicants(response.applications || response.applicants || []);
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to load applicants.",
      );
      setApplicants([]);
    } finally {
      setLoadingApplicants(false);
    }
  }, [selectedJobId]);

  useEffect(() => {
    loadJobs();
    loadInterviews();
  }, [loadJobs, loadInterviews]);

  useEffect(() => {
    loadApplicants();
  }, [loadApplicants]);

  // --------------------------------------------------
  // FILTERS AND STATISTICS
  // --------------------------------------------------

  const filteredApplicants = useMemo(() => {
    return applicants.filter((application) => {
      const name = getApplicantName(application).toLowerCase();
      const email = getApplicantEmail(application).toLowerCase();
      const query = search.toLowerCase();

      const matchesSearch = name.includes(query) || email.includes(query);

      const status = String(application.status || "").toLowerCase();

      const matchesFilter = activeFilter === "all" || status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [applicants, search, activeFilter]);

  const stats = useMemo(
    () => ({
      total: applicants.length,
      shortlisted: applicants.filter((item) => item.status === "shortlisted")
        .length,
      pending: applicants.filter((item) =>
        ["pending", "applied"].includes(item.status),
      ).length,
      rejected: applicants.filter((item) => item.status === "rejected").length,
    }),
    [applicants],
  );

  const selectedJob = jobs.find((job) => getId(job) === selectedJobId);

  // --------------------------------------------------
  // VIEW PROFILE
  // --------------------------------------------------

  const handleViewProfile = async (application) => {
    setSelectedApplicant(application);
    setProfileData(null);
    setLoadingProfile(true);
    setPageMessage({ type: "", text: "" });

    try {
      const response = await getApplicantProfile(getId(application));
      setProfileData(response);
    } catch (error) {
      setSelectedApplicant(null);
      showMessage(
        "error",
        error.response?.data?.message || "Unable to load applicant profile.",
      );
    } finally {
      setLoadingProfile(false);
    }
  };

  const closeProfile = () => {
    setSelectedApplicant(null);
    setProfileData(null);
  };

  // --------------------------------------------------
  // UPDATE APPLICATION STATUS
  // --------------------------------------------------

  const handleStatusUpdate = async (application, status) => {
    try {
      setUpdatingApplicationId(getId(application));
      setPageMessage({ type: "", text: "" });

      await updateApplicationStatus(getId(application), status);

      setStatusConfirmation(null);
      await loadApplicants();

      showMessage(
        "success",
        status === "shortlisted"
          ? "Applicant shortlisted successfully."
          : "Applicant rejected successfully.",
      );
    } catch (error) {
      setStatusConfirmation(null);

      showMessage(
        "error",
        error.response?.data?.message || "Unable to update application status.",
      );
    } finally {
      setUpdatingApplicationId("");
    }
  };

  // --------------------------------------------------
  // DOWNLOAD RESUME
  // --------------------------------------------------

  const handleDownloadResume = async (application) => {
    try {
      setDownloadingApplicationId(getId(application));

      const response = await downloadApplicantResume(getId(application));

      const blob = new Blob([response.data], {
        type: response.headers?.["content-type"] || "application/pdf",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${getApplicantName(application).replace(
        /\s+/g,
        "_",
      )}_Resume.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      showMessage(
        "error",
        error.response?.data?.message || "Unable to download resume.",
      );
    } finally {
      setDownloadingApplicationId("");
    }
  };

  // --------------------------------------------------
  // INTERVIEW CHECK
  // --------------------------------------------------

  const hasActiveInterview = (application) => {
    return interviews.some((interview) => {
      const interviewApplicationId =
        interview.application?._id || interview.application;

      const sameApplication =
        String(interviewApplicationId) === String(getId(application));

      const activeStatuses = ["scheduled", "confirmed", "reschedule_requested"];

      return (
        sameApplication &&
        activeStatuses.includes(String(interview.status || "").toLowerCase())
      );
    });
  };

  // --------------------------------------------------
  // OPEN AND CLOSE INTERVIEW MODAL
  // --------------------------------------------------

  const openInterviewModal = (application) => {
    if (hasActiveInterview(application)) {
      showMessage(
        "error",
        "An active interview is already scheduled for this applicant.",
      );
      return;
    }

    setPageMessage({ type: "", text: "" });
    setInterviewApplication(application);

    setInterviewForm({
      roundName: "Technical Round 1",
      interviewType: "online",
      scheduledAt: "",
      duration: 30,
      meetingLink: "",
      location: "",
      notes: "",
    });

    setShowInterviewModal(true);
  };

  const closeInterviewModal = () => {
    if (schedulingInterview) return;
    setShowInterviewModal(false);
    setInterviewApplication(null);
  };

  const handleInterviewFormChange = (event) => {
    const { name, value } = event.target;

    setInterviewForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // --------------------------------------------------
  // SCHEDULE INTERVIEW
  // --------------------------------------------------

  const handleScheduleInterview = async (event) => {
    event.preventDefault();

    if (!interviewApplication) return;

    if (!interviewForm.scheduledAt) {
      showMessage("error", "Please select interview date and time.");
      return;
    }

    const selectedDate = new Date(interviewForm.scheduledAt);

    if (selectedDate <= new Date()) {
      showMessage("error", "Interview date and time must be in the future.");
      return;
    }

    if (
      interviewForm.interviewType === "online" &&
      !interviewForm.meetingLink.trim()
    ) {
      showMessage("error", "Please enter the meeting link.");
      return;
    }

    if (
      interviewForm.interviewType === "in-person" &&
      !interviewForm.location.trim()
    ) {
      showMessage("error", "Please enter the interview location.");
      return;
    }

    const payload = {
      roundName: interviewForm.roundName,
      interviewType: interviewForm.interviewType,
      scheduledAt: selectedDate.toISOString(),
      duration: Number(interviewForm.duration),
      meetingLink:
        interviewForm.interviewType === "online"
          ? interviewForm.meetingLink.trim()
          : "",
      location:
        interviewForm.interviewType === "in-person"
          ? interviewForm.location.trim()
          : "",
      notes: interviewForm.notes.trim(),
    };

    try {
      setSchedulingInterview(true);
      setPageMessage({ type: "", text: "" });

      await scheduleInterview(getId(interviewApplication), payload);

      await loadInterviews();

      setShowInterviewModal(false);
      setInterviewApplication(null);

      showMessage("success", "Interview scheduled successfully.");
    } catch (error) {
      showMessage(
        "error",
        error.response?.data?.message || "Unable to schedule interview.",
      );
    } finally {
      setSchedulingInterview(false);
    }
  };

  // --------------------------------------------------
  // PROFILE MODAL
  // --------------------------------------------------

  const ProfileModal = () => {
    const profile = profileData?.profile || {};
    const application = profileData?.application || {};

    // Cloudinary returns an absolute URL
    const profileImage = profile.profileImage || "";

    // Profile image error state
    const [imageError, setImageError] = useState(false);

    // Reset image error when applicant changes
    useEffect(() => {
      setImageError(false);
    }, [profileImage]);

    if (!selectedApplicant) return null;

    const applicant = application.applicant || {};

    const name = applicant.name || getApplicantName(selectedApplicant);
    const email = applicant.email || getApplicantEmail(selectedApplicant);
    const phone = profile.phone || applicant.phone || "";

    const skills = Array.isArray(profile.skills) ? profile.skills : [];
    const education = Array.isArray(profile.education) ? profile.education : [];
    const experience = Array.isArray(profile.experience)
      ? profile.experience
      : [];
    const projects = Array.isArray(profile.projects) ? profile.projects : [];

    const socialLinks = profile.socialLinks || {};
    const location = profile.location || {};  

    const Section = ({ title, icon: Icon, children }) => (
      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
            <Icon size={18} />
          </div>
          <h3 className="font-bold text-slate-800">{title}</h3>
        </div>
        {children}
      </section>
    );

    const Empty = ({ text }) => (
      <p className="text-sm text-slate-400">{text}</p>
    );

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6">
        <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-slate-50 shadow-2xl">
          <div className="relative shrink-0 overflow-hidden bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 px-6 py-7 text-white sm:px-8">
            <button
              onClick={closeProfile}
              className="absolute right-5 top-5 rounded-full bg-white/15 p-2 hover:bg-white/25"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/40 bg-white/20 text-2xl font-bold text-white">
                {profileImage && !imageError ? (
                  <img
                    src={profileImage}
                    alt={`${name}'s profile`}
                    className="h-full w-full object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  getInitials(name).charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-violet-200">
                  Jobseeker Profile
                </p>
                <h2 className="text-2xl font-extrabold">{name}</h2>
                <p className="mt-1 text-sm text-blue-100">
                  {profile.headline || "Professional Profile"}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-white/90">
                  {email && (
                    <span className="flex items-center gap-1.5">
                      <Mail size={14} /> {email}
                    </span>
                  )}
                  {phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone size={14} /> {phone}
                    </span>
                  )}
                  {(location.city || location.state || location.country) && (
                    <span className="flex items-center gap-1.5">
                      <MapPin size={14} />
                      {[location.city, location.state, location.country]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
            {loadingProfile ? (
              <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-slate-500">
                <Loader2 size={35} className="animate-spin text-violet-600" />
                <p className="text-sm font-semibold">
                  Loading complete profile...
                </p>
              </div>
            ) : !profileData?.profile ? (
              <div className="rounded-2xl bg-white p-10 text-center">
                <AlertCircle className="mx-auto text-amber-500" size={35} />
                <p className="mt-3 font-bold text-slate-700">
                  Profile information unavailable
                </p>
              </div>
            ) : (
              <>
                <Section title="Professional Summary" icon={UserRound}>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                    {profile.about || "No professional summary added yet."}
                  </p>
                </Section>

                <Section title="Personal Information" icon={UserRound}>
                  <div className="grid gap-4 text-sm sm:grid-cols-2">
                    {[
                      ["Full Name", name],
                      ["Email Address", email],
                      ["Phone Number", phone],
                      [
                        "Location",
                        [location.city, location.state, location.country]
                          .filter(Boolean)
                          .join(", "),
                      ],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xs text-slate-400">{label}</p>
                        <p className="mt-1 break-words font-semibold text-slate-800">
                          {value || "Not provided"}
                        </p>
                      </div>
                    ))}
                  </div>
                </Section>

                <Section title="Technical Skills" icon={Code2}>
                  {skills.length ? (
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-full border border-violet-100 bg-violet-50 px-3 py-2 text-xs font-bold text-violet-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <Empty text="No skills added yet." />
                  )}
                </Section>

                <Section title="Education" icon={GraduationCap}>
                  {education.length ? (
                    <div className="space-y-5">
                      {education.map((item, index) => (
                        <div
                          key={index}
                          className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                        >
                          <h4 className="font-bold text-slate-800">
                            {item.degree || "Degree not specified"}
                          </h4>
                          <p className="mt-1 text-sm font-semibold text-violet-700">
                            {item.institutionName ||
                              "Institution not specified"}
                          </p>
                          {item.fieldOfStudy && (
                            <p className="mt-1 text-sm text-slate-600">
                              Field: {item.fieldOfStudy}
                            </p>
                          )}
                          {item.specialization && (
                            <p className="mt-1 text-sm text-slate-600">
                              Specialization: {item.specialization}
                            </p>
                          )}
                          <p className="mt-2 text-xs text-slate-500">
                            {item.startYear || ""}
                            {item.startYear && item.endYear ? " - " : ""}
                            {item.currentlyStudying
                              ? "Currently Studying"
                              : item.endYear || ""}
                          </p>
                          {item.grade && (
                            <p className="mt-2 text-sm font-semibold text-emerald-700">
                              Grade / CGPA: {item.grade}
                            </p>
                          )}
                          {item.description && (
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                              {item.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Empty text="No education details added yet." />
                  )}
                </Section>

                <Section title="Work Experience" icon={BriefcaseBusiness}>
                  {experience.length ? (
                    <div className="space-y-5">
                      {experience.map((item, index) => (
                        <div
                          key={index}
                          className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                        >
                          <h4 className="font-bold text-slate-800">
                            {item.jobTitle || "Job title not specified"}
                          </h4>
                          <p className="mt-1 text-sm font-semibold text-violet-700">
                            {item.companyName || "Company not specified"}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {item.employmentType && (
                              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold capitalize text-blue-700">
                                {item.employmentType.replace("-", " ")}
                              </span>
                            )}
                            {item.workMode && (
                              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold capitalize text-indigo-700">
                                {item.workMode}
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-xs text-slate-500">
                            {item.startDate ? formatDate(item.startDate) : ""}
                            {item.startDate ? " - " : ""}
                            {item.currentlyWorking
                              ? "Currently Working"
                              : item.endDate
                                ? formatDate(item.endDate)
                                : ""}
                          </p>
                          {item.description && (
                            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                              {item.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Empty text="No work experience added yet." />
                  )}
                </Section>

                <Section title="Projects" icon={Sparkles}>
                  {projects.length ? (
                    <div className="grid gap-4 md:grid-cols-2">
                      {projects.map((project, index) => (
                        <div
                          key={index}
                          className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                        >
                          <h4 className="font-bold text-slate-800">
                            {project.title || "Untitled Project"}
                          </h4>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                            {project.description || "No description provided."}
                          </p>
                          {project.technologies?.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {project.technologies.map((technology, i) => (
                                <span
                                  key={i}
                                  className="rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700"
                                >
                                  {technology}
                                </span>
                              ))}
                            </div>
                          )}
                          <div className="mt-4 flex flex-wrap gap-3">
                            {project.projectUrl && (
                              <a
                                href={project.projectUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"
                              >
                                <ExternalLink size={14} /> Live Project
                              </a>
                            )}
                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:underline"
                              >
                                <Code2 size={14} /> Source Code
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Empty text="No projects added yet." />
                  )}
                </Section>

                <Section title="Social & Professional Links" icon={Globe}>
                  <div className="flex flex-wrap gap-3">
                    {[
                      [
                        "LinkedIn",
                        socialLinks.linkedin,
                        "bg-blue-50 text-blue-700",
                      ],
                      [
                        "GitHub",
                        socialLinks.github,
                        "bg-slate-100 text-slate-700",
                      ],
                      [
                        "Portfolio",
                        socialLinks.portfolio,
                        "bg-violet-50 text-violet-700",
                      ],
                      [
                        "Website",
                        socialLinks.website,
                        "bg-emerald-50 text-emerald-700",
                      ],
                    ]
                      .filter((item) => item[1])
                      .map(([label, url, style]) => (
                        <a
                          key={label}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className={`rounded-xl px-4 py-2.5 text-sm font-bold hover:opacity-80 ${style}`}
                        >
                          {label}
                        </a>
                      ))}
                    {!socialLinks.linkedin &&
                      !socialLinks.github &&
                      !socialLinks.portfolio &&
                      !socialLinks.website && (
                        <Empty text="No social links added yet." />
                      )}
                  </div>
                </Section>

                <Section title="Application Details" icon={FileText}>
                  <div className="grid gap-4 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-slate-400">Applied Date</p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {formatDate(application.appliedAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">
                        Application Status
                      </p>
                      <span
                        className={`mt-1 inline-block rounded-full border px-3 py-1 text-xs font-bold capitalize ${getStatusStyle(application.status)}`}
                      >
                        {application.status || "Unknown"}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Resume</p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {application.resumeAvailable
                          ? "Resume available"
                          : "Resume not available"}
                      </p>
                    </div>
                  </div>
                </Section>
              </>
            )}
          </div>

          <div className="flex shrink-0 justify-end border-t border-slate-200 bg-white px-5 py-4">
            <button
              onClick={closeProfile}
              className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-200"
            >
              Close Profile
            </button>
          </div>
        </div>
      </div>
    );
  };

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loadingJobs) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-violet-600" size={40} />
          <p className="mt-3 text-sm font-semibold text-slate-500">
            Loading applicants...
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen space-y-7 bg-slate-50/60 p-4 sm:p-6 lg:p-8">
      {/* HEADER */}

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 p-6 text-white shadow-xl shadow-indigo-200/40 sm:p-8">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 right-1/3 h-52 w-52 rounded-full bg-blue-300/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-violet-100">
              <Users size={14} /> Talent Management
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Applicants
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
              Review job applications, explore jobseeker profiles, shortlist
              talented candidates and schedule interviews.
            </p>
          </div>

          <button
            onClick={() => {
              loadApplicants();
              loadInterviews();
            }}
            disabled={loadingApplicants || loadingInterviews}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20 disabled:opacity-60 md:self-center"
          >
            <RefreshCw
              size={16}
              className={
                loadingApplicants || loadingInterviews ? "animate-spin" : ""
              }
            />
            Refresh
          </button>
        </div>
      </div>

      {/* PAGE MESSAGES */}

      {(pageError || pageMessage.text) && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 text-sm font-medium ${
            pageMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {pageMessage.type === "success" ? (
            <CheckCircle2 size={19} className="shrink-0" />
          ) : (
            <AlertCircle size={19} className="shrink-0" />
          )}

          <p className="min-w-0 flex-1">{pageMessage.text || pageError}</p>

          <button
            onClick={() => {
              setPageError("");
              setPageMessage({ type: "", text: "" });
            }}
            className="shrink-0 rounded-lg p-1 hover:bg-black/5"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          title="Total Applicants"
          value={stats.total}
          icon={Users}
          color="violet"
          subtitle="Applications received"
        />
        <StatCard
          title="Shortlisted"
          value={stats.shortlisted}
          icon={UserCheck}
          color="emerald"
          subtitle="Potential candidates"
        />
        <StatCard
          title="Pending Review"
          value={stats.pending}
          icon={Clock}
          color="amber"
          subtitle="Awaiting your decision"
        />
        <StatCard
          title="Rejected"
          value={stats.rejected}
          icon={UserX}
          color="rose"
          subtitle="Not moving forward"
        />
      </div>

      {/* JOB SELECTOR */}

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
            <BriefcaseBusiness size={18} />
          </div>
          <div>
            <h2 className="font-bold text-slate-800">Select Job</h2>
            <p className="text-xs text-slate-500">
              Choose a job to view its applicants
            </p>
          </div>
        </div>

        {jobs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <BriefcaseBusiness size={35} className="mx-auto text-slate-400" />
            <h3 className="mt-3 font-bold text-slate-700">No jobs available</h3>
            <p className="mt-1 text-sm text-slate-500">
              Post a job to start receiving applications.
            </p>
            <button
              onClick={() => navigate("/recruiter/jobs/create")}
              className="mt-4 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700"
            >
              Post a Job
            </button>
          </div>
        ) : (
          <select
            value={selectedJobId}
            onChange={(event) => {
              setSelectedJobId(event.target.value);
              setStatusConfirmation(null);
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
          >
            {jobs.map((job) => (
              <option key={getId(job)} value={getId(job)}>
                {job.title}
              </option>
            ))}
          </select>
        )}

        {selectedJob && (
          <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Building2 size={14} />
              {selectedJob.company?.name || "Company"}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={14} />
              {selectedJob.location?.city ||
                selectedJob.branch?.city ||
                selectedJob.workMode ||
                "Location not specified"}
            </span>
            <span className="flex items-center gap-1.5">
              <Users size={14} /> {applicants.length} Applicants
            </span>
          </div>
        )}
      </div>

      {/* APPLICANTS LIST */}

      {jobs.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-xl font-extrabold text-slate-800">
                  Job Applications
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Manage and review candidates for this position.
                </p>
              </div>

              <div className="relative w-full lg:max-w-xs">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or email..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { id: "all", label: "All Applicants" },
                { id: "pending", label: "Pending" },
                { id: "applied", label: "Applied" },
                { id: "shortlisted", label: "Shortlisted" },
                { id: "rejected", label: "Rejected" },
                { id: "selected", label: "Selected" },
              ].map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    activeFilter === filter.id
                      ? "bg-violet-600 text-white shadow-md shadow-violet-200"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {loadingApplicants ? (
              <div className="flex min-h-56 flex-col items-center justify-center gap-3">
                <Loader2 className="animate-spin text-violet-600" size={35} />
                <p className="text-sm font-semibold text-slate-500">
                  Loading applicants...
                </p>
              </div>
            ) : filteredApplicants.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-14 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-500">
                  <Filter size={25} />
                </div>
                <h3 className="mt-4 font-bold text-slate-800">
                  No applicants found
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {applicants.length === 0
                    ? "Applications for this job will appear here."
                    : "Try changing your search or status filter."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredApplicants.map((application) => {
                  const applicant = getApplicant(application);
                  const name = getApplicantName(application);
                  const email = getApplicantEmail(application);
                  const applicationId = getId(application);
                  const status = String(
                    application.status || "pending",
                  ).toLowerCase();

                  const alreadyScheduled = hasActiveInterview(application);
                  const isUpdating = updatingApplicationId === applicationId;
                  const isDownloading =
                    downloadingApplicationId === applicationId;

                  return (
                    <div
                      key={applicationId}
                      className="rounded-2xl border border-slate-100 bg-white p-4 transition hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/50 sm:p-5"
                    >
                      <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                        <div className="flex min-w-0 gap-4">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-violet-100 to-blue-100 text-lg font-extrabold text-violet-700">
                            {applicant.profileImage ? (
                              <img
                                src={applicant.profileImage}
                                alt={name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              getInitials(name)
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate font-extrabold text-slate-800">
                                {name}
                              </h3>
                              <span
                                className={`rounded-full border px-2.5 py-1 text-[10px] font-extrabold capitalize ${getStatusStyle(status)}`}
                              >
                                {status}
                              </span>
                            </div>

                            <div className="mt-2 flex flex-col gap-1.5 text-xs text-slate-500 sm:flex-row sm:flex-wrap sm:gap-4">
                              {email && (
                                <span className="flex items-center gap-1.5 break-all">
                                  <Mail size={13} className="shrink-0" />{" "}
                                  {email}
                                </span>
                              )}
                              {applicant.phone && (
                                <span className="flex items-center gap-1.5">
                                  <Phone size={13} /> {applicant.phone}
                                </span>
                              )}
                            </div>

                            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                              <CalendarDays size={13} />
                              Applied on {formatDate(application.appliedAt)}
                            </p>
                          </div>
                        </div>

                        {/* ACTIONS */}

                        <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                          <button
                            onClick={() => handleViewProfile(application)}
                            className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2.5 text-xs font-bold text-violet-700 transition hover:bg-violet-100"
                          >
                            <Eye size={15} /> View Profile
                          </button>

                          <button
                            onClick={() => handleDownloadResume(application)}
                            disabled={isDownloading}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                          >
                            {isDownloading ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <Download size={15} />
                            )}
                            Resume
                          </button>

                          {["pending", "applied"].includes(status) && (
                            <>
                              <button
                                onClick={() =>
                                  setStatusConfirmation({
                                    applicationId,
                                    status: "shortlisted",
                                  })
                                }
                                disabled={isUpdating}
                                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <CheckCircle2 size={15} /> Shortlist
                              </button>

                              <button
                                onClick={() =>
                                  setStatusConfirmation({
                                    applicationId,
                                    status: "rejected",
                                  })
                                }
                                disabled={isUpdating}
                                className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                              >
                                <X size={15} /> Reject
                              </button>
                            </>
                          )}

                          {status === "shortlisted" &&
                            (alreadyScheduled ? (
                              <button
                                onClick={() =>
                                  navigate("/recruiter/interviews")
                                }
                                className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                              >
                                <CheckCircle2 size={15} /> Interview Scheduled
                              </button>
                            ) : (
                              <button
                                onClick={() => openInterviewModal(application)}
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-3 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-lg"
                              >
                                <CalendarPlus size={15} /> Schedule Interview
                              </button>
                            ))}

                          {status === "selected" && (
                            <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700">
                              <Award size={15} /> Selected
                            </span>
                          )}

                          {status === "rejected" && (
                            <span className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-700">
                              <UserX size={15} /> Rejected
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 text-xs font-medium text-slate-500">
            Showing {filteredApplicants.length} of {applicants.length}{" "}
            applicants
          </div>
        </div>
      )}

      {/* PROFILE MODAL */}

      {selectedApplicant && <ProfileModal />}

      {/* STATUS CONFIRMATION MODAL */}

      {statusConfirmation && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-md"
          onClick={() => {
            if (!updatingApplicationId) {
              setStatusConfirmation(null);
            }
          }}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                statusConfirmation.status === "shortlisted"
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              {statusConfirmation.status === "shortlisted" ? (
                <UserCheck size={30} />
              ) : (
                <UserX size={30} />
              )}
            </div>

            <div className="mt-5 text-center">
              <h2 className="text-xl font-extrabold text-slate-900">
                {statusConfirmation.status === "shortlisted"
                  ? "Shortlist Applicant?"
                  : "Reject Applicant?"}
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Are you sure you want to{" "}
                <span
                  className={`font-bold ${
                    statusConfirmation.status === "shortlisted"
                      ? "text-emerald-600"
                      : "text-rose-600"
                  }`}
                >
                  {statusConfirmation.status}
                </span>{" "}
                this applicant? This action will update the applicant's
                application status.
              </p>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setStatusConfirmation(null)}
                disabled={Boolean(updatingApplicationId)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={Boolean(updatingApplicationId)}
                onClick={() => {
                  const application = applicants.find(
                    (item) => getId(item) === statusConfirmation.applicationId,
                  );

                  if (application) {
                    handleStatusUpdate(application, statusConfirmation.status);
                  }
                }}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  statusConfirmation.status === "shortlisted"
                    ? "bg-emerald-600 shadow-emerald-200 hover:bg-emerald-700"
                    : "bg-rose-600 shadow-rose-200 hover:bg-rose-700"
                }`}
              >
                {updatingApplicationId ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {statusConfirmation.status === "shortlisted" ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <X size={17} />
                    )}
                    Yes, Confirm
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCHEDULE INTERVIEW MODAL */}

      {showInterviewModal && interviewApplication && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6">
          <div className="max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-violet-700 to-blue-700 px-6 py-5 text-white">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-violet-200">
                  <CalendarPlus size={15} /> INTERVIEW MANAGEMENT
                </div>
                <h2 className="mt-1 text-xl font-extrabold">
                  Schedule Interview
                </h2>
                <p className="mt-1 text-xs text-blue-100">
                  For {getApplicantName(interviewApplication)}
                </p>
              </div>
              <button
                onClick={closeInterviewModal}
                disabled={schedulingInterview}
                className="rounded-full bg-white/15 p-2 transition hover:bg-white/25 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleScheduleInterview} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Interview Round
                </label>
                <input
                  name="roundName"
                  value={interviewForm.roundName}
                  onChange={handleInterviewFormChange}
                  required
                  placeholder="e.g. Technical Round 1"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Interview Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "online", label: "Online", icon: Video },
                    { value: "in-person", label: "In Person", icon: Building2 },
                    { value: "phone", label: "Phone", icon: Phone },
                  ].map((type) => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() =>
                          setInterviewForm((previous) => ({
                            ...previous,
                            interviewType: type.value,
                          }))
                        }
                        className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-xs font-bold transition ${
                          interviewForm.interviewType === type.value
                            ? "border-violet-400 bg-violet-50 text-violet-700 ring-2 ring-violet-100"
                            : "border-slate-200 text-slate-500 hover:bg-slate-50"
                        }`}
                      >
                        <Icon size={19} /> {type.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    name="scheduledAt"
                    value={interviewForm.scheduledAt}
                    onChange={handleInterviewFormChange}
                    required
                    className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    name="duration"
                    min="1"
                    value={interviewForm.duration}
                    onChange={handleInterviewFormChange}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </div>
              </div>

              {interviewForm.interviewType === "online" && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Meeting Link
                  </label>
                  <input
                    type="url"
                    name="meetingLink"
                    value={interviewForm.meetingLink}
                    onChange={handleInterviewFormChange}
                    required
                    placeholder="https://meet.google.com/..."
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </div>
              )}

              {interviewForm.interviewType === "in-person" && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Interview Location
                  </label>
                  <input
                    name="location"
                    value={interviewForm.location}
                    onChange={handleInterviewFormChange}
                    required
                    placeholder="Enter office address"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Additional Notes
                </label>
                <textarea
                  name="notes"
                  value={interviewForm.notes}
                  onChange={handleInterviewFormChange}
                  rows="3"
                  placeholder="Instructions or topics for the applicant..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeInterviewModal}
                  disabled={schedulingInterview}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={schedulingInterview}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {schedulingInterview ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Scheduling...
                    </>
                  ) : (
                    <>
                      <CalendarPlus size={17} />
                      Confirm Interview
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// STAT CARD
// --------------------------------------------------

function StatCard({ title, value, icon: Icon, color, subtitle }) {
  const colors = {
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-center justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[color]}`}
        >
          <Icon size={21} />
        </div>
        <span className="text-3xl font-extrabold tabular-nums text-slate-800">
          {value}
        </span>
      </div>
      <h3 className="mt-4 text-sm font-bold text-slate-700">{title}</h3>
      <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
    </div>
  );
}
