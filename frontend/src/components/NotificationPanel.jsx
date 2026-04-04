import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GoBell } from "react-icons/go";

const mockNotifications = [
  {
    id: 1,
    avatar: "https://i.pravatar.cc/150?img=3",
    title: "Ngân sách Ăn uống",
    message: "đã vượt quá 80% giới hạn ngân sách tháng này.",
    time: "5 phút",
    unread: true,
  },
  {
    id: 2,
    avatar: "https://i.pravatar.cc/150?img=5",
    title: "Giao dịch mới",
    message: "đã được thêm: -250.000đ cho Cafe sáng.",
    time: "30 phút",
    unread: true,
  },
  {
    id: 3,
    avatar: "https://i.pravatar.cc/150?img=8",
    title: "Báo cáo tháng 3",
    message: "đã sẵn sàng. Bấm để xem chi tiết thu chi.",
    time: "2 giờ",
    unread: true,
  },
  {
    id: 4,
    avatar: "https://i.pravatar.cc/150?img=12",
    title: "Trợ lý AI",
    message:
      'gợi ý: "Bạn nên giảm chi tiêu Giải trí 15% để đạt mục tiêu tiết kiệm."',
    time: "5 giờ",
    unread: false,
  },
  {
    id: 5,
    avatar: "https://i.pravatar.cc/150?img=15",
    title: "Danh mục mới",
    message: "đã được tạo: Du lịch.",
    time: "1 ngày",
    unread: false,
  },
];

const NotificationPanel = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const panelRef = useRef(null);
  const bellRef = useRef(null);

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

  const filteredNotifications =
    activeTab === "unread"
      ? mockNotifications.filter((n) => n.unread)
      : mockNotifications;

  const unreadCount = mockNotifications.filter((n) => n.unread).length;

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
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          className="absolute right-0 top-[calc(100%+20px)] w-[380px] bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden"
          style={{ animation: "fadeSlideDown 0.2s ease-out" }}
        >
          <div className="flex items-center justify-between px-5 pt-4 pb-2">
            <h3 className="text-xl font-bold text-gray-900">Thông báo</h3>
          </div>

          <div className="flex gap-1 px-5 pb-3 mt-2">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                activeTab === "all"
                  ? "bg-[#EBE9FE] text-[#3626f4]"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              Tất cả
            </button>
            <button
              onClick={() => setActiveTab("unread")}
              className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                activeTab === "unread"
                  ? "bg-[#EBE9FE] text-[#3626f4]"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              Chưa đọc
            </button>
          </div>

          <div className="max-h-[560px] overflow-y-auto">
            {filteredNotifications.length === 0 ? (
              <div className="px-5 py-8 text-center text-gray-400 text-sm">
                Không có thông báo nào
              </div>
            ) : (
              filteredNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className="flex items-start gap-3 px-5 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-200 shrink-0 overflow-hidden">
                    <img
                      src={notif.avatar}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-gray-800 leading-snug">
                      <span className="font-bold">{notif.title}</span>{" "}
                      {notif.message}
                    </p>
                    <span
                      className={`text-[12px] mt-0.5 block ${
                        notif.unread
                          ? "text-[#3626f4] font-semibold"
                          : "text-gray-400"
                      }`}
                    >
                      {notif.time}
                    </span>
                  </div>
                  {notif.unread && (
                    <div className="w-2.5 h-2.5 rounded-full bg-[#3626f4] shrink-0 mt-2" />
                  )}
                </div>
              ))
            )}
          </div>

          <div className="border-t border-gray-100 px-5 py-3">
            <button
              onClick={handleViewAll}
              className="w-full text-center text-[13px] cursor-pointer font-semibold text-[#3626f4] hover:text-[#2a1dc0] transition-colors py-1"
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
