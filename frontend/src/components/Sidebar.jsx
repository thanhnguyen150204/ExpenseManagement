import { useState, useCallback, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { IoHomeOutline } from "react-icons/io5";
import { AiOutlineTransaction } from "react-icons/ai";
import { BiCategoryAlt } from "react-icons/bi";
import { GrMoney } from "react-icons/gr";
import { ImStatsBars2 } from "react-icons/im";
import { RiGeminiFill } from "react-icons/ri";
import { GoBell } from "react-icons/go";
import { CiSettings } from "react-icons/ci";
import { IoLogOutOutline } from "react-icons/io5";

import logoApp from "../assets/logo-app.png";
import authService from "../config/authService";

const mainNav = [
  { name: "Trang chủ", path: "/dashboard", icon: <IoHomeOutline /> },
  { name: "Giao dịch", path: "/transactions", icon: <AiOutlineTransaction /> },
  { name: "Danh mục", path: "/categories", icon: <BiCategoryAlt /> },
  { name: "Ngân sách", path: "/budget", icon: <GrMoney /> },
  { name: "Báo cáo", path: "/reports", icon: <ImStatsBars2 /> },
  { name: "Trợ lý AI", path: "/ai-assistant", icon: <RiGeminiFill /> },
];

const systemNav = [
  { name: "Thông báo", path: "/notifications", icon: <GoBell /> },
  { name: "Cài đặt", path: "/settings", icon: <CiSettings /> },
];

const MIN_WIDTH = 200;
const MAX_WIDTH = 400;
const DEFAULT_WIDTH = 280;

const Sidebar = () => {
  const navigate = useNavigate();
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const sidebarRef = useRef(null);

  const user = authService.getUser();

  const startResizing = useCallback((e) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback(
    (e) => {
      if (!isResizing || !sidebarRef.current) return;
      const sidebarLeft = sidebarRef.current.getBoundingClientRect().left;
      const newWidth = e.clientX - sidebarLeft;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) {
        setWidth(newWidth);
      }
    },
    [isResizing],
  );

  useEffect(() => {
    if (isResizing) {
      window.addEventListener("mousemove", resize);
      window.addEventListener("mouseup", stopResizing);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, resize, stopResizing]);

  const handleLogout = async () => {
    setLoggingOut(true);
    await authService.logout();
    navigate("/auth");
  };

  return (
    <aside
      ref={sidebarRef}
      className="relative flex flex-col h-full shrink-0 bg-white rounded-[20px] shadow-[0_2px_4px_rgba(0,0,0,0.04),_0_8px_28px_rgba(0,0,0,0.08)] border border-gray-100/60"
      style={{ width: `${width}px` }}
    >
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0">
          <img
            src={logoApp}
            alt="Logo"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-col overflow-hidden gap-1">
          <span className="text-xl leading-tight font-bold text-gray-900 truncate">
            Expense
          </span>
          <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider leading-none">
            Personal Finance
          </span>
        </div>
      </div>

      <div className="mx-5 border-t border-gray-100/80" />

      <nav className="flex-1 px-3 py-4 overflow-y-auto overflow-x-hidden">
        <ul className="space-y-0.5">
          {mainNav.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[15px] font-semibold transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? "bg-[#EEF2FF] text-[#4F6EF7]"
                      : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                  }`
                }
              >
                <div className="text-[18px] shrink-0">{item.icon}</div>
                <span className="truncate">{item.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="mt-6">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-2">
            Hệ thống
          </p>
          <ul className="space-y-0.5">
            {systemNav.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[15px] font-semibold transition-all duration-150 whitespace-nowrap ${
                      isActive
                        ? "bg-[#EEF2FF] text-[#4F6EF7]"
                        : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                    }`
                  }
                >
                  <div className="text-[18px] shrink-0">{item.icon}</div>
                  <span className="truncate">{item.name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="px-3 py-4 mt-auto border-t border-gray-100/80 mx-0">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-[12px] bg-[#F8F9FA]">
          <div className="w-8 h-8 rounded-full bg-[#4F6EF7] shadow-[0_2px_8px_rgba(79,110,247,0.35)] shrink-0 flex items-center justify-center text-white font-bold text-sm">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[14px] font-semibold text-gray-700 truncate block">
              {user?.name || "User"}
            </span>
            <span className="text-[11px] text-gray-400 truncate block">
              {user?.email || ""}
            </span>
          </div>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            title="Đăng xuất"
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
          >
            <IoLogOutOutline className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        className="absolute top-0 -right-[15px] w-5 h-full cursor-col-resize z-10 flex items-center justify-center group"
        onMouseDown={startResizing}
      >
        <div
          className={`w-[3px] rounded-full transition-all duration-300 ease-in-out ${
            isResizing
              ? "h-24 bg-[#4F6EF7]/50"
              : "h-12 bg-gray-300 group-hover:h-24 group-hover:bg-gray-400"
          }`}
        />
      </div>
    </aside>
  );
};

export default Sidebar;
