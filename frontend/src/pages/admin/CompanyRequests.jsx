import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock3,
  Globe,
  MapPin,
  Users,
  CalendarDays,
  X,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
  Mail,
  FileText,
} from "lucide-react";

import {
  getAdminCompanyRequests,
  approveAdminCompanyRequest,
  rejectAdminCompanyRequest,
} from "../../services/adminService";

function CompanyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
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

      const response = await getAdminCompanyRequests();
      setRequests(response.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load company requests.",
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

      await approveAdminCompanyRequest(activeRequest._id);

      setSuccess("Company request approved successfully.");
      closeModal();

      await fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to approve this request.",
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

      await rejectAdminCompanyRequest(activeRequest._id, reason);

      setSuccess("Company request rejected successfully.");
      closeModal();

      await fetchRequests();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to reject this request.");
    } finally {
      setActionLoading(false);
    }
  };

  const filteredRequests = requests.filter((request) => {
    const companyName = request.companyName || "";
    const industry = request.industry || "";
    const requesterName =
      request.requestedBy?.name || request.requestedBy?.fullName || "";
    const requesterEmail = request.requestedBy?.email || "";

    const searchText = [companyName, industry, requesterName, requesterEmail]
      .join(" ")
      .toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const location = (request) => {
    const address = request.proposedLocation || {};

    return (
      [address.city, address.state, address.country]
        .filter(Boolean)
        .join(", ") || "Location not provided"
    );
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
            Company Requests
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review and verify companies requesting to join the platform.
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
              <Building2 size={23} />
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
            placeholder="Search company, industry, requester or email..."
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
              Loading company requests...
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
              <Building2 size={30} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-800">
              {search ? "No matching requests" : "No pending requests"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {search
                ? "Try searching with a different keyword."
                : "New company registration requests will appear here."}
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <article
              key={request._id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                      <Building2 size={23} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-slate-900">
                        {request.companyName || "Unnamed Company"}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {request.industry || "Industry not specified"}
                      </p>
                    </div>

                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                      Pending Review
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="flex items-start gap-2 text-sm text-slate-600">
                      <MapPin
                        size={16}
                        className="mt-0.5 shrink-0 text-slate-400"
                      />
                      <span>{location(request)}</span>
                    </div>

                    <div className="flex items-start gap-2 text-sm text-slate-600">
                      <Users
                        size={16}
                        className="mt-0.5 shrink-0 text-slate-400"
                      />
                      <span>{request.companySize || "Size not specified"}</span>
                    </div>

                    <div className="flex items-start gap-2 text-sm text-slate-600">
                      <Mail
                        size={16}
                        className="mt-0.5 shrink-0 text-slate-400"
                      />
                      <span className="break-all">
                        {request.requestedBy?.email || "Email unavailable"}
                      </span>
                    </div>

                    <div className="flex items-start gap-2 text-sm text-slate-600">
                      <CalendarDays
                        size={16}
                        className="mt-0.5 shrink-0 text-slate-400"
                      />
                      <span>{formatDate(request.createdAt)}</span>
                    </div>
                  </div>

                  {request.website && (
                    <a
                      href={request.website}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-700"
                    >
                      <Globe size={15} />
                      Visit Website
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>

                <div className="flex shrink-0 flex-row gap-3 lg:flex-col">
                  <button
                    onClick={() => openApproveModal(request)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 lg:min-w-[145px]"
                  >
                    <CheckCircle2 size={17} />
                    Approve
                  </button>

                  <button
                    onClick={() => openRejectModal(request)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 lg:min-w-[145px]"
                  >
                    <XCircle size={17} />
                    Reject
                  </button>
                </div>
              </div>

              {request.description && (
                <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4">
                  <div className="flex items-start gap-2">
                    <FileText
                      size={16}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />
                    <p className="text-sm leading-6 text-slate-600">
                      {request.description}
                    </p>
                  </div>
                </div>
              )}
            </article>
          ))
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
                  ? "Approve Company?"
                  : "Reject Company Request"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-white/80">
                {modalType === "approve"
                  ? "Please review the company before confirming its verification."
                  : "Please provide a clear reason for rejecting this company request."}
              </p>
            </div>

            {/* MODAL BODY */}
            <div className="space-y-5 p-6">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Company Details
                </p>

                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  {activeRequest.companyName || "Unnamed Company"}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {activeRequest.industry || "Industry not specified"}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={13} />
                    {location(activeRequest)}
                  </span>

                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={13} />
                    {formatDate(activeRequest.createdAt)}
                  </span>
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
                      Confirming will approve this request and create a verified
                      company in your platform.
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
                    placeholder="Explain why this company request is being rejected..."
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

export default CompanyRequests;
