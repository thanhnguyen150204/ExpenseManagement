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
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
  },
  daily_reminder: {
    icon: "📋",
    label: "Nhắc nhở",
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
  },
  weekly_summary: {
    icon: "📊",
    label: "Tổng kết tuần",
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-200",
  },
  ai_insight: {
    icon: "🤖",
    label: "AI Phân tích",
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
  },
};

const readTabs = [
  { key: "all", label: "Tất cả" },
  { key: "unread", label: "Chưa đọc" },
  { key: "read", label: "Đã đọc" },
];

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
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
        prev.map((n) => (n._id === id ? { ...n, is_read: true } : n)),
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

  const filtered = notifications.filter((n) => {
    const readMatch =
      activeTab === "all" ||
      (activeTab === "unread" && !n.is_read) ||
      (activeTab === "read" && n.is_read);
    const typeMatch = typeFilter === "all" || n.type === typeFilter;
    return readMatch && typeMatch;
  });

  const tabIndex = readTabs.findIndex((t) => t.key === activeTab);

  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex-1 bg-white rounded-[20px] shadow-[0_2px_4px_rgba(0,0,0,0.04),_0_8px_28px_rgba(0,0,0,0.08)] border border-gray-100/60 flex flex-col overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100 shrink-0 gap-4">
          <div>
            <h2 className="text-[17px] font-bold text-gray-900">
              Danh sách thông báo
            </h2>
            <p className="text-[13px] text-gray-400 mt-0.5">
              {unreadCount > 0
                ? `Bạn có ${unreadCount} thông báo chưa đọc`
                : "Bạn đã xem hết thông báo"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="relative flex bg-[#EEEEF4] rounded-full p-1"
              style={{ width: "248px" }}
            >
              <div
                className="absolute top-1 bottom-1 w-[calc(33.333333%-2.666px)] bg-white rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-transform duration-300 ease-out"
                style={{
                  left: "4px",
                  transform: `translateX(${tabIndex * 100}%)`,
                }}
              />
              {readTabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className={`relative z-10 flex-1 py-1.5 rounded-full text-[13px] font-semibold transition-colors duration-300 cursor-pointer ${
                    activeTab === t.key
                      ? "text-gray-800"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#4F6EF7] hover:bg-[#3d5ce5] text-white text-[13px] font-semibold shadow-[0_4px_12px_rgba(79,110,247,0.35)] hover:shadow-[0_6px_18px_rgba(79,110,247,0.45)] transition-all duration-200 hover:-translate-y-[1px] cursor-pointer"
              >
                <GoCheckCircle className="w-4 h-4" />
                Đọc tất cả
              </button>
            )}
          </div>
        </div>

        <div className="px-6 py-3 border-b border-gray-50 bg-gray-50/30 flex gap-2 overflow-x-auto shrink-0 w-full custom-scrollbar">
          <button
            onClick={() => setTypeFilter("all")}
            className={`px-3.5 py-1.5 rounded-full border text-[13px] font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              typeFilter === "all"
                ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                : "bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            Tất cả loại
          </button>
          {Object.entries(typeConfig).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => setTypeFilter(key)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-[13px] font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                typeFilter === key
                  ? `${cfg.bg} ${cfg.text} ${cfg.border} shadow-sm`
                  : "bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <span className="text-base leading-none">{cfg.icon}</span>
              {cfg.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-[3fr_1fr_1fr_80px] px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-gray-400 border-b border-gray-50 shrink-0">
          <span className="pl-[52px]">Nội dung</span>
          <span>Loại</span>
          <span>Thời gian</span>
          <span className="text-right">Thao tác</span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full py-16">
              <svg
                className="animate-spin w-8 h-8 text-[#4F6EF7] mb-3"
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
              <p className="text-gray-400 text-[14px] font-medium">
                Đang tải...
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-16 text-gray-400">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <GoBell className="w-7 h-7 text-gray-300" />
              </div>
              <p className="text-[14px] font-semibold text-gray-500 mb-1">
                Không có thông báo nào
              </p>
              <p className="text-[13px] text-gray-400">
                {activeTab === "unread"
                  ? "Bạn đã đọc hết tất cả thông báo rùi nha"
                  : "Thông báo mới sẽ xuất hiện ở đây"}
              </p>
            </div>
          ) : (
            filtered.map((notif, idx) => {
              const cfg = typeConfig[notif.type] || {
                icon: "🔔",
                label: notif.type,
                bg: "bg-gray-50",
                text: "text-gray-700",
                border: "border-gray-200",
              };
              return (
                <div
                  key={notif._id}
                  className={`group grid grid-cols-[3fr_1fr_1fr_80px] items-center px-6 py-4 transition-all duration-200 hover:bg-gray-50/60 ${
                    !notif.is_read ? "bg-[#FAFAFF]" : ""
                  }`}
                  style={{
                    animation: `fadeSlideDown 0.2s ease-out ${idx * 20}ms both`,
                  }}
                >
                  <div className="flex items-center gap-3.5 min-w-0 pr-4">
                    <div className="relative shrink-0">
                      <div
                        className={`w-10 h-10 rounded-[12px] flex items-center justify-center text-xl shadow-sm ${
                          !notif.is_read
                            ? "bg-white border-[#4F6EF7]/20 border"
                            : "bg-white border-gray-100 border"
                        }`}
                      >
                        {cfg.icon}
                      </div>
                      {!notif.is_read && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#4F6EF7] border border-white shadow-sm" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-[14px] font-semibold truncate ${
                          !notif.is_read ? "text-gray-900" : "text-gray-700"
                        }`}
                      >
                        {notif.title}
                      </p>
                      <p className="text-[13px] text-gray-500 truncate mt-0.5 max-w-[400px]">
                        {notif.message}
                      </p>
                    </div>
                  </div>

                  <div>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold ${cfg.bg} ${cfg.text} border ${cfg.border}`}
                    >
                      {cfg.label}
                    </span>
                  </div>

                  <div>
                    <p className="text-[13px] text-gray-600 font-medium">
                      {timeAgo(notif.created_at)}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {formatDate(notif.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    {!notif.is_read && (
                      <button
                        onClick={() => handleMarkAsRead(notif._id)}
                        title="Đánh dấu đã đọc"
                        className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center text-green-500 hover:bg-green-100 hover:scale-110 transition-all duration-200 cursor-pointer"
                      >
                        <GoCheck className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(notif._id)}
                      title="Xoá thông báo"
                      className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-400 hover:bg-red-100 hover:text-red-500 hover:scale-110 transition-all duration-200 cursor-pointer"
                    >
                      <GoTrash className="w-4 h-4" />
                    </button>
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

export default Notifications;
