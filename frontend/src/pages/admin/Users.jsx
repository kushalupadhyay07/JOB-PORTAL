import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Users as UsersIcon,
  UserRound,
  ShieldCheck,
  Ban,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  AlertCircle,
  X,
  CheckCircle,
  Mail,
} from "lucide-react";

import {
  getAdminUsers,
  updateAdminUserStatus,
} from "../../services/adminService";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [accountStatus, setAccountStatus] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 10,
  });

  const [selectedUser, setSelectedUser] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminUsers({
        page,
        limit: 10,
        search,
        role,
        accountStatus,
      });

      setUsers(response.users || []);
      setPagination({
        total: response.total || 0,
        totalPages: response.totalPages || 1,
        limit: response.limit || 10,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, search, role, accountStatus]);

  const openStatusModal = (user, status) => {
    setSelectedUser(user);
    setNewStatus(status);
  };

  const closeModal = () => {
    if (updating) return;
    setSelectedUser(null);
    setNewStatus("");
  };

  const handleStatusUpdate = async () => {
    if (!selectedUser || !newStatus) return;

    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      await updateAdminUserStatus(selectedUser._id, newStatus);

      setSuccess(
        `${selectedUser.name || "User"} account status updated to ${newStatus}.`,
      );

      setSelectedUser(null);
      setNewStatus("");

      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update account status.",
      );
    } finally {
      setUpdating(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "active":
        return "bg-green-50 text-green-700";
      case "suspended":
        return "bg-red-50 text-red-700";
      case "deactivated":
        return "bg-slate-100 text-slate-600";
      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  const getRoleStyle = (userRole) => {
    switch (userRole) {
      case "admin":
        return "bg-violet-50 text-violet-700";
      case "recruiter":
        return "bg-blue-50 text-blue-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Users Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View users and manage their account status.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* TOTAL USERS */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">Total Platform Users</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-800">
              {pagination.total}
            </h2>
          </div>

          <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
            <UsersIcon size={25} />
          </div>
        </div>
      </div>

      {/* FILTERS */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:grid-cols-3">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name or email..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          />
        </div>

        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
        >
          <option value="">All Roles</option>
          <option value="jobseeker">Jobseeker</option>
          <option value="recruiter">Recruiter</option>
          <option value="admin">Admin</option>
        </select>

        <select
          value={accountStatus}
          onChange={(e) => {
            setAccountStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
        >
          <option value="">All Account Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="deactivated">Deactivated</option>
        </select>
      </div>

      {/* MESSAGES */}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle size={17} />
          {success}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* USERS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-slate-800">All Users</h2>
          <p className="mt-1 text-xs text-slate-500">
            Showing {users.length} of {pagination.total} users
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle size={30} className="animate-spin text-violet-600" />
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center">
            <UsersIcon size={38} className="mx-auto text-slate-300" />
            <h3 className="mt-3 font-semibold text-slate-700">
              No users found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">User</th>
                    <th className="px-5 py-4 font-semibold">Role</th>
                    <th className="px-5 py-4 font-semibold">Account Status</th>
                    <th className="px-5 py-4 font-semibold">Joined</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => (
                    <tr key={user._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                            <UserRound size={19} />
                          </div>

                          <div>
                            <p className="font-semibold text-slate-800">
                              {user.name || "Unnamed User"}
                            </p>
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                              <Mail size={13} />
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getRoleStyle(user.role)}`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(user.accountStatus)}`}
                        >
                          {user.accountStatus}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {user.accountStatus !== "active" && (
                            <button
                              onClick={() => openStatusModal(user, "active")}
                              title="Activate account"
                              className="rounded-lg bg-green-50 p-2 text-green-700 hover:bg-green-100"
                            >
                              <ShieldCheck size={17} />
                            </button>
                          )}

                          {user.accountStatus !== "suspended" &&
                            user.role !== "admin" && (
                              <button
                                onClick={() =>
                                  openStatusModal(user, "suspended")
                                }
                                title="Suspend account"
                                className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                              >
                                <Ban size={17} />
                              </button>
                            )}

                          {user.accountStatus !== "deactivated" &&
                            user.role !== "admin" && (
                              <button
                                onClick={() =>
                                  openStatusModal(user, "deactivated")
                                }
                                title="Deactivate account"
                                className="rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                              >
                                <X size={17} />
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Page {page} of {pagination.totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((current) => current - 1)}
                  disabled={page <= 1 || loading}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  onClick={() => setPage((current) => current + 1)}
                  disabled={page >= pagination.totalPages || loading}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* STATUS CONFIRMATION MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                Confirm Account Status
              </h2>

              <button
                onClick={closeModal}
                disabled={updating}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-600">
              Are you sure you want to change{" "}
              <strong>{selectedUser.name || "this user"}</strong>'s account
              status to <strong className="capitalize">{newStatus}</strong>?
            </p>

            {newStatus === "suspended" && (
              <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                This will restrict the user's access to the platform.
              </p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={closeModal}
                disabled={updating}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleStatusUpdate}
                disabled={updating}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
              >
                {updating && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
