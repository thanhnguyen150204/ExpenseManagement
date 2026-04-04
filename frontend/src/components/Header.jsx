import { useLocation } from "react-router-dom";
import { CiSearch } from "react-icons/ci";
import NotificationPanel from "./NotificationPanel";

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

  return (
    <header className="bg-white rounded-2xl shadow-sm flex items-center justify-between px-6 shrink-0 h-[70px]">
      <div className="flex items-center gap-2 text-lg font-medium">
        {currentLabel && <span className="text-gray-800">{currentLabel}</span>}
      </div>

      <div className="flex items-center gap-5">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 text-sm">
            <CiSearch className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Tìm kiếm..."
            className="pl-10 pr-4 py-2 bg-gray-100 border border-transparent rounded-2xl text-base w-[300px] text-gray-800 placeholder:text-gray-400 focus:bg-white focus:border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#3626f4]/20 transition-all duration-150"
          />
        </div>

        <NotificationPanel />

        <div className="w-8 h-8 rounded-full bg-gray-200 cursor-pointer overflow-hidden border border-gray-200">
          <img
            src="https://i.pravatar.cc/150?img=11"
            alt="Avatar"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
