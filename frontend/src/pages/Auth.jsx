import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdEmail, MdLockOutline, MdPerson } from "react-icons/md";
import { FaWallet } from "react-icons/fa";
import authService from "../config/authService";
import logoApp from "../assets/logo-app.png";

const Auth = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError("");
    setSuccess("");
    setEmail("");
    setPassword("");
    setName("");
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Vui lòng nhập email và mật khẩu");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await authService.login(email, password);
      navigate("/dashboard");
    } catch (err) {
      const msg =
        err.response?.data?.error || "Đăng nhập thất bại. Vui lòng thử lại.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };
  const handleRegister = async () => {
    if (!email || !password || !name) {
      setError("Vui lòng nhập đầy đủ thông tin");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await authService.register(email, password, name);
      setSuccess("Đăng ký thành công! Đang chuyển hướng...");
      setTimeout(() => navigate("/dashboard"), 1200);
    } catch (err) {
      const msg =
        err.response?.data?.error || "Đăng ký thất bại. Vui lòng thử lại.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeTab === "login") {
      handleLogin();
    } else {
      handleRegister();
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F8] flex flex-col justify-center items-center relative font-sans overflow-hidden">
      <div className="bg-white rounded-[16px] shadow-[0_4px_24px_rgba(0,0,0,0.07)] w-full max-w-[480px] p-10 font-sans z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-[#E5EAFF] w-10 h-10 rounded-xl flex items-center justify-center shadow-sm">
              <img
                src={logoApp}
                alt="Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="text-[28px] font-bold text-gray-900 tracking-tight">
              ExpenseAI
            </h1>
          </div>
          <p className="text-[#6B7280] text-[15px]">
            Quản lý tài chính cá nhân thông minh
          </p>
        </div>

        <div className="flex border-b border-gray-100 mb-8 mt-2 relative">
          <button
            className={`flex-1 pb-4 text-center text-[15px] font-semibold transition-colors duration-200 cursor-pointer relative ${
              activeTab === "login"
                ? "text-[#4F6EF7]"
                : "text-gray-400 hover:text-gray-600"
            }`}
            onClick={() => switchTab("login")}
          >
            Đăng nhập
            {activeTab === "login" && (
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#4F6EF7] rounded-t-md shadow-[0_-2px_8px_rgba(79,110,247,0.3)]"></div>
            )}
          </button>
          <button
            className={`flex-1 pb-4 text-center text-[15px] font-semibold transition-colors duration-200 cursor-pointer relative ${
              activeTab === "register"
                ? "text-[#4F6EF7]"
                : "text-gray-400 hover:text-gray-600"
            }`}
            onClick={() => switchTab("register")}
          >
            Đăng ký
            {activeTab === "register" && (
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#4F6EF7] rounded-t-md shadow-[0_-2px_8px_rgba(79,110,247,0.3)]"></div>
            )}
          </button>
        </div>

        {error && (
          <div
            className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-[14px] font-medium flex items-center gap-2 shadow-sm"
            style={{ animation: "fadeSlideDown 0.2s ease-out" }}
          >
            <svg
              className="w-5 h-5 shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            {error}
          </div>
        )}
        {success && (
          <div
            className="mb-5 px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-green-600 text-[14px] font-medium flex items-center gap-2 shadow-sm"
            style={{ animation: "fadeSlideDown 0.2s ease-out" }}
          >
            <svg
              className="w-5 h-5 shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            {success}
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSubmit}>
          {activeTab === "register" && (
            <div>
              <label className="block text-[12px] font-bold text-gray-500 tracking-wide mb-2 uppercase">
                Họ Tên
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <MdPerson className="text-gray-400 text-xl group-focus-within:text-[#4F6EF7] transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Nguyễn Văn A"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  className="w-full pl-11 pr-4 py-3.5 bg-[#F8F9FA] border border-gray-100 rounded-xl text-[15px] text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[#4F6EF7] focus:ring-4 focus:ring-[#4F6EF7]/10 outline-none transition-all duration-200 disabled:opacity-50 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] hover:shadow-sm focus:shadow-md"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-bold text-gray-500 tracking-wide mb-2 uppercase">
              Email
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MdEmail className="text-gray-400 text-xl group-focus-within:text-[#4F6EF7] transition-colors" />
              </div>
              <input
                type="email"
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-4 py-3.5 bg-[#F8F9FA] border border-gray-100 rounded-xl text-[15px] text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[#4F6EF7] focus:ring-4 focus:ring-[#4F6EF7]/10 outline-none transition-all duration-200 disabled:opacity-50 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] hover:shadow-sm focus:shadow-md"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[12px] font-bold text-gray-500 tracking-wide uppercase">
                Mật Khẩu
              </label>
              {activeTab === "login" && (
                <a
                  href="#"
                  className="text-[13px] text-[#4F6EF7] font-semibold hover:text-[#3d5ce5] transition-colors"
                >
                  Quên mật khẩu?
                </a>
              )}
            </div>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MdLockOutline className="text-gray-400 text-xl group-focus-within:text-[#4F6EF7] transition-colors" />
              </div>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-4 py-3.5 bg-[#F8F9FA] border border-gray-100 rounded-xl text-[15px] text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[#4F6EF7] focus:ring-4 focus:ring-[#4F6EF7]/10 outline-none transition-all duration-200 tracking-[0.2em] disabled:opacity-50 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] hover:shadow-sm focus:shadow-md"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#4F6EF7] hover:bg-[#3d5ce5] text-white font-bold py-4 rounded-xl text-[15px] mt-2 transition-all duration-200 transform hover:-translate-y-[2px] shadow-[0_4px_14px_rgba(79,110,247,0.4)] hover:shadow-[0_8px_20px_rgba(79,110,247,0.5)] active:shadow-inner active:translate-y-[1px] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
            {loading && (
              <svg
                className="animate-spin w-5 h-5 relative z-10"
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
            )}
            <span className="relative z-10">
              {loading
                ? activeTab === "login"
                  ? "Đang đăng nhập..."
                  : "Đang đăng ký..."
                : activeTab === "login"
                  ? "Đăng nhập"
                  : "Đăng ký"}
            </span>
          </button>
        </form>

        <p className="mt-8 text-center text-[13px] text-gray-400 leading-relaxed px-4">
          Bằng cách tiếp tục, bạn đồng ý với{" "}
          <a href="#" className="font-semibold text-[#4F6EF7] hover:underline">
            Điều khoản dịch vụ
          </a>{" "}
          và{" "}
          <a href="#" className="font-semibold text-[#4F6EF7] hover:underline">
            Chính sách bảo mật
          </a>{" "}
          của chúng tôi.
        </p>
      </div>

      <div className="absolute bottom-6 right-6 bg-white text-gray-600 px-4 py-2.5 rounded-[12px] flex items-center gap-2.5 text-[12px] font-bold tracking-wide shadow-[0_4px_16px_rgba(0,0,0,0.05)] border border-gray-100 z-10">
        <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"></div>
        HỆ THỐNG ỔN ĐỊNH
      </div>

      {/* Decorative background elements for neumorphic 3D look */}
      <div className="absolute top-[-100px] left-[-100px] w-96 h-96 bg-[#4F6EF7]/10 rounded-full blur-[100px] z-0 pointer-events-none"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-96 h-96 bg-[#4F6EF7]/10 rounded-full blur-[100px] z-0 pointer-events-none"></div>
    </div>
  );
};

export default Auth;
