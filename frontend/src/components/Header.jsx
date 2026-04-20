import { useLocation } from "react-router-dom";
import { CiSearch } from "react-icons/ci";
import NotificationPanel from "./NotificationPanel";
import authService from "../config/authService";

const pathMap = {
  "/dashboard": "Trang chủ",
  "/transactions": "Giao dịch",
  "/categories": "Danh mục",
  "/budget": "Ngân sách",
  "/reports": "Báo cáo",
  "/ai-assistant": "Trợ lý AI",
  "/notifications": "Thông báo",
  "/settings": "Cài đặt",
};

const Header = () => {
  const location = useLocation();
  const currentLabel = pathMap[location.pathname] || "";
  const user = authService.getUser();

  return (
    <header className="bg-white rounded-[20px] shadow-[0_2px_4px_rgba(0,0,0,0.04),_0_8px_28px_rgba(0,0,0,0.08)] border border-gray-100/60 flex items-center justify-between px-6 shrink-0 h-[70px]">
      <div className="flex items-center gap-2 text-lg font-medium">
        {currentLabel && <span className="text-[18px] font-bold text-gray-900 tracking-tight">{currentLabel}</span>}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <CiSearch className="w-[18px] h-[18px]" />
          </span>
          <input
            type="text"
            placeholder="Tìm kiếm..."
            className="pl-10 pr-5 py-2.5 bg-[#EEEEF4] border-0 rounded-full text-[14px] w-[260px] text-gray-700 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F6EF7]/20 transition-all duration-200"
          />
        </div>

        <NotificationPanel />

        <div className="w-9 h-9 rounded-full cursor-pointer overflow-hidden ring-2 ring-white shadow-[0_2px_8px_rgba(0,0,0,0.12)] flex items-center justify-center bg-[#C47A3A] text-white font-bold text-sm">
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            user?.name?.charAt(0)?.toUpperCase() || "U"
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
