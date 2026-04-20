import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "../components/MainLayout";
import PrivateRoute from "../components/PrivateRoute";

import Dashboard from "../pages/Dashboard";
import Transactions from "../pages/Transactions";
import Categories from "../pages/Categories";
import Budget from "../pages/Budget";
import Reports from "../pages/Reports";
import AiAssistant from "../pages/AiAssistant";
import Notifications from "../pages/Notifications";
import Settings from "../pages/Settings";
import Auth from "../pages/Auth";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/auth" replace />} />
      <Route path="/auth" element={<Auth />} />
      <Route element={
        <PrivateRoute>
          <MainLayout />
        </PrivateRoute>
      }>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/ai-assistant" element={<AiAssistant />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route
        path="*"
        element={
          <div className="p-8 text-center text-xl">
            404 - Không tìm thấy trang
          </div>
        }
      />
    </Routes>
  );
};

export default AppRoutes;
