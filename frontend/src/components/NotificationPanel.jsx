import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { GoBell } from "react-icons/go";
import notificationService from "../config/notificationService";

// Helper: format time ago
const timeAgo = (dateStr) => {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Vừa xong";
  if (diffMin < 60) return `${diffMin} phút`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs} giờ`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays < 30) return `${diffDays} ngày`;
  return `${Math.floor(diffDays / 30)} tháng`;
};

// Icon by notification type
const typeIcon = {
  budget_alert: "💰",
  daily_reminder: "📋",
  weekly_summary: "📊",
  ai_insight: "🤖",
};

const NotificationPanel = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);
  const bellRef = useRef(null);

  // Close panel on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target) &&
        bellRef.current &&
        !bellRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await notificationService.getAll();
      setNotifications(data.data || []);
      setUnreadCount(data.unread_count || 0);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch unread count on mount, then poll every 30s
  useEffect(() => {
    const fetchCount = async () => {
      try {
        const data = await notificationService.getUnreadCount();
        setUnreadCount(data.unread_count || 0);
      } catch (err) {
        // Silently fail — user might not be authenticated yet
      }
    };
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch full list when panel opens
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  // Mark single notification as read
  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  const filteredNotifications =
    activeTab === "unread"
      ? notifications.filter((n) => !n.is_read)
      : notifications;

  const handleViewAll = () => {
    setIsOpen(false);
    navigate("/notifications");
  };

  return (
    <div className="relative">
      <button
        ref={bellRef}
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center justify-center cursor-pointer text-gray-500 hover:text-gray-800 transition-colors"
      >
        <GoBell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center bg-red-500 rounded-full border-2 border-white text-[10px] font-bold text-white leading-none px-1">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          className="absolute right-0 top-[calc(100%+12px)] w-[380px] bg-white rounded-[20px] shadow-[0_8px_32px_rgba(0,0,0,0.10)] border border-gray-100/80 z-50 overflow-hidden"
          style={{ animation: "fadeSlideDown 0.2s ease-out" }}
        >
          <div className="flex items-center justify-between px-5 pt-4 pb-2">
            <h3 className="text-xl font-bold text-gray-900">Thông báo</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-[12px] font-semibold text-[#4F6EF7] hover:text-[#3d5ce5] transition-colors cursor-pointer"
              >
                Đọc tất cả
              </button>
            )}
          </div>

          <div className="flex gap-1 px-5 pb-3 mt-2">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                activeTab === "all"
                  ? "bg-[#E5EAFF] text-[#4F6EF7]"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              Tất cả
            </button>
            <button
              onClick={() => setActiveTab("unread")}
              className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                activeTab === "unread"
                  ? "bg-[#E5EAFF] text-[#4F6EF7]"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              Chưa đọc
            </button>
          </div>

          <div className="max-h-[560px] overflow-y-auto">
            {loading ? (
              <div className="px-5 py-8 text-center text-gray-400 text-sm">
                <svg className="animate-spin w-6 h-6 mx-auto mb-2 text-[#4F6EF7]" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Đang tải...
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="px-5 py-8 text-center text-gray-400 text-sm">
                Không có thông báo nào
              </div>
            ) : (
              filteredNotifications.map((notif) => (
                <div
                  key={notif._id}
                  onClick={() => !notif.is_read && handleMarkAsRead(notif._id)}
                  className={`flex items-start gap-3 px-5 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                    !notif.is_read ? "bg-[#F8F9FF]" : ""
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-gray-100 shrink-0 flex items-center justify-center text-xl">
                    {typeIcon[notif.type] || "🔔"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-gray-800 leading-snug">
                      <span className="font-bold">{notif.title}</span>{" "}
                      {notif.message}
                    </p>
                    <span
                      className={`text-[12px] mt-0.5 block ${
                        !notif.is_read
                          ? "text-[#4F6EF7] font-semibold"
                          : "text-gray-400"
                      }`}
                    >
                      {timeAgo(notif.created_at)}
                    </span>
                  </div>
                  {!notif.is_read && (
                    <div className="w-2.5 h-2.5 rounded-full bg-[#4F6EF7] shrink-0 mt-2 shadow-[0_0_8px_rgba(79,110,247,0.4)]" />
                  )}
                </div>
              ))
            )}
          </div>

          <div className="border-t border-gray-100 px-5 py-3">
            <button
              onClick={handleViewAll}
              className="w-full text-center text-[13px] cursor-pointer font-semibold text-[#4F6EF7] hover:text-[#3d5ce5] transition-colors py-1"
            >
              Xem tất cả thông báo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;
