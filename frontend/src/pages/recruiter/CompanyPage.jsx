import { useEffect, useState } from "react";

import {
  Building2,
  Plus,
  Search,
  RefreshCw,
  Globe,
  MapPin,
  BriefcaseBusiness,
  Users,
  CheckCircle2,
  Clock3,
  XCircle,
  AlertCircle,
  Upload,
  ArrowRight,
  FileText,
} from "lucide-react";

import { getMyRecruiterProfile } from "../../services/recruiterService";
import { getCompanies } from "../../services/companyService";

import {
  createCompanyRequest,
  getMyCompanyRegistrationRequests,
  createCompanyAssociationRequest,
  getMyCompanyAssociationRequests,
} from "../../services/companyRequestService";

function StatusBadge({ status }) {
  const normalized = (status || "pending").toLowerCase();

  const styles = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-green-50 text-green-700",
    verified: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-700",
    inactive: "bg-gray-100 text-gray-600",
    revoked: "bg-gray-100 text-gray-600",
  };

  const Icon =
    normalized === "approved" || normalized === "verified"
      ? CheckCircle2
      : normalized === "rejected"
        ? XCircle
        : Clock3;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        styles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      <Icon size={14} />
      {normalized.charAt(0).toUpperCase() + normalized.slice(1)}
    </span>
  );
}

function CompanyPage() {
  const [profile, setProfile] = useState(null);

  const [companies, setCompanies] = useState([]);
  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [registrationRequests, setRegistrationRequests] = useState([]);
  const [associationRequests, setAssociationRequests] = useState([]);

  const [activeForm, setActiveForm] = useState("");
  const [activeTab, setActiveTab] = useState("association");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedCompany, setSelectedCompany] = useState(null);

  const [associationForm, setAssociationForm] = useState({
    workEmail: "",
    designation: "",
    linkedinProfile: "",
    identityProof: null,
  });

  const [registrationForm, setRegistrationForm] = useState({
    companyName: "",
    website: "",
    description: "",
    industry: "",
    companySize: "",
    officialDomains: "",
    address: "",
    city: "",
    state: "",
    country: "India",
  });

  const company = profile?.company;
  const companyVerified = company?.verificationStatus === "verified";

  const loadData = async (showLoader = false) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      setError("");

      const [profileResponse, registrationResponse, associationResponse] =
        await Promise.all([
          getMyRecruiterProfile(),
          getMyCompanyRegistrationRequests(),
          getMyCompanyAssociationRequests(),
        ]);

      setProfile(profileResponse?.profile || null);

      setRegistrationRequests(registrationResponse?.requests || []);

      setAssociationRequests(associationResponse?.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load company information.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadCompanies = async (page = 1, search = companySearch) => {
    try {
      setCompaniesLoading(true);

      const response = await getCompanies({
        page,
        limit: 10,
        search: search.trim() || undefined,
      });

      setCompanies(response?.companies || []);
      setTotalPages(response?.totalPages || 1);
      setCompanyPage(response?.currentPage || page);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load verified companies.",
      );
    } finally {
      setCompaniesLoading(false);
    }
  };

  useEffect(() => {
    loadData(true);
    loadCompanies(1, "");
  }, []);

  const handleAssociationChange = (event) => {
    const { name, value, files } = event.target;

    setAssociationForm((previous) => ({
      ...previous,
      [name]: files ? files[0] : value,
    }));
  };

  const handleRegistrationChange = (event) => {
    const { name, value } = event.target;

    setRegistrationForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const closeForm = () => {
    setActiveForm("");
    setSelectedCompany(null);
    setError("");
    setAssociationForm({
      workEmail: "",
      designation: "",
      linkedinProfile: "",
      identityProof: null,
    });
  };

  const openAssociationForm = (selected) => {
    setSelectedCompany(selected);
    setAssociationForm({
      workEmail: "",
      designation: "",
      linkedinProfile: "",
      identityProof: null,
    });
    setError("");
    setSuccess("");
    setActiveForm("association");
  };

  const handleAssociationSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedCompany?._id) {
      setError("Please select a company first.");
      return;
    }

    if (!associationForm.identityProof) {
      setError("Please upload your identity proof.");
      return;
    }

    const formData = new FormData();

    formData.append("company", selectedCompany._id);
    formData.append("workEmail", associationForm.workEmail.trim());
    formData.append("designation", associationForm.designation.trim());
    formData.append("linkedinProfile", associationForm.linkedinProfile.trim());
    formData.append("identityProof", associationForm.identityProof);

    try {
      setSubmitting(true);

      const response = await createCompanyAssociationRequest(formData);

      setSuccess(
        response?.message ||
          "Company association request submitted successfully.",
      );

      closeForm();
      await loadData(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit association request.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegistrationSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const {
      companyName,
      website,
      description,
      industry,
      companySize,
      officialDomains,
      address,
      city,
      state,
      country,
    } = registrationForm;

    if (
      !companyName.trim() ||
      !address.trim() ||
      !city.trim() ||
      !state.trim() ||
      !country.trim()
    ) {
      setError("Please fill in all required company details.");
      return;
    }

    const requestData = {
      companyName: companyName.trim(),
      website: website.trim(),
      description: description.trim(),
      industry: industry.trim(),
      companySize: companySize.trim(),
      officialDomains: officialDomains
        .split(",")
        .map((domain) => domain.trim().toLowerCase())
        .filter(Boolean),
      proposedLocation: {
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        country: country.trim(),
      },
    };

    try {
      setSubmitting(true);

      const response = await createCompanyRequest(requestData);

      setSuccess(
        response?.message ||
          "Company registration request submitted successfully.",
      );

      setRegistrationForm({
        companyName: "",
        website: "",
        description: "",
        industry: "",
        companySize: "",
        officialDomains: "",
        address: "",
        city: "",
        state: "",
        country: "India",
      });

      setActiveForm("");
      await loadData(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit company registration request.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setError("");
    loadCompanies(1, companySearch);
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading company information...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">Organization</p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900">Company</h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your company association and registration requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadData(false)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* CURRENT COMPANY */}

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-indigo-50 text-indigo-600">
            {company?.logo ? (
              <img
                src={company.logo}
                alt={company.name}
                className="h-full w-full object-contain"
              />
            ) : (
              <Building2 size={27} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Current associated company
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-bold text-gray-900">
                {company?.name || "No company associated"}
              </h2>

              {company && <StatusBadge status={company.verificationStatus} />}
            </div>

            {company ? (
              <>
                {company.description && (
                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {company.description}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                  {company.website && (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-indigo-600"
                    >
                      <Globe size={15} />
                      Official website
                    </a>
                  )}

                  {company.industry && (
                    <span className="inline-flex items-center gap-1.5">
                      <BriefcaseBusiness size={15} />
                      {company.industry}
                    </span>
                  )}

                  {company.companySize && (
                    <span className="inline-flex items-center gap-1.5">
                      <Users size={15} />
                      {company.companySize}
                    </span>
                  )}
                </div>
              </>
            ) : (
              <p className="mt-2 text-sm text-gray-500">
                Associate your recruiter account with a verified company to
                manage its branches and post jobs.
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              setActiveForm("existing");
              setError("");
              setSuccess("");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Building2 size={17} />
            {company ? "Change Company" : "Associate with Company"}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveForm("registration");
              setError("");
              setSuccess("");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Plus size={17} />
            Register New Company
          </button>
        </div>

        {company && !companyVerified && (
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            Your current company is not verified yet. Some recruiter features,
            including job posting and branch requests, may remain unavailable
            until verification.
          </p>
        )}
      </section>

      {/* EXISTING COMPANY SELECTION */}

      {activeForm === "existing" && (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Select a company
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Search and select a verified company to request association.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100"
            >
              Cancel
            </button>
          </div>

          <form
            onSubmit={handleSearch}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={companySearch}
                onChange={(event) => setCompanySearch(event.target.value)}
                placeholder="Search company by name..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <button
              type="submit"
              disabled={companiesLoading}
              className="rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
            >
              Search
            </button>
          </form>

          <div className="mt-5 space-y-3">
            {companiesLoading ? (
              <p className="py-8 text-center text-sm text-gray-500">
                Loading companies...
              </p>
            ) : companies.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 px-5 py-10 text-center">
                <Building2 size={28} className="mx-auto text-gray-400" />

                <p className="mt-3 font-semibold text-gray-800">
                  No verified companies found
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Try another search or submit a new company registration
                  request.
                </p>
              </div>
            ) : (
              companies.map((item) => {
                const isCurrentCompany = item._id === company?._id;

                return (
                  <article
                    key={item._id}
                    className="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 text-gray-500">
                      {item.logo ? (
                        <img
                          src={item.logo}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <Building2 size={22} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {item.name}
                      </h3>

                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                        {item.industry && <span>{item.industry}</span>}

                        {item.companySize && <span>{item.companySize}</span>}
                      </div>

                      {item.website && (
                        <p className="mt-2 truncate text-xs text-indigo-600">
                          {item.website}
                        </p>
                      )}
                    </div>

                    {isCurrentCompany ? (
                      <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-500">
                        Current company
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openAssociationForm(item)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        Select company
                        <ArrowRight size={15} />
                      </button>
                    )}
                  </article>
                );
              })
            )}
          </div>

          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
              <p className="text-sm text-gray-500">
                Page {companyPage} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={companyPage <= 1 || companiesLoading}
                  onClick={() => loadCompanies(companyPage - 1)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={companyPage >= totalPages || companiesLoading}
                  onClick={() => loadCompanies(companyPage + 1)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ASSOCIATION REQUEST FORM */}

      {activeForm === "association" && selectedCompany && (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Request company association
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Selected company:{" "}
                <span className="font-semibold text-gray-800">
                  {selectedCompany.name}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleAssociationSubmit} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Official work email *
                </label>

                <input
                  type="email"
                  name="workEmail"
                  value={associationForm.workEmail}
                  onChange={handleAssociationChange}
                  placeholder="you@company.com"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Designation *
                </label>

                <input
                  name="designation"
                  value={associationForm.designation}
                  onChange={handleAssociationChange}
                  placeholder="e.g. HR Manager"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  LinkedIn profile
                </label>

                <input
                  type="url"
                  name="linkedinProfile"
                  value={associationForm.linkedinProfile}
                  onChange={handleAssociationChange}
                  placeholder="https://linkedin.com/in/your-profile"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Identity proof *
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-7 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40">
                  <Upload size={24} className="text-gray-500" />

                  <span className="mt-2 text-sm font-semibold text-gray-800">
                    {associationForm.identityProof?.name ||
                      "Choose identity proof file"}
                  </span>

                  <span className="mt-1 text-xs text-gray-500">
                    Upload the document required to verify your association.
                  </span>

                  <input
                    type="file"
                    name="identityProof"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleAssociationChange}
                    required
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit association request"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* NEW COMPANY REGISTRATION FORM */}

      {activeForm === "registration" && (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Register a new company
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Submit company details for Admin verification.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleRegistrationSubmit} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Company name *
                </label>

                <input
                  name="companyName"
                  value={registrationForm.companyName}
                  onChange={handleRegistrationChange}
                  placeholder="Enter official company name"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Official website
                </label>

                <input
                  type="url"
                  name="website"
                  value={registrationForm.website}
                  onChange={handleRegistrationChange}
                  placeholder="https://example.com"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Industry
                </label>

                <input
                  name="industry"
                  value={registrationForm.industry}
                  onChange={handleRegistrationChange}
                  placeholder="e.g. Information Technology"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Company size
                </label>

                <input
                  name="companySize"
                  value={registrationForm.companySize}
                  onChange={handleRegistrationChange}
                  placeholder="e.g. 51-200 employees"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Official email domains
                </label>

                <input
                  name="officialDomains"
                  value={registrationForm.officialDomains}
                  onChange={handleRegistrationChange}
                  placeholder="example.com, example.in"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Separate multiple domains with commas.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Company description
                </label>

                <textarea
                  name="description"
                  value={registrationForm.description}
                  onChange={handleRegistrationChange}
                  rows={3}
                  placeholder="Briefly describe the company..."
                  className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="sm:col-span-2">
                <h3 className="flex items-center gap-2 border-t border-gray-100 pt-5 font-semibold text-gray-900">
                  <MapPin size={17} />
                  Proposed headquarters location
                </h3>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Complete address *
                </label>

                <input
                  name="address"
                  value={registrationForm.address}
                  onChange={handleRegistrationChange}
                  placeholder="Building, street, area..."
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  City *
                </label>

                <input
                  name="city"
                  value={registrationForm.city}
                  onChange={handleRegistrationChange}
                  placeholder="City"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  State *
                </label>

                <input
                  name="state"
                  value={registrationForm.state}
                  onChange={handleRegistrationChange}
                  placeholder="State"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Country *
                </label>

                <input
                  name="country"
                  value={registrationForm.country}
                  onChange={handleRegistrationChange}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit registration request"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* REQUEST HISTORY */}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Request history</h2>

          <p className="mt-1 text-sm text-gray-500">
            Track your company registration and association requests.
          </p>
        </div>

        <div className="flex gap-2 overflow-x-auto border-b border-gray-200">
          <button
            type="button"
            onClick={() => setActiveTab("association")}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold ${
              activeTab === "association"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Association requests ({associationRequests.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("registration")}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold ${
              activeTab === "registration"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Registration requests ({registrationRequests.length})
          </button>
        </div>

        {activeTab === "association" ? (
          associationRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center">
              <FileText size={28} className="mx-auto text-gray-400" />

              <h3 className="mt-4 font-semibold text-gray-900">
                No association requests
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Your company association and change requests will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {associationRequests.map((request) => (
                <article
                  key={request._id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {request.company?.name || "Company"}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {request.requestType === "change"
                          ? "Company change request"
                          : "Company association request"}
                      </p>
                    </div>

                    <StatusBadge status={request.status} />
                  </div>

                  {request.previousCompany?.name && (
                    <p className="mt-3 text-sm text-gray-600">
                      Previous company:{" "}
                      <span className="font-medium text-gray-800">
                        {request.previousCompany.name}
                      </span>
                    </p>
                  )}

                  {request.rejectionReason && (
                    <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                      Reason: {request.rejectionReason}
                    </p>
                  )}

                  <p className="mt-3 text-xs text-gray-400">
                    Submitted{" "}
                    {request.createdAt
                      ? new Date(request.createdAt).toLocaleDateString()
                      : "—"}
                  </p>
                </article>
              ))}
            </div>
          )
        ) : registrationRequests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center">
            <Building2 size={28} className="mx-auto text-gray-400" />

            <h3 className="mt-4 font-semibold text-gray-900">
              No registration requests
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Your new company registration requests will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {registrationRequests.map((request) => (
              <article
                key={request._id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {request.companyName}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      New company registration
                    </p>
                  </div>

                  <StatusBadge status={request.status} />
                </div>

                {request.createdCompany?.name && (
                  <p className="mt-3 text-sm text-gray-600">
                    Created company:{" "}
                    <span className="font-medium text-gray-800">
                      {request.createdCompany.name}
                    </span>
                  </p>
                )}

                {request.rejectionReason && (
                  <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    Reason: {request.rejectionReason}
                  </p>
                )}

                <p className="mt-3 text-xs text-gray-400">
                  Submitted{" "}
                  {request.createdAt
                    ? new Date(request.createdAt).toLocaleDateString()
                    : "—"}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default CompanyPage;
