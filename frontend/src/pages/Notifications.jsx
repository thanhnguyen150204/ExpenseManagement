import { useState, useEffect, useCallback } from "react";
import { GoBell, GoCheck, GoCheckCircle, GoTrash } from "react-icons/go";
import notificationService from "../config/notificationService";

const timeAgo = (dateStr) => {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Vừa xong";
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs} giờ trước`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays < 30) return `${diffDays} ngày trước`;
  return `${Math.floor(diffDays / 30)} tháng trước`;
};

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const typeConfig = {
  budget_alert: {
    icon: "💰",
    label: "Cảnh báo ngân sách",
    bgColor: "bg-amber-50",
    textColor: "text-amber-700",
    borderColor: "border-amber-200",
  },
  daily_reminder: {
    icon: "📋",
    label: "Nhắc nhở",
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
    borderColor: "border-blue-200",
  },
  weekly_summary: {
    icon: "📊",
    label: "Tổng kết tuần",
    bgColor: "bg-green-50",
    textColor: "text-green-700",
    borderColor: "border-green-200",
  },
  ai_insight: {
    icon: "🤖",
    label: "AI Phân tích",
    bgColor: "bg-purple-50",
    textColor: "text-purple-700",
    borderColor: "border-purple-200",
  },
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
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

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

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

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };
  const handleDelete = async (id) => {
    try {
      await notificationService.delete(id);
      const deleted = notifications.find((n) => n._id === id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      if (deleted && !deleted.is_read) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("Failed to delete notification:", err);
    }
  };
  const filteredNotifications = notifications.filter((n) => {
    const readMatch =
      activeFilter === "all" ||
      (activeFilter === "unread" && !n.is_read) ||
      (activeFilter === "read" && n.is_read);
    const typeMatch = typeFilter === "all" || n.type === typeFilter;
    return readMatch && typeMatch;
  });

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EBE9FE] flex items-center justify-center">
            <GoBell className="w-5 h-5 text-[#3626f4]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Thông báo</h1>
            <p className="text-sm text-gray-500">
              {unreadCount > 0
                ? `${unreadCount} thông báo chưa đọc`
                : "Tất cả đã đọc"}
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="flex items-center gap-2 px-4 py-2 bg-[#EBE9FE] text-[#3626f4] font-semibold text-sm rounded-xl hover:bg-[#DDD9FC] transition-colors cursor-pointer"
          >
            <GoCheckCircle className="w-4 h-4" />
            Đọc tất cả
          </button>
        )}
      </div>

 
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
          {[
            { key: "all", label: "Tất cả" },
            { key: "unread", label: "Chưa đọc" },
            { key: "read", label: "Đã đọc" },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setActiveFilter(f.key)}
              className={`px-4 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer ${
                activeFilter === f.key
                  ? "bg-white text-[#3626f4] shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setTypeFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer border ${
              typeFilter === "all"
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
            }`}
          >
            Tất cả loại
          </button>
          {Object.entries(typeConfig).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => setTypeFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer border ${
                typeFilter === key
                  ? `${cfg.bgColor} ${cfg.textColor} ${cfg.borderColor}`
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
              }`}
            >
              {cfg.icon} {cfg.label}
            </button>
          ))}
        </div>
      </div>
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <svg
            className="animate-spin w-8 h-8 text-[#3626f4] mb-3"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <p className="text-gray-400 text-sm">Đang tải thông báo...</p>
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <GoBell className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 font-semibold mb-1">
            Không có thông báo nào
          </p>
          <p className="text-gray-400 text-sm">
            {activeFilter === "unread"
              ? "Bạn đã đọc hết tất cả thông báo"
              : "Thông báo mới sẽ xuất hiện ở đây"}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredNotifications.map((notif) => {
            const cfg = typeConfig[notif.type] || {
              icon: "🔔",
              label: notif.type,
              bgColor: "bg-gray-50",
              textColor: "text-gray-700",
              borderColor: "border-gray-200",
            };

            return (
              <div
                key={notif._id}
                className={`group relative flex items-start gap-4 p-4 rounded-2xl border transition-all duration-200 hover:shadow-sm ${
                  !notif.is_read
                    ? "bg-[#FAFAFF] border-[#E8E6FE]"
                    : "bg-white border-gray-100 hover:border-gray-200"
                }`}
                style={{ animation: "fadeSlideDown 0.2s ease-out" }}
              >
               
                <div
                  className={`w-11 h-11 rounded-xl ${cfg.bgColor} flex items-center justify-center text-xl shrink-0`}
                >
                  {cfg.icon}
                </div>

              
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider ${cfg.textColor}`}
                    >
                      {cfg.label}
                    </span>
                    {!notif.is_read && (
                      <span className="w-2 h-2 rounded-full bg-[#3626f4]" />
                    )}
                  </div>
                  <p className="text-[14px] font-semibold text-gray-900 mb-0.5">
                    {notif.title}
                  </p>
                  <p className="text-[13px] text-gray-600 leading-relaxed">
                    {notif.message}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-[12px] text-gray-400">
                      {timeAgo(notif.created_at)}
                    </span>
                    <span className="text-[11px] text-gray-300">•</span>
                    <span className="text-[11px] text-gray-400">
                      {formatDate(notif.created_at)}
                    </span>
                  </div>
                </div>

           
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  {!notif.is_read && (
                    <button
                      onClick={() => handleMarkAsRead(notif._id)}
                      title="Đánh dấu đã đọc"
                      className="p-2 rounded-lg hover:bg-green-50 text-gray-400 hover:text-green-600 transition-colors cursor-pointer"
                    >
                      <GoCheck className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(notif._id)}
                    title="Xoá thông báo"
                    className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <GoTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Notifications;
