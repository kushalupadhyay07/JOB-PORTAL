import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  BellRing,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCheck,
  Clock,
  FileText,
  LoaderCircle,
  RefreshCw,
  X,
} from "lucide-react";

import {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/notificationService";

const notificationConfig = {
  application_submitted: {
    label: "Application Submitted",
    icon: FileText,
    color: "bg-blue-100 text-blue-600",
  },
  application_shortlisted: {
    label: "Application Shortlisted",
    icon: BriefcaseBusiness,
    color: "bg-emerald-100 text-emerald-600",
  },
  application_rejected: {
    label: "Application Update",
    icon: X,
    color: "bg-red-100 text-red-600",
  },
  application_selected: {
    label: "Application Selected",
    icon: Check,
    color: "bg-green-100 text-green-600",
  },
  application_withdrawn: {
    label: "Application Withdrawn",
    icon: FileText,
    color: "bg-gray-100 text-gray-600",
  },
  interview_scheduled: {
    label: "Interview Scheduled",
    icon: CalendarDays,
    color: "bg-purple-100 text-purple-600",
  },
  interview_confirmed: {
    label: "Interview Confirmed",
    icon: CalendarDays,
    color: "bg-green-100 text-green-600",
  },
  interview_rescheduled: {
    label: "Interview Rescheduled",
    icon: CalendarDays,
    color: "bg-orange-100 text-orange-600",
  },
  interview_cancelled: {
    label: "Interview Cancelled",
    icon: CalendarDays,
    color: "bg-red-100 text-red-600",
  },
  interview_completed: {
    label: "Interview Completed",
    icon: CheckCheck,
    color: "bg-teal-100 text-teal-600",
  },
};

const formatDate = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const JobseekerNotificationsPage = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const fetchNotifications = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError("");

      const [notificationsResponse, countResponse] = await Promise.all([
        getMyNotifications(),
        getUnreadNotificationCount(),
      ]);

      setNotifications(notificationsResponse.notifications || []);
      setUnreadCount(countResponse.count || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Notifications load nahi ho paayi. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const filteredNotifications = useMemo(() => {
    if (filter === "unread") {
      return notifications.filter((item) => !item.isRead);
    }

    return notifications;
  }, [notifications, filter]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchNotifications(false);
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      setActionError("");

      await markNotificationAsRead(notificationId);

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === notificationId
            ? { ...item, isRead: true, readAt: new Date() }
            : item,
        ),
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Notification mark as read nahi ho paayi.",
      );
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      setMarkingAll(true);
      setActionError("");

      await markAllNotificationsAsRead();

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true,
          readAt: item.readAt || new Date(),
        })),
      );

      setUnreadCount(0);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Notifications update nahi ho paayi.",
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification._id);
    }

    if (notification.relatedJob?._id) {
      navigate(`/jobseeker/jobs/${notification.relatedJob._id}`);
      return;
    }

    if (notification.relatedApplication?._id) {
      navigate("/jobseeker/applications");
      return;
    }

    if (notification.relatedInterview?._id) {
      navigate("/jobseeker/interviews");
    }
  };

  const unreadNotifications = notifications.filter(
    (item) => !item.isRead,
  ).length;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-indigo-600">
            <BellRing size={19} />
            <span className="text-sm font-semibold">Stay Updated</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Notifications
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Your latest application and interview updates.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Notifications
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {notifications.length}
              </p>
            </div>
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
              <Bell size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Unread Notifications
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {unreadCount}
              </p>
            </div>
            <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
              <BellRing size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              filter === "all"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All ({notifications.length})
          </button>

          <button
            type="button"
            onClick={() => setFilter("unread")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              filter === "unread"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Unread ({unreadNotifications})
          </button>
        </div>

        <button
          type="button"
          onClick={handleMarkAllAsRead}
          disabled={unreadCount === 0 || markingAll}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {markingAll ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <CheckCheck size={16} />
          )}
          Mark all as read
        </button>
      </div>

      {actionError && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {actionError}
          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Notifications list */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <LoaderCircle className="animate-spin text-indigo-600" size={30} />
            <span className="ml-3 text-sm text-slate-500">
              Loading notifications...
            </span>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => fetchNotifications()}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
              <Bell size={30} />
            </div>

            <h3 className="mt-5 font-semibold text-slate-900">
              {filter === "unread"
                ? "No unread notifications"
                : "No notifications yet"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {filter === "unread"
                ? "You are all caught up!"
                : "Application and interview updates will appear here."}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            const config = notificationConfig[notification.type] || {
              label: "Notification",
              icon: Bell,
              color: "bg-slate-100 text-slate-600",
            };

            const Icon = config.icon;

            return (
              <div
                key={notification._id}
                className={`group rounded-2xl border p-4 shadow-sm transition hover:shadow-md sm:p-5 ${
                  notification.isRead
                    ? "border-slate-200 bg-white"
                    : "border-indigo-200 bg-indigo-50/40"
                }`}
              >
                <div className="flex gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${config.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-slate-900">
                            {notification.title || config.label}
                          </h3>

                          {!notification.isRead && (
                            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                              New
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          {notification.message}
                        </p>
                      </div>

                      {!notification.isRead && (
                        <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-600" />
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Clock size={14} />
                        {formatDate(notification.createdAt)}
                      </span>

                      <div className="flex flex-wrap items-center gap-3">
                        {!notification.isRead && (
                          <button
                            type="button"
                            onClick={() => handleMarkAsRead(notification._id)}
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                          >
                            Mark as read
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
  );
};

export default JobseekerNotificationsPage;
