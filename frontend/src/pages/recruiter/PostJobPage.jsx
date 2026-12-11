import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  GraduationCap,
  Info,
  MapPin,
  Plus,
  X,
} from "lucide-react";

import { getMyRecruiterProfile } from "../../services/recruiterService";
import { getCompanyBranches } from "../../services/companyService";
import { createJob } from "../../services/recruiterService";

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

const inputClass =
  "w-full rounded-md border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

const sectionClass = "rounded-lg border border-gray-200 bg-white";

const sectionHeaderClass = "border-b border-gray-200 px-5 py-4 sm:px-6";

const sectionBodyClass = "space-y-5 px-5 py-5 sm:px-6";

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-700">
        <Icon size={19} />
      </div>

      <div>
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>
    </div>
  );
}

function Field({ label, required, children, hint }) {
  return (
    <div>
      <label className={labelClass}>
        {label}
        {required && <span className="ml-1 text-red-600">*</span>}
      </label>

      {children}

      {hint && <p className="mt-1.5 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

function PostJobPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState([]);

  const [profile, setProfile] = useState(null);
  const [branches, setBranches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const company = profile?.company || null;
  const companyId = company?._id;

  const isInternship = form.jobType === "internship";
  const isRemote = form.workMode === "remote";
  const needsBranch = !isRemote;

  const selectedBranch = useMemo(
    () => branches.find((branch) => branch._id === form.branch),
    [branches, form.branch],
  );

  const canPost = Boolean(
    companyId && company.verificationStatus === "verified",
  );

  const today = new Date();
  const minDeadline = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyRecruiterProfile();
        const recruiter = response?.profile;

        setProfile(recruiter || null);

        if (
          recruiter?.company?._id &&
          recruiter.company.verificationStatus === "verified"
        ) {
          const branchResponse = await getCompanyBranches(
            recruiter.company._id,
          );

          setBranches(branchResponse?.branches || []);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load recruiter information.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const addSkill = () => {
    const value = skillInput.trim();

    if (!value) return;

    const alreadyExists = skills.some(
      (skill) => skill.toLowerCase() === value.toLowerCase(),
    );

    if (!alreadyExists) {
      setSkills((previous) => [...previous, value]);
    }

    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    setSkills((previous) =>
      previous.filter((skill) => skill !== skillToRemove),
    );
  };

  const handleSkillKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSkill();
    }
  };

  const validateForm = () => {
    if (!canPost) {
      return "Your company must be verified before posting jobs.";
    }

    if (!form.title.trim()) {
      return "Please enter a job title.";
    }

    if (!form.description.trim()) {
      return "Please enter the job description.";
    }

    if (needsBranch && !form.branch) {
      return "Please select a verified branch.";
    }

    if (form.minYears !== "" && Number(form.minYears) < 0) {
      return "Minimum experience cannot be negative.";
    }

    if (
      form.maxYears !== "" &&
      Number(form.maxYears) < Number(form.minYears || 0)
    ) {
      return "Maximum experience cannot be less than minimum experience.";
    }

    if (!isInternship) {
      if (form.salaryMin !== "" && Number(form.salaryMin) < 0) {
        return "Minimum salary cannot be negative.";
      }

      if (form.salaryMax !== "" && Number(form.salaryMax) < 0) {
        return "Maximum salary cannot be negative.";
      }

      if (
        form.salaryMin !== "" &&
        form.salaryMax !== "" &&
        Number(form.salaryMin) > Number(form.salaryMax)
      ) {
        return "Minimum salary cannot exceed maximum salary.";
      }
    }

    if (isInternship) {
      if (!form.internshipDuration.trim()) {
        return "Please specify the internship duration.";
      }

      if (form.isPaid && (form.stipend === "" || Number(form.stipend) < 0)) {
        return "Please enter a valid internship stipend.";
      }
    }

    if (form.applicationDeadline) {
      const deadline = new Date(`${form.applicationDeadline}T23:59:59`);

      if (Number.isNaN(deadline.getTime()) || deadline <= new Date()) {
        return "Please select a future application deadline.";
      }
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const jobData = {
      company: companyId,

      title: form.title.trim(),
      description: form.description.trim(),
      skills,

      jobType: form.jobType,
      workMode: form.workMode,

      experience: {
        minYears: form.minYears === "" ? 0 : Number(form.minYears),
        ...(form.maxYears !== "" && {
          maxYears: Number(form.maxYears),
        }),
      },

      ...(needsBranch && {
        branch: form.branch,
      }),

      ...(isInternship
        ? {
            internshipDuration: form.internshipDuration.trim(),
            isPaid: form.isPaid,
            ...(form.isPaid && {
              stipend: Number(form.stipend),
            }),
          }
        : {
            ...(form.salaryMin !== "" || form.salaryMax !== ""
              ? {
                  salary: {
                    ...(form.salaryMin !== "" && {
                      min: Number(form.salaryMin),
                    }),
                    ...(form.salaryMax !== "" && {
                      max: Number(form.salaryMax),
                    }),
                    currency: "INR",
                    period: form.salaryPeriod,
                  },
                }
              : {}),
          }),

      applicationDeadline: form.applicationDeadline || undefined,
    };

    try {
      setSubmitting(true);

      await createJob(jobData);

      setSuccess("Job published successfully!");

      setTimeout(() => {
        navigate("/recruiter/jobs");
      }, 1000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to publish job. Please try again.",
      );

      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading job posting form...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl pb-10">
      {/* Page Header */}
      <div className="mb-6 border-b border-gray-200 pb-5">
        <button
          type="button"
          onClick={() => navigate("/recruiter/jobs")}
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-gray-900"
        >
          <ArrowLeft size={16} />
          Back to My Jobs
        </button>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm text-gray-500">
              Hiring Management / Post a Job
            </p>

            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              Post a Job
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Create a job opportunity and reach the right candidates.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Recruiter workspace
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <Info size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-5 flex items-center gap-3 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Company Information */}
      <section className={`${sectionClass} mb-5`}>
        <div className={sectionHeaderClass}>
          <SectionHeading
            icon={Building2}
            title="Company Information"
            description="Jobs can only be posted through an approved company association."
          />
        </div>

        <div className={sectionBodyClass}>
          {company ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">Company Name</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {company.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Verification Status</p>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      company.verificationStatus === "verified"
                        ? "bg-green-500"
                        : "bg-amber-500"
                    }`}
                  />
                  <span className="font-medium capitalize text-gray-900">
                    {company.verificationStatus}
                  </span>
                </div>
              </div>

              {company.website && (
                <div>
                  <p className="text-xs text-gray-500">Company Website</p>
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-sm text-blue-700 hover:underline"
                  >
                    {company.website}
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-medium text-gray-900">
                  No approved company association found.
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Complete your company registration or association request
                  first.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate("/recruiter/company")}
                className="shrink-0 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Go to Company
              </button>
            </div>
          )}

          {company && !canPost && (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Your company is not verified yet. You cannot publish jobs.
            </p>
          )}
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-5">
        <fieldset disabled={!canPost || submitting} className="space-y-5">
          {/* Basic Information */}
          <section className={sectionClass}>
            <div className={sectionHeaderClass}>
              <SectionHeading
                icon={BriefcaseBusiness}
                title="Basic Job Information"
                description="Provide the role title, description and required skills."
              />
            </div>

            <div className={sectionBodyClass}>
              <Field label="Job Title" required>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. Frontend Developer"
                  className={inputClass}
                  maxLength={100}
                />
              </Field>

              <Field
                label="Job Description"
                required
                hint="Explain responsibilities, requirements and what the candidate will do."
              >
                <textarea
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Describe the responsibilities, requirements and role..."
                  rows={7}
                  maxLength={10000}
                  className={`${inputClass} resize-y`}
                />
              </Field>

              <Field
                label="Required Skills"
                hint="Add skills one by one. Press Enter or click Add."
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={handleSkillKeyDown}
                    placeholder="e.g. React, Node.js, MongoDB"
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={addSkill}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Plus size={16} />
                    Add
                  </button>
                </div>

                {skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm text-blue-800"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          aria-label={`Remove ${skill}`}
                          className="text-blue-600 hover:text-red-600"
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </Field>
            </div>
          </section>

          {/* Job Type and Work Mode */}
          <section className={sectionClass}>
            <div className={sectionHeaderClass}>
              <SectionHeading
                icon={GraduationCap}
                title="Job Type & Work Mode"
                description="Choose the employment type and where the candidate will work."
              />
            </div>

            <div className={sectionBodyClass}>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Job Type" required>
                  <select
                    value={form.jobType}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm((previous) => ({
                        ...previous,
                        jobType: value,
                        salaryMin: "",
                        salaryMax: "",
                        internshipDuration: "",
                        stipend: "",
                        isPaid: true,
                      }));
                    }}
                    className={inputClass}
                  >
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="internship">Internship</option>
                    <option value="contract">Contract</option>
                  </select>
                </Field>

                <Field label="Work Mode" required>
                  <select
                    value={form.workMode}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm((previous) => ({
                        ...previous,
                        workMode: value,
                        branch: "",
                      }));
                    }}
                    className={inputClass}
                  >
                    <option value="onsite">Onsite</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="remote">Remote</option>
                  </select>
                </Field>
              </div>

              <div className="rounded-md border border-blue-100 bg-blue-50 px-4 py-3">
                <div className="flex items-start gap-2.5">
                  <Info size={17} className="mt-0.5 shrink-0 text-blue-700" />
                  <p className="text-sm text-blue-800">
                    {isRemote
                      ? "This is a remote position. No physical branch or office address is required."
                      : "Select the verified company branch where this job will be based."}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Branch / Location */}
          {needsBranch && (
            <section className={sectionClass}>
              <div className={sectionHeaderClass}>
                <SectionHeading
                  icon={MapPin}
                  title="Work Location"
                  description="Choose the verified branch associated with this job."
                />
              </div>

              <div className={sectionBodyClass}>
                {branches.length > 0 ? (
                  <>
                    <Field label="Select Branch" required>
                      <select
                        value={form.branch}
                        onChange={(e) => updateField("branch", e.target.value)}
                        className={inputClass}
                      >
                        <option value="">Select a branch</option>
                        {branches.map((branch) => (
                          <option key={branch._id} value={branch._id}>
                            {branch.name} — {branch.city}, {branch.state}
                          </option>
                        ))}
                      </select>
                    </Field>

                    {selectedBranch && (
                      <div className="rounded-md border border-gray-200 bg-gray-50 p-4">
                        <div className="flex items-start gap-3">
                          <MapPin
                            size={19}
                            className="mt-0.5 shrink-0 text-gray-500"
                          />
                          <div>
                            <p className="font-medium text-gray-900">
                              {selectedBranch.name}
                            </p>
                            <p className="mt-1 text-sm text-gray-600">
                              {selectedBranch.address}
                            </p>
                            <p className="mt-1 text-sm text-gray-600">
                              {selectedBranch.city}, {selectedBranch.state},{" "}
                              {selectedBranch.country}
                            </p>
                          </div>
                        </div>

                        <p className="mt-3 border-t border-gray-200 pt-3 text-xs text-gray-500">
                          This verified branch location will be saved with your
                          job.
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
                    <p className="font-medium text-amber-900">
                      No verified branches available
                    </p>
                    <p className="mt-1 text-sm text-amber-800">
                      Register a branch and wait for Admin verification before
                      posting an onsite or hybrid job.
                    </p>

                    <button
                      type="button"
                      onClick={() => navigate("/recruiter/branch-requests")}
                      className="mt-3 inline-flex items-center gap-2 rounded-md border border-amber-300 bg-white px-3 py-2 text-sm font-medium text-amber-900 hover:bg-amber-100"
                    >
                      Request New Branch
                      <ArrowRight size={15} />
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Experience and Compensation */}
          <section className={sectionClass}>
            <div className={sectionHeaderClass}>
              <SectionHeading
                icon={CircleDollarSign}
                title="Experience & Compensation"
                description={
                  isInternship
                    ? "Specify the internship duration and stipend details."
                    : "Specify the experience range and salary details."
                }
              />
            </div>

            <div className={sectionBodyClass}>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Minimum Experience (Years)">
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={form.minYears}
                    onChange={(e) => updateField("minYears", e.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="Maximum Experience (Years)">
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={form.maxYears}
                    onChange={(e) => updateField("maxYears", e.target.value)}
                    placeholder="e.g. 5"
                    className={inputClass}
                  />
                </Field>
              </div>

              {isInternship ? (
                <div className="space-y-5 border-t border-gray-200 pt-5">
                  <Field label="Internship Duration" required>
                    <input
                      type="text"
                      value={form.internshipDuration}
                      onChange={(e) =>
                        updateField("internshipDuration", e.target.value)
                      }
                      placeholder="e.g. 3 Months, 6 Months"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Is this a paid internship?" required>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          updateField("isPaid", true);
                          updateField("stipend", "");
                        }}
                        className={`rounded-md border px-4 py-3 text-sm font-medium transition ${
                          form.isPaid
                            ? "border-blue-600 bg-blue-50 text-blue-800"
                            : "border-gray-300 text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        Paid
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          updateField("isPaid", false);
                          updateField("stipend", "");
                        }}
                        className={`rounded-md border px-4 py-3 text-sm font-medium transition ${
                          !form.isPaid
                            ? "border-blue-600 bg-blue-50 text-blue-800"
                            : "border-gray-300 text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        Unpaid
                      </button>
                    </div>
                  </Field>

                  {form.isPaid && (
                    <Field
                      label="Monthly Stipend (₹)"
                      required
                      hint="Enter the monthly stipend offered to the intern."
                    >
                      <input
                        type="number"
                        min="0"
                        value={form.stipend}
                        onChange={(e) => updateField("stipend", e.target.value)}
                        placeholder="e.g. 10000"
                        className={inputClass}
                      />
                    </Field>
                  )}

                  {!form.isPaid && (
                    <div className="rounded-md border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
                      This internship will be published as unpaid. No stipend
                      will be requested.
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-5 border-t border-gray-200 pt-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Minimum Salary (₹)">
                      <input
                        type="number"
                        min="0"
                        value={form.salaryMin}
                        onChange={(e) =>
                          updateField("salaryMin", e.target.value)
                        }
                        placeholder="e.g. 300000"
                        className={inputClass}
                      />
                    </Field>

                    <Field label="Maximum Salary (₹)">
                      <input
                        type="number"
                        min="0"
                        value={form.salaryMax}
                        onChange={(e) =>
                          updateField("salaryMax", e.target.value)
                        }
                        placeholder="e.g. 600000"
                        className={inputClass}
                      />
                    </Field>
                  </div>

                  <Field label="Salary Period">
                    <select
                      value={form.salaryPeriod}
                      onChange={(e) =>
                        updateField("salaryPeriod", e.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="year">Per Year</option>
                      <option value="month">Per Month</option>
                    </select>
                  </Field>

                  <p className="text-xs text-gray-500">
                    Salary is optional. Leave both salary fields empty if you do
                    not want to disclose compensation.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Application Details */}
          <section className={sectionClass}>
            <div className={sectionHeaderClass}>
              <SectionHeading
                icon={CalendarDays}
                title="Application Details"
                description="Set the last date for candidates to apply."
              />
            </div>

            <div className={sectionBodyClass}>
              <div className="max-w-md">
                <Field
                  label="Application Deadline"
                  hint="Optional. Leave empty if there is no fixed application deadline."
                >
                  <input
                    type="date"
                    min={minDeadline}
                    value={form.applicationDeadline}
                    onChange={(e) =>
                      updateField("applicationDeadline", e.target.value)
                    }
                    className={inputClass}
                  />
                </Field>
              </div>
            </div>
          </section>

          {/* Submit */}
          <div className="flex flex-col-reverse justify-between gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center">
            <p className="text-xs text-gray-500">
              <span className="text-red-600">*</span> Required fields
            </p>

            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate("/recruiter/jobs")}
                className="rounded-md border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  submitting ||
                  !canPost ||
                  (needsBranch && branches.length === 0)
                }
                className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-700 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Publishing...
                  </>
                ) : (
                  <>
                    Publish Job
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>
        </fieldset>
      </form>
    </div>
  );
}

export default PostJobPage;
