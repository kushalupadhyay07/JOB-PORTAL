import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  LoaderCircle,
  MapPin,
  Save,
  X,
  ShieldAlert,
} from "lucide-react";

import {
  getMyJobs,
  getMyRecruiterProfile,
  updateJob,
} from "../../services/recruiterService";

import { getCompanyBranches } from "../../services/companyService";

const initialForm = {
  title: "",
  description: "",
  jobType: "full-time",
  workMode: "onsite",
  minYears: "0",
  maxYears: "",
  salaryMin: "",
  salaryMax: "",
  salaryPeriod: "year",
  internshipDuration: "",
  isPaid: true,
  stipend: "",
  branch: "",
  applicationDeadline: "",
};

// Handles both populated objects and plain MongoDB ObjectIds.
const getId = (value) => {
  if (!value) return "";
  return String(value._id || value);
};

// Format a date using local date values to avoid UTC date shifting.
const formatDateForInput = (dateValue) => {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const EditJobPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");

  const [branches, setBranches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [hasEditAccess, setHasEditAccess] = useState(false);

  const isInternship = form.jobType === "internship";
  const isRemote = form.workMode === "remote";
  const needsBranch = !isRemote;

  const selectedBranch = useMemo(
    () => branches.find((branch) => getId(branch) === form.branch),
    [branches, form.branch],
  );

  useEffect(() => {
    let isMounted = true;

    const loadJobData = async () => {
      try {
        setLoading(true);
        setError("");
        setHasEditAccess(false);

        // Fetch recruiter jobs and recruiter profile.
        const [jobsResponse, profileResponse] = await Promise.all([
          getMyJobs(),
          getMyRecruiterProfile(),
        ]);

        if (!isMounted) return;

        const jobs = jobsResponse.jobs || [];
        const job = jobs.find((item) => getId(item) === id);

        if (!job) {
          setError(
            "Job not found, or you do not have permission to access this job.",
          );
          return;
        }

        const recruiterProfile = profileResponse.profile;

        const recruiterCompanyId = getId(recruiterProfile?.company);
        const jobCompanyId = getId(job.company);

        // Verify that the recruiter's current company matches the job company.
        if (
          !recruiterCompanyId ||
          !jobCompanyId ||
          recruiterCompanyId !== jobCompanyId
        ) {
          setError(
            "You are not authorized to edit this job because it does not belong to your currently associated company. You can still close or deactivate this job from My Jobs, if permitted.",
          );
          return;
        }

        if (!isMounted) return;

        setHasEditAccess(true);

        // Load branches belonging to the recruiter's current company.
        let companyBranches = [];

        if (recruiterCompanyId) {
          const branchesResponse = await getCompanyBranches(recruiterCompanyId);

          companyBranches = branchesResponse.branches || [];
        }

        if (!isMounted) return;

        setBranches(companyBranches);

        // Populate the form with existing job details.
        setForm({
          title: job.title || "",
          description: job.description || "",
          jobType: job.jobType || "full-time",
          workMode: job.workMode || "onsite",

          minYears: String(job.experience?.minYears ?? 0),

          maxYears:
            job.experience?.maxYears !== undefined &&
            job.experience?.maxYears !== null
              ? String(job.experience.maxYears)
              : "",

          salaryMin:
            job.salary?.min !== undefined && job.salary?.min !== null
              ? String(job.salary.min)
              : "",

          salaryMax:
            job.salary?.max !== undefined && job.salary?.max !== null
              ? String(job.salary.max)
              : "",

          salaryPeriod: job.salary?.period || "year",

          internshipDuration: job.internshipDuration || "",
          isPaid: job.isPaid ?? true,

          stipend:
            job.stipend !== undefined && job.stipend !== null
              ? String(job.stipend)
              : "",

          branch: getId(job.branch),

          applicationDeadline: formatDateForInput(job.applicationDeadline),
        });

        setSkills(Array.isArray(job.skills) ? job.skills : []);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            "Unable to load job details. Please try again.",
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadJobData();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();

    if (!skill) return;

    const alreadyExists = skills.some(
      (item) => item.toLowerCase() === skill.toLowerCase(),
    );

    if (!alreadyExists) {
      setSkills((prev) => [...prev, skill]);
    }

    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((skill) => skill !== skillToRemove));
  };

  const validateForm = () => {
    if (!form.title.trim()) {
      return "Job title is required.";
    }

    if (!form.description.trim()) {
      return "Job description is required.";
    }

    if (needsBranch && !form.branch) {
      return "Please select a branch for onsite and hybrid jobs.";
    }

    if (
      needsBranch &&
      !branches.some((branch) => getId(branch) === form.branch)
    ) {
      return "Please select a valid branch belonging to your company.";
    }

    const minExperience = Number(form.minYears);
    const maxExperience = Number(form.maxYears);

    if (
      form.minYears === "" ||
      !Number.isFinite(minExperience) ||
      minExperience < 0
    ) {
      return "Please enter a valid minimum experience.";
    }

    if (
      form.maxYears !== "" &&
      (!Number.isFinite(maxExperience) || maxExperience < minExperience)
    ) {
      return "Maximum experience cannot be less than minimum experience.";
    }

    if (isInternship) {
      if (!form.internshipDuration.trim()) {
        return "Internship duration is required.";
      }

      if (
        form.isPaid &&
        (form.stipend === "" ||
          !Number.isFinite(Number(form.stipend)) ||
          Number(form.stipend) < 0)
      ) {
        return "Please enter a valid stipend.";
      }
    } else {
      if (
        form.salaryMin !== "" &&
        (!Number.isFinite(Number(form.salaryMin)) || Number(form.salaryMin) < 0)
      ) {
        return "Please enter a valid minimum salary.";
      }

      if (
        form.salaryMax !== "" &&
        (!Number.isFinite(Number(form.salaryMax)) || Number(form.salaryMax) < 0)
      ) {
        return "Please enter a valid maximum salary.";
      }

      if (
        form.salaryMin !== "" &&
        form.salaryMax !== "" &&
        Number(form.salaryMin) > Number(form.salaryMax)
      ) {
        return "Maximum salary cannot be less than minimum salary.";
      }
    }

    if (!form.applicationDeadline) {
      return "Please select an application deadline.";
    }

    if (form.applicationDeadline <= getTodayDate()) {
      return "Application deadline must be a future date.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!hasEditAccess) {
      setError("You are not authorized to edit this job.");
      return;
    }

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);

      // Build the location object using the selected branch.
      let location = null;

      if (needsBranch && selectedBranch) {
        location = {
          address: selectedBranch.address,
          city: selectedBranch.city,
          state: selectedBranch.state,
          country: selectedBranch.country,
          geo: selectedBranch.geo,
        };
      }

      const jobData = {
        title: form.title.trim(),
        description: form.description.trim(),
        skills,

        jobType: form.jobType,
        workMode: form.workMode,

        experience: {
          minYears: Number(form.minYears),
          maxYears: form.maxYears === "" ? null : Number(form.maxYears),
        },

        branch: isRemote ? null : form.branch,
        location,

        applicationDeadline: form.applicationDeadline,

        ...(isInternship
          ? {
              internshipDuration: form.internshipDuration.trim(),
              isPaid: form.isPaid,
              stipend: form.isPaid ? Number(form.stipend) : null,
              salary: null,
            }
          : {
              salary: {
                min: form.salaryMin === "" ? null : Number(form.salaryMin),

                max: form.salaryMax === "" ? null : Number(form.salaryMax),

                currency: "INR",
                period: form.salaryPeriod,
              },

              internshipDuration: null,
              isPaid: null,
              stipend: null,
            }),
      };

      await updateJob(id, jobData);

      setSuccess("Job updated successfully!");

      setTimeout(() => {
        navigate("/recruiter/jobs");
      }, 1000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update the job. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-indigo-600" />

        <span className="ml-3 text-gray-600">Loading job details...</span>
      </div>
    );
  }

  // Show an access-denied or loading error screen.
  if (error && !hasEditAccess) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-red-100 p-3 text-red-600">
            <ShieldAlert size={24} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Unable to Edit Job
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">{error}</p>

            <button
              type="button"
              onClick={() => navigate("/recruiter/jobs")}
              className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <ArrowLeft size={17} />
              Back to My Jobs
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate("/recruiter/jobs")}
            className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600"
          >
            <ArrowLeft size={17} />
            Back to My Jobs
          </button>

          <h1 className="text-2xl font-bold text-gray-900">Edit Job</h1>

          <p className="mt-1 text-sm text-gray-500">
            Update your job details and save the changes.
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
          <BriefcaseBusiness size={24} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
              <BriefcaseBusiness size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                Basic Job Information
              </h2>

              <p className="text-sm text-gray-500">
                Job title, description and required skills
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Job Title *
              </label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Frontend Developer"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Job Description *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={6}
                placeholder="Describe the role, responsibilities and requirements..."
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Required Skills
              </label>

              <div className="flex gap-2">
                <input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="Enter a skill"
                  className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />

                <button
                  type="button"
                  onClick={addSkill}
                  className="rounded-xl bg-indigo-600 px-5 font-medium text-white hover:bg-indigo-700"
                >
                  Add
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm text-indigo-700"
                  >
                    {skill}

                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Job Type and Work Mode */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="mb-5 font-semibold text-gray-900">
            Job Type & Work Mode
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Job Type *
              </label>

              <select
                name="jobType"
                value={form.jobType}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              >
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="internship">Internship</option>
                <option value="contract">Contract</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Work Mode *
              </label>

              <select
                name="workMode"
                value={form.workMode}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              >
                <option value="onsite">Onsite</option>
                <option value="hybrid">Hybrid</option>
                <option value="remote">Remote</option>
              </select>
            </div>
          </div>
        </section>

        {/* Branch */}
        {needsBranch && (
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                <Building2 size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-gray-900">Job Branch</h2>

                <p className="text-sm text-gray-500">
                  Select the branch where this job is based
                </p>
              </div>
            </div>

            <label className="mb-2 block text-sm font-medium text-gray-700">
              Select Branch *
            </label>

            <select
              name="branch"
              value={form.branch}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
            >
              <option value="">Select a branch</option>

              {branches.map((branch) => (
                <option key={branch._id} value={branch._id}>
                  {branch.name} - {branch.city}, {branch.state}
                </option>
              ))}
            </select>

            {selectedBranch && (
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
                <MapPin size={18} className="mt-0.5 shrink-0" />

                <div>
                  <p className="font-medium">{selectedBranch.name}</p>

                  <p>
                    {selectedBranch.address}, {selectedBranch.city},{" "}
                    {selectedBranch.state}, {selectedBranch.country}
                  </p>
                </div>
              </div>
            )}
          </section>
        )}

        {isRemote && (
          <div className="rounded-xl border border-purple-200 bg-purple-50 p-4 text-sm text-purple-800">
            Remote job selected. Branch and physical location will be cleared.
          </div>
        )}

        {/* Experience and Compensation */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="mb-5 font-semibold text-gray-900">
            Experience & Compensation
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Minimum Experience (Years) *
              </label>

              <input
                type="number"
                min="0"
                name="minYears"
                value={form.minYears}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Maximum Experience (Years)
              </label>

              <input
                type="number"
                min="0"
                name="maxYears"
                value={form.maxYears}
                onChange={handleChange}
                placeholder="e.g. 3"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {isInternship ? (
            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Internship Duration *
                </label>

                <input
                  name="internshipDuration"
                  value={form.internshipDuration}
                  onChange={handleChange}
                  placeholder="e.g. 3 months"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <label className="flex items-center gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  name="isPaid"
                  checked={form.isPaid}
                  onChange={handleChange}
                  className="h-4 w-4 accent-indigo-600"
                />
                This is a paid internship
              </label>

              {form.isPaid && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Monthly Stipend (₹) *
                  </label>

                  <input
                    type="number"
                    min="0"
                    name="stipend"
                    value={form.stipend}
                    onChange={handleChange}
                    placeholder="e.g. 15000"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Minimum Salary (₹)
                  </label>

                  <input
                    type="number"
                    min="0"
                    name="salaryMin"
                    value={form.salaryMin}
                    onChange={handleChange}
                    placeholder="e.g. 300000"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Maximum Salary (₹)
                  </label>

                  <input
                    type="number"
                    min="0"
                    name="salaryMax"
                    value={form.salaryMax}
                    onChange={handleChange}
                    placeholder="e.g. 600000"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Salary Period
                </label>

                <select
                  name="salaryPeriod"
                  value={form.salaryPeriod}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                >
                  <option value="year">Per Year</option>
                  <option value="month">Per Month</option>
                </select>
              </div>
            </div>
          )}
        </section>

        {/* Application Deadline */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-orange-100 p-2 text-orange-600">
              <CalendarDays size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                Application Deadline
              </h2>

              <p className="text-sm text-gray-500">
                Set the last date for receiving applications
              </p>
            </div>
          </div>

          <input
            type="date"
            name="applicationDeadline"
            value={form.applicationDeadline}
            onChange={handleChange}
            min={getTodayDate()}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 sm:max-w-sm"
          />
        </section>

        {/* Messages */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate("/recruiter/jobs")}
            disabled={submitting}
            className="rounded-xl border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditJobPage;
