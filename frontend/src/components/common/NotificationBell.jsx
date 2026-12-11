import { useEffect, useState } from "react";
import { Bell, CheckCheck, X, Loader2 } from "lucide-react";

import {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/notificationService";

function formatDate(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  // Fetch unread count
  const fetchUnreadCount = async () => {
    try {
      const data = await getUnreadNotificationCount();
      setUnreadCount(data.count || 0);
    } catch (error) {
      console.error("Unread count error:", error);
    }
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyNotifications();

      setNotifications(
        Array.isArray(data.notifications) ? data.notifications : [],
      );

      setUnreadCount(
        Array.isArray(data.notifications)
          ? data.notifications.filter((item) => !item.isRead).length
          : 0,
      );
    } catch (error) {
      setError("Unable to load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Initial unread count and periodic refresh
  useEffect(() => {
    fetchUnreadCount();

    const interval = setInterval(fetchUnreadCount, 60000);

    return () => clearInterval(interval);
  }, []);

  // Open notification dropdown
  const handleOpen = () => {
    const nextOpen = !open;

    setOpen(nextOpen);

    if (nextOpen) {
      fetchNotifications();
    }
  };

  // Mark one notification as read
  const handleMarkAsRead = async (notification) => {
    if (notification.isRead) return;

    try {
      setUpdatingId(notification._id);

      await markNotificationAsRead(notification._id);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notification._id
            ? { ...item, isRead: true, readAt: new Date().toISOString() }
            : item,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      console.error("Mark as read failed:", error);
    } finally {
      setUpdatingId(null);
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      setMarkingAll(true);

      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
          readAt: item.readAt || new Date().toISOString(),
        })),
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Mark all as read failed:", error);
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="relative">
      {/* Notification Button */}

      <button
        type="button"
        onClick={handleOpen}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}

      {open && (
        <div className="absolute right-0 top-14 z-50 w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}

          <div className="flex items-center justify-between border-b border-slate-100 p-4">
            <div>
              <h3 className="font-bold text-slate-900">Notifications</h3>

              <p className="mt-1 text-xs text-slate-500">
                {unreadCount} unread notifications
              </p>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  disabled={markingAll}
                  title="Mark all as read"
                  className="rounded-lg p-2 text-indigo-600 transition hover:bg-indigo-50 disabled:opacity-50"
                >
                  {markingAll ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <CheckCheck size={18} />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Notification List */}

          <div className="max-h-[420px] overflow-y-auto">
            {loading ? (
              <div className="flex flex-col items-center gap-3 p-10 text-slate-400">
                <Loader2 size={24} className="animate-spin" />
                <p className="text-sm">Loading notifications...</p>
              </div>
            ) : error ? (
              <div className="p-8 text-center">
                <p className="text-sm text-red-600">{error}</p>

                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="mt-3 text-sm font-bold text-indigo-600"
                >
                  Try Again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                  <Bell size={22} />
                </div>

                <h4 className="mt-4 font-bold text-slate-800">
                  All caught up!
                </h4>

                <p className="mt-1 text-sm text-slate-500">
                  You don't have any notifications yet.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification._id}
                  type="button"
                  onClick={() => handleMarkAsRead(notification)}
                  disabled={
                    !notification.isRead && updatingId === notification._id
                  }
                  className={`flex w-full gap-3 border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${
                    notification.isRead ? "bg-white" : "bg-indigo-50/50"
                  }`}
                >
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-500">
                    {notification.isRead && (
                      <span className="block h-2.5 w-2.5 rounded-full bg-slate-300" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-800">
                        {notification.title}
                      </h4>

                      {updatingId === notification._id && (
                        <Loader2
                          size={15}
                          className="shrink-0 animate-spin text-indigo-500"
                        />
                      )}
                    </div>

                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {notification.message}
                    </p>

                    <p className="mt-2 text-[10px] text-slate-400">
                      {formatDate(notification.createdAt)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Footer */}

          {!loading && !error && notifications.length > 0 && (
            <div className="border-t border-slate-100 p-3 text-center">
              <p className="text-xs text-slate-400">
                Showing your notifications
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
