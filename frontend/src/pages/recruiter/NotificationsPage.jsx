import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  RefreshCw,
  BriefcaseBusiness,
  CalendarDays,
  Building2,
  FileText,
} from "lucide-react";

import {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/notificationService";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [activeFilter, setActiveFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [notificationResponse, countResponse] = await Promise.all([
        getMyNotifications(),
        getUnreadNotificationCount(),
      ]);

      setNotifications(notificationResponse.notifications || []);
      setUnreadCount(countResponse.count || 0);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      const response = await markNotificationAsRead(notificationId);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === notificationId
            ? {
                ...notification,
                ...response.notification,
                isRead: true,
              }
            : notification,
        ),
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to mark notification as read.",
      );
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      setMarkingAll(true);
      setError("");

      await markAllNotificationsAsRead();

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
        })),
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to mark all notifications as read.",
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) {
      return "";
    }

    return notificationDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getNotificationIcon = (type) => {
    const value = (type || "").toLowerCase();

    if (value.includes("application")) {
      return <FileText size={19} />;
    }

    if (value.includes("interview")) {
      return <CalendarDays size={19} />;
    }

    if (value.includes("job")) {
      return <BriefcaseBusiness size={19} />;
    }

    if (value.includes("company") || value.includes("branch")) {
      return <Building2 size={19} />;
    }

    return <Bell size={19} />;
  };

  const filteredNotifications =
    activeFilter === "unread"
      ? notifications.filter((notification) => !notification.isRead)
      : notifications;

  return (
    <div className="mx-auto max-w-6xl p-5 md:p-8">
      {/* Page Heading */}
      <div className="mb-7 flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Notifications
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Stay updated with your recruiter activities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchNotifications(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-5 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Notification Summary */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-lg border border-gray-200 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">Unread Notifications</p>

          <p className="mt-1 text-2xl font-semibold text-gray-900">
            {unreadCount}
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllAsRead}
          disabled={unreadCount === 0 || markingAll}
          className="flex items-center justify-center gap-2 rounded bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCheck size={17} />
          {markingAll ? "Updating..." : "Mark All as Read"}
        </button>
      </div>

      {/* Filters */}
      <div className="mb-5 flex items-center gap-5 border-b border-gray-200">
        <button
          type="button"
          onClick={() => setActiveFilter("all")}
          className={`border-b-2 px-1 pb-3 text-sm font-medium ${
            activeFilter === "all"
              ? "border-gray-900 text-gray-900"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          All Notifications ({notifications.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter("unread")}
          className={`border-b-2 px-1 pb-3 text-sm font-medium ${
            activeFilter === "unread"
              ? "border-gray-900 text-gray-900"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        {loading ? (
          <div className="py-16 text-center text-sm text-gray-500">
            Loading notifications...
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Bell size={32} className="mx-auto mb-3 text-gray-400" />

            <h3 className="text-base font-semibold text-gray-800">
              {activeFilter === "unread"
                ? "No unread notifications"
                : "No notifications yet"}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {activeFilter === "unread"
                ? "You have read all your notifications."
                : "Your notifications will appear here when you receive updates."}
            </p>
          </div>
        ) : (
          <div>
            {filteredNotifications.map((notification) => (
              <div
                key={notification._id}
                className={`flex gap-4 border-b border-gray-100 px-5 py-5 last:border-b-0 ${
                  !notification.isRead ? "bg-blue-50/40" : "bg-white"
                }`}
              >
                {/* Notification Icon */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600">
                  {getNotificationIcon(notification.type)}
                </div>

                {/* Notification Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row">
                    <div className="flex items-start gap-2">
                      {!notification.isRead && (
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                      )}

                      <h3 className="text-sm font-semibold text-gray-900">
                        {notification.title || "Notification"}
                      </h3>
                    </div>

                    <span className="shrink-0 text-xs text-gray-500">
                      {formatDate(notification.createdAt)}
                    </span>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {notification.message || "You have a new notification."}
                  </p>

                  {!notification.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(notification._id)}
                      className="mt-3 flex items-center gap-1.5 text-xs font-medium text-gray-700 hover:text-black"
                    >
                      <Check size={15} />
                      Mark as Read
                    </button>
                  )}

                  {notification.isRead && (
                    <p className="mt-3 text-xs text-gray-400">Read</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {!loading && notifications.length > 0 && (
        <p className="mt-4 text-center text-xs text-gray-500">
          Showing {filteredNotifications.length} of {notifications.length}{" "}
          notifications
        </p>
      )}
    </div>
  );
};

export default NotificationsPage;
