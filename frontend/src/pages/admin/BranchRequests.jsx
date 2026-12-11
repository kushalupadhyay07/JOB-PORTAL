import { useEffect, useState } from "react";
import {
  MapPin,
  Building2,
  User,
  Mail,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  X,
  AlertCircle,
  Globe,
  Calendar,
  LoaderCircle,
} from "lucide-react";

import {
  getAdminBranchRequests,
  approveAdminBranchRequest,
  rejectAdminBranchRequest,
} from "../../services/adminService";

const BranchRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionType, setActionType] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminBranchRequests();
      setRequests(data.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load branch requests.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const filteredRequests = requests.filter((request) => {
    const searchText = search.toLowerCase();

    return (
      request.name?.toLowerCase().includes(searchText) ||
      request.city?.toLowerCase().includes(searchText) ||
      request.state?.toLowerCase().includes(searchText) ||
      request.company?.name?.toLowerCase().includes(searchText) ||
      request.requestedBy?.name?.toLowerCase().includes(searchText) ||
      request.requestedBy?.email?.toLowerCase().includes(searchText)
    );
  });

  const openModal = (request, type) => {
    setSelectedRequest(request);
    setActionType(type);
    setRejectionReason("");
    setSuccessMessage("");
  };

  const closeModal = () => {
    if (actionLoading) return;

    setSelectedRequest(null);
    setActionType("");
    setRejectionReason("");
  };

  const handleAction = async () => {
    if (!selectedRequest) return;

    if (actionType === "reject" && !rejectionReason.trim()) {
      setError("Please enter a rejection reason.");
      return;
    }

    try {
      setActionLoading(true);
      setError("");

      if (actionType === "approve") {
        await approveAdminBranchRequest(selectedRequest._id);
        setSuccessMessage("Branch request approved successfully.");
      } else {
        await rejectAdminBranchRequest(
          selectedRequest._id,
          rejectionReason.trim(),
        );
        setSuccessMessage("Branch request rejected successfully.");
      }

      setSelectedRequest(null);
      setActionType("");
      setRejectionReason("");

      await fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to process this request.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const pendingCount = requests.filter(
    (request) => request.status === "pending",
  ).length;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Branch Requests</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review and manage new branch registration requests.
          </p>
        </div>

        <button
          onClick={fetchRequests}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Requests</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {requests.length}
              </h2>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Building2 size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Pending Requests</p>
              <h2 className="mt-2 text-3xl font-bold text-amber-600">
                {pendingCount}
              </h2>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Clock size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search branch, company, city or requester..."
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
        />
      </div>

      {/* SUCCESS / ERROR */}
      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle size={17} />
          {successMessage}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* REQUEST LIST */}
      {loading ? (
        <div className="flex justify-center rounded-2xl bg-white py-16">
          <LoaderCircle className="animate-spin text-violet-600" size={30} />
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white py-16 text-center shadow-sm">
          <Building2 size={38} className="mx-auto text-slate-300" />
          <h3 className="mt-3 font-semibold text-slate-700">
            No branch requests found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {search
              ? "Try searching with another keyword."
              : "There are currently no branch requests."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredRequests.map((request) => (
            <div
              key={request._id}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                    <MapPin size={22} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-800">{request.name}</h3>
                    <p className="text-sm text-slate-500">
                      {request.company?.name || "Company not available"}
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-700">
                  {request.status}
                </span>
              </div>

              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-start gap-3 text-sm text-slate-600">
                  <MapPin
                    size={17}
                    className="mt-0.5 shrink-0 text-slate-400"
                  />
                  <span>
                    {request.address}, {request.city}, {request.state},{" "}
                    {request.country}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <User size={17} className="shrink-0 text-slate-400" />
                  <span>
                    {request.requestedBy?.name || "Unknown requester"}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Mail size={17} className="shrink-0 text-slate-400" />
                  <span className="break-all">
                    {request.requestedBy?.email || "Email unavailable"}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Calendar size={17} className="shrink-0 text-slate-400" />
                  <span>
                    {request.createdAt
                      ? new Date(request.createdAt).toLocaleDateString()
                      : "Date unavailable"}
                  </span>
                </div>
              </div>

              {request.status === "pending" && (
                <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                  <button
                    onClick={() => openModal(request, "approve")}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                  >
                    <CheckCircle size={16} />
                    Approve
                  </button>

                  <button
                    onClick={() => openModal(request, "reject")}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                  >
                    <XCircle size={16} />
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ACTION MODAL */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                {actionType === "approve"
                  ? "Approve Branch Request"
                  : "Reject Branch Request"}
              </h2>

              <button
                onClick={closeModal}
                disabled={actionLoading}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-600">
              {actionType === "approve"
                ? `Are you sure you want to approve "${selectedRequest.name}"? This will create a verified and active branch.`
                : `Please provide a reason for rejecting "${selectedRequest.name}".`}
            </p>

            {actionType === "reject" && (
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                placeholder="Enter rejection reason..."
                className="mt-4 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={closeModal}
                disabled={actionLoading}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleAction}
                disabled={
                  actionLoading ||
                  (actionType === "reject" && !rejectionReason.trim())
                }
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${
                  actionType === "approve"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {actionLoading && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}
                {actionType === "approve"
                  ? "Confirm Approval"
                  : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BranchRequests;
