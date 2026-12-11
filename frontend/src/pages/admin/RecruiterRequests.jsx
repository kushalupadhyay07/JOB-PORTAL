import { useCallback, useEffect, useState } from "react";
import {
  UserRoundCheck,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock3,
  Building2,
  CalendarDays,
  X,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
  Mail,
  BriefcaseBusiness,
  FileCheck,
  ArrowRightLeft,
  Eye,
} from "lucide-react";

import {
  getAdminRecruiterRequests,
  approveAdminRecruiterRequest,
  rejectAdminRecruiterRequest,
  getAdminRecruiterIdentityProof,
} from "../../services/adminService";

function RecruiterRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [proofLoading, setProofLoading] = useState("");

  const [search, setSearch] = useState("");
  const [activeRequest, setActiveRequest] = useState(null);
  const [modalType, setModalType] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminRecruiterRequests();
      setRequests(response.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load recruiter requests.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && !actionLoading) {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [actionLoading]);

  const closeModal = () => {
    if (actionLoading) return;

    setModalType("");
    setActiveRequest(null);
    setRejectionReason("");
  };

  const openApproveModal = (request) => {
    setActiveRequest(request);
    setModalType("approve");
    setError("");
    setSuccess("");
  };

  const openRejectModal = (request) => {
    setActiveRequest(request);
    setModalType("reject");
    setRejectionReason("");
    setError("");
    setSuccess("");
  };

  const handleApprove = async () => {
    if (!activeRequest) return;

    try {
      setActionLoading(true);
      setError("");

      await approveAdminRecruiterRequest(activeRequest._id);

      setSuccess("Recruiter request approved successfully.");
      closeModal();

      await fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to approve this recruiter request.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!activeRequest) return;

    const reason = rejectionReason.trim();

    if (!reason) {
      setError("Please enter a rejection reason.");
      return;
    }

    try {
      setActionLoading(true);
      setError("");

      await rejectAdminRecruiterRequest(activeRequest._id, reason);

      setSuccess("Recruiter request rejected successfully.");
      closeModal();

      await fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reject this recruiter request.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewIdentityProof = async (request) => {
    try {
      setProofLoading(request._id);
      setError("");

      const blob = await getAdminRecruiterIdentityProof(request._id);

      const contentType = blob.type || "application/octet-stream";

      const fileBlob = new Blob([blob], {
        type: contentType,
      });

      const fileUrl = URL.createObjectURL(fileBlob);

      const link = document.createElement("a");
      link.href = fileUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.click();

      // Keep the object URL available briefly for the new tab.
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 60000);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to open identity proof.");
    } finally {
      setProofLoading("");
    }
  };

  const filteredRequests = requests.filter((request) => {
    const recruiter = request.recruiter || {};
    const company = request.company || {};

    const searchableText = [
      recruiter.name,
      recruiter.email,
      company.name,
      request.workEmail,
      request.designation,
      request.requestType,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(search.toLowerCase());
  });

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-violet-600">
            <ShieldCheck size={17} />
            Verification Center
          </div>

          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Recruiter Requests
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Verify recruiters and review their company associations.
          </p>
        </div>

        <button
          onClick={fetchRequests}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 size={19} />
          {success}

          <button onClick={() => setSuccess("")} className="ml-auto">
            <X size={17} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && !modalType && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={19} />
          {error}

          <button onClick={() => setError("")} className="ml-auto">
            <X size={17} />
          </button>
        </div>
      )}

      {/* SUMMARY */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Pending Requests
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                {loading ? "..." : requests.length}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock3 size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Matching Results
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                {loading ? "..." : filteredRequests.length}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <UserRoundCheck size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search recruiter, company, email or designation..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
          />
        </div>
      </div>

      {/* REQUEST LIST */}
      <section className="space-y-4">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-violet-600"
            />

            <p className="mt-4 text-sm text-slate-500">
              Loading recruiter requests...
            </p>
          </div>
        ) : error && requests.length === 0 ? (
          <div className="rounded-2xl border border-red-200 bg-white px-5 py-12 text-center">
            <AlertCircle size={30} className="mx-auto text-red-500" />

            <p className="mt-3 font-semibold text-slate-800">
              Could not load requests
            </p>

            <button
              onClick={fetchRequests}
              className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <UserRoundCheck size={30} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-800">
              {search
                ? "No matching requests"
                : "No pending recruiter requests"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {search
                ? "Try searching with a different keyword."
                : "New recruiter-company requests will appear here."}
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => {
            const recruiter = request.recruiter || {};
            const company = request.company || {};

            return (
              <article
                key={request._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="p-5">
                  {/* REQUEST TYPE */}
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
                        request.requestType === "change"
                          ? "bg-violet-50 text-violet-700"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {request.requestType === "change" ? (
                        <ArrowRightLeft size={14} />
                      ) : (
                        <UserRoundCheck size={14} />
                      )}

                      {request.requestType === "change"
                        ? "Company Change Request"
                        : "Company Join Request"}
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                      <Clock3 size={13} />
                      Pending Review
                    </span>
                  </div>

                  {/* RECRUITER AND COMPANY */}
                  <div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
                    <div className="min-w-0">
                      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                        Recruiter
                      </p>

                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                          <UserRoundCheck size={23} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-slate-900">
                            {recruiter.name || "Recruiter"}
                          </h3>

                          <p className="break-all text-sm text-slate-500">
                            {recruiter.email || "Email unavailable"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2 text-sm text-slate-600">
                        <p className="flex items-center gap-2">
                          <BriefcaseBusiness
                            size={15}
                            className="shrink-0 text-slate-400"
                          />
                          {request.designation || "Designation not provided"}
                        </p>

                        <p className="flex items-center gap-2 break-all">
                          <Mail size={15} className="shrink-0 text-slate-400" />
                          {request.workEmail || "Work email not provided"}
                        </p>
                      </div>
                    </div>

                    <div className="hidden items-center justify-center text-slate-300 lg:flex">
                      <ArrowRightLeft size={25} />
                    </div>

                    <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50 p-4">
                      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                        Requested Company
                      </p>

                      <div className="flex items-center gap-3">
                        {company.logo ? (
                          <img
                            src={company.logo}
                            alt=""
                            className="h-12 w-12 rounded-xl border border-slate-200 bg-white object-contain"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600">
                            <Building2 size={23} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-slate-900">
                            {company.name || "Company unavailable"}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {company.verificationStatus || "Status unavailable"}
                          </p>
                        </div>
                      </div>

                      {company.website && (
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-700"
                        >
                          Visit Website
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* ADDITIONAL DETAILS */}
                  <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <CalendarDays
                        size={16}
                        className="shrink-0 text-slate-400"
                      />
                      Submitted: {formatDate(request.createdAt)}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <ExternalLink  size={16} className="shrink-0 text-slate-400" />

                      {request.linkedinProfile ? (
                        <a
                          href={request.linkedinProfile}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-violet-600 hover:underline"
                        >
                          LinkedIn Profile
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        "LinkedIn not provided"
                      )}
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                    <button
                      onClick={() => handleViewIdentityProof(request)}
                      disabled={proofLoading === request._id}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                    >
                      {proofLoading === request._id ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <Eye size={16} />
                      )}
                      View Identity Proof
                    </button>

                    <div className="flex gap-3">
                      <button
                        onClick={() => openRejectModal(request)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100 sm:flex-none"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>

                      <button
                        onClick={() => openApproveModal(request)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 sm:flex-none"
                      >
                        <CheckCircle2 size={16} />
                        Approve
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* FULL SCREEN BLURRED MODAL */}
      {modalType && activeRequest && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-md"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl shadow-slate-950/30">
            {/* MODAL HEADER */}
            <div
              className={`relative px-6 pb-6 pt-7 ${
                modalType === "approve"
                  ? "bg-gradient-to-br from-emerald-600 to-teal-700"
                  : "bg-gradient-to-br from-red-600 to-rose-700"
              }`}
            >
              <button
                onClick={closeModal}
                disabled={actionLoading}
                className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25 disabled:opacity-50"
              >
                <X size={19} />
              </button>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-white">
                {modalType === "approve" ? (
                  <ShieldCheck size={29} />
                ) : (
                  <XCircle size={29} />
                )}
              </div>

              <h2 className="mt-5 text-2xl font-extrabold text-white">
                {modalType === "approve"
                  ? "Approve Recruiter?"
                  : "Reject Recruiter Request"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-white/80">
                {modalType === "approve"
                  ? "Confirm this recruiter-company association after reviewing the submitted details."
                  : "Provide a clear reason for rejecting this association request."}
              </p>
            </div>

            {/* MODAL BODY */}
            <div className="space-y-5 p-6">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Request Details
                </p>

                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  {activeRequest.recruiter?.name || "Recruiter"}
                </h3>

                <p className="mt-1 break-all text-sm text-slate-500">
                  {activeRequest.recruiter?.email || "Email unavailable"}
                </p>

                <div className="mt-3 border-t border-slate-200 pt-3">
                  <p className="text-sm font-semibold text-slate-800">
                    {activeRequest.company?.name || "Company unavailable"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {activeRequest.requestType === "change"
                      ? "Company Change Request"
                      : "Company Join Request"}
                  </p>
                </div>
              </div>

              {modalType === "approve" ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />

                    <p className="text-sm leading-6 text-emerald-800">
                      Approval will associate this recruiter with the requested
                      company. If this is a company change, the previous
                      approved association will be revoked by the backend.
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-800">
                    Rejection Reason
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <textarea
                    value={rejectionReason}
                    onChange={(event) => {
                      setRejectionReason(event.target.value);
                      setError("");
                    }}
                    rows={4}
                    maxLength={1000}
                    placeholder="Explain why this recruiter request is being rejected..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-100"
                  />

                  <p className="mt-1 text-right text-xs text-slate-400">
                    {rejectionReason.length}/1000 characters
                  </p>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} />
                  {error}
                </div>
              )}

              {/* MODAL ACTIONS */}
              <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                <button
                  onClick={closeModal}
                  disabled={actionLoading}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={
                    modalType === "approve" ? handleApprove : handleReject
                  }
                  disabled={
                    actionLoading ||
                    (modalType === "reject" && !rejectionReason.trim())
                  }
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    modalType === "approve"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {actionLoading ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Processing...
                    </>
                  ) : modalType === "approve" ? (
                    <>
                      <CheckCircle2 size={17} />
                      Confirm Approval
                    </>
                  ) : (
                    <>
                      <XCircle size={17} />
                      Confirm Rejection
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RecruiterRequests;
