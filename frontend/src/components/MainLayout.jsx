import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

const MainLayout = () => {
  return (
    <div className="flex h-screen w-full bg-[#EEEEF0] p-3 gap-3 overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col gap-3 min-w-0">
        <Header />

        <main className="flex-1 overflow-y-auto bg-white rounded-2xl p-6 shadow-sm">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
