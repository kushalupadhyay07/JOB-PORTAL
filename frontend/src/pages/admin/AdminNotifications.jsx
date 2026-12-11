import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Building2,
  BriefcaseBusiness,
  GitBranch,
  CheckCheck,
  Clock3,
  RefreshCw,
  Check,
  LoaderCircle,
  AlertCircle,
  Inbox,
  ExternalLink,
} from "lucide-react";

import {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/notificationService";

const getNotificationIcon = (type) => {
  if (type.startsWith("company_request")) {
    return Building2;
  }

  if (type.startsWith("recruiter_company")) {
    return BriefcaseBusiness;
  }

  if (type.startsWith("branch_request")) {
    return GitBranch;
  }

  return Bell;
};

const getNotificationColor = (type) => {
  if (type.startsWith("company_request")) {
    return "bg-blue-50 text-blue-600";
  }

  if (type.startsWith("recruiter_company")) {
    return "bg-violet-50 text-violet-600";
  }

  if (type.startsWith("branch_request")) {
    return "bg-emerald-50 text-emerald-600";
  }

  return "bg-indigo-50 text-indigo-600";
};

const getNotificationPath = (type) => {
  if (type.startsWith("company_request")) {
    return "/admin/company-requests";
  }

  if (type.startsWith("recruiter_company")) {
    return "/admin/recruiter-requests";
  }

  if (type.startsWith("branch_request")) {
    return "/admin/branch-requests";
  }

  return null;
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getErrorMessage = (error) => {
  return (
    error.response?.data?.message ||
    error.message ||
    "Something went wrong. Please try again."
  );
};

const AdminNotifications = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeTab, setActiveTab] = useState("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  const fetchNotifications = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [notificationResponse, unreadResponse] = await Promise.all([
        getMyNotifications(),
        getUnreadNotificationCount(),
      ]);

      setNotifications(notificationResponse.notifications || []);
      setUnreadCount(unreadResponse.count || 0);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const filteredNotifications = useMemo(() => {
    if (activeTab === "unread") {
      return notifications.filter((notification) => !notification.isRead);
    }

    return notifications;
  }, [notifications, activeTab]);

  const handleMarkAsRead = async (notificationId) => {
    try {
      setActionLoading(notificationId);
      setError("");

      await markNotificationAsRead(notificationId);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading("");
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      setActionLoading("all");
      setError("");

      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        })),
      );

      setUnreadCount(0);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading("");
    }
  };

  const handleViewDetails = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification._id);
    }

    const path = getNotificationPath(notification.type);

    if (path) {
      navigate(path);
    }
  };

  return (
    <div className="min-h-full bg-[#F4F7FB] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Page Heading */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-600">
              <Bell size={17} />
              Stay Updated
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Notifications
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Stay updated with platform requests and administrative activities.
            </p>
          </div>

          <button
            onClick={() => fetchNotifications(true)}
            disabled={refreshing || loading}
            className="flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="mb-7 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex items-center justify-between rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-6 shadow-sm">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Notifications
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {loading ? "—" : notifications.length}
              </h2>
            </div>

            <div className="rounded-xl bg-indigo-100 p-4 text-indigo-600">
              <Bell size={25} />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white p-6 shadow-sm">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Unread Notifications
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {loading ? "—" : unreadCount}
              </h2>
            </div>

            <div className="rounded-xl bg-orange-100 p-4 text-orange-600">
              <Bell size={25} />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("all")}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === "all"
                  ? "border border-slate-200 bg-white text-violet-700 shadow-sm"
                  : "text-slate-600 hover:bg-white"
              }`}
            >
              All ({notifications.length})
            </button>

            <button
              onClick={() => setActiveTab("unread")}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === "unread"
                  ? "border border-slate-200 bg-white text-violet-700 shadow-sm"
                  : "text-slate-600 hover:bg-white"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <button
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0 || actionLoading === "all"}
            className="flex items-center gap-2 text-sm font-semibold text-violet-600 transition hover:text-violet-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {actionLoading === "all" ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <CheckCheck size={17} />
            )}
            Mark all as read
          </button>
        </div>

        {/* Notification List */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
              <LoaderCircle
                size={30}
                className="animate-spin text-violet-600"
              />
              <p className="mt-3 text-sm text-slate-500">
                Loading notifications...
              </p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
              <div className="rounded-full bg-slate-100 p-5 text-slate-400">
                <Inbox size={32} />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-slate-800">
                {activeTab === "unread"
                  ? "You're all caught up!"
                  : "No notifications yet"}
              </h3>

              <p className="mt-1 max-w-md text-sm text-slate-500">
                {activeTab === "unread"
                  ? "You don't have any unread notifications."
                  : "New administrative notifications will appear here."}
              </p>
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type);
              const colorClass = getNotificationColor(notification.type);
              const isActionLoading = actionLoading === notification._id;

              return (
                <div
                  key={notification._id}
                  className={`relative rounded-2xl border p-5 shadow-sm transition sm:p-6 ${
                    notification.isRead
                      ? "border-slate-200 bg-white"
                      : "border-indigo-200 bg-indigo-50/50 shadow-indigo-100/40"
                  }`}
                >
                  {!notification.isRead && (
                    <span className="absolute right-5 top-6 h-2.5 w-2.5 rounded-full bg-violet-600" />
                  )}

                  <div className="flex gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${colorClass}`}
                    >
                      <Icon size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 pr-5">
                        <h3 className="font-semibold text-slate-900">
                          {notification.title}
                        </h3>

                        {!notification.isRead && (
                          <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                            New
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {notification.message}
                      </p>

                      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <Clock3 size={14} />
                          {formatDate(notification.createdAt)}
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          {!notification.isRead && (
                            <button
                              onClick={() => handleMarkAsRead(notification._id)}
                              disabled={isActionLoading}
                              className="flex items-center gap-1.5 text-sm font-medium text-violet-600 hover:text-violet-800 disabled:opacity-50"
                            >
                              {isActionLoading ? (
                                <LoaderCircle
                                  size={15}
                                  className="animate-spin"
                                />
                              ) : (
                                <Check size={15} />
                              )}
                              Mark as read
                            </button>
                          )}

                          {getNotificationPath(notification.type) && (
                            <button
                              onClick={() => handleViewDetails(notification)}
                              disabled={isActionLoading}
                              className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-violet-700 disabled:opacity-50"
                            >
                              View details
                              <ExternalLink size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminNotifications;
