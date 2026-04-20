import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

const MainLayout = () => {
  return (
    <div className="flex h-screen w-full bg-[#EEEEF4] p-3 gap-3 overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col gap-3 min-w-0">
        <Header />

        <main className="flex-1 overflow-y-auto bg-white rounded-[20px] p-6 shadow-[0_2px_4px_rgba(0,0,0,0.04),_0_8px_28px_rgba(0,0,0,0.08)] border border-gray-100/60">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
