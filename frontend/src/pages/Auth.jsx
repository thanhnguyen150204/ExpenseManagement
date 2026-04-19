import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdEmail, MdLockOutline, MdPerson } from "react-icons/md";
import { FaWallet } from "react-icons/fa";
import authService from "../config/authService";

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
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-center items-center relative font-sans">
      <div className="bg-white rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] w-full max-w-[480px] p-10 font-sans">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-[#3B28CC] w-10 h-10 rounded-xl flex items-center justify-center">
              <FaWallet className="text-white text-xl" />
            </div>
            <h1 className="text-[28px] font-bold text-gray-900 tracking-tight">
              ExpenseAI
            </h1>
          </div>
          <p className="text-[#6B7280] text-[15px]">
            Quản lý tài chính cá nhân thông minh
          </p>
        </div>

        <div className="flex border-b border-gray-100 mb-8 mt-2">
          <button
            className={`flex-1 pb-4 text-center text-[15px] font-semibold transition-colors duration-200 ${
              activeTab === "login"
                ? "text-[#3B28CC] border-b-2 border-[#3B28CC]"
                : "text-gray-400 hover:text-gray-600"
            }`}
            onClick={() => switchTab("login")}
          >
            Đăng nhập
          </button>
          <button
            className={`flex-1 pb-4 text-center text-[15px] font-semibold transition-colors duration-200 ${
              activeTab === "register"
                ? "text-[#3B28CC] border-b-2 border-[#3B28CC]"
                : "text-gray-400 hover:text-gray-600"
            }`}
            onClick={() => switchTab("register")}
          >
            Đăng ký
          </button>
        </div>

        {error && (
          <div
            className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-[14px] font-medium flex items-center gap-2"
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
            className="mb-5 px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-green-600 text-[14px] font-medium flex items-center gap-2"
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
            <div style={{ animation: "fadeSlideDown 0.25s ease-out" }}>
              <label className="block text-[12px] font-bold text-gray-600 tracking-wide mb-2">
                HỌ TÊN
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <MdPerson className="text-gray-400 text-xl" />
                </div>
                <input
                  type="text"
                  placeholder="Nguyễn Văn A"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  className="w-full pl-11 pr-4 py-3.5 bg-[#F3F4F6] border border-transparent rounded-xl text-[15px] text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[#3B28CC] focus:ring-2 focus:ring-[#3B28CC]/20 outline-none transition-all duration-200 disabled:opacity-50"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-bold text-gray-600 tracking-wide mb-2">
              EMAIL
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MdEmail className="text-gray-400 text-xl" />
              </div>
              <input
                type="email"
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-4 py-3.5 bg-[#F3F4F6] border border-transparent rounded-xl text-[15px] text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[#3B28CC] focus:ring-2 focus:ring-[#3B28CC]/20 outline-none transition-all duration-200 disabled:opacity-50"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[12px] font-bold text-gray-600 tracking-wide">
                MẬT KHẨU
              </label>
              {activeTab === "login" && (
                <a
                  href="#"
                  className="text-[13px] text-[#3B28CC] font-semibold hover:text-blue-800 transition-colors"
                >
                  Quên mật khẩu?
                </a>
              )}
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MdLockOutline className="text-gray-400 text-xl" />
              </div>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-4 py-3.5 bg-[#F3F4F6] border border-transparent rounded-xl text-[15px] text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[#3B28CC] focus:ring-2 focus:ring-[#3B28CC]/20 outline-none transition-all duration-200 tracking-[0.2em] disabled:opacity-50"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#3B28CC] hover:bg-[#2e1ea8] text-white font-bold py-4 rounded-xl text-[15px] mt-2 transition-all duration-200 transform hover:-translate-y-[1px] shadow-[0_4px_12px_rgba(59,40,204,0.3)] hover:shadow-[0_6px_16px_rgba(59,40,204,0.4)] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
          >
            {loading && (
              <svg
                className="animate-spin w-5 h-5"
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
            {loading
              ? activeTab === "login"
                ? "Đang đăng nhập..."
                : "Đang đăng ký..."
              : activeTab === "login"
                ? "Đăng nhập"
                : "Đăng ký"}
          </button>
        </form>

        <p className="mt-8 text-center text-[13px] text-gray-500 leading-relaxed px-4">
          Bằng cách tiếp tục, bạn đồng ý với{" "}
          <a href="#" className="font-semibold text-[#3B28CC] hover:underline">
            Điều khoản dịch vụ
          </a>{" "}
          và{" "}
          <a href="#" className="font-semibold text-[#3B28CC] hover:underline">
            Chính sách bảo mật
          </a>{" "}
          của chúng tôi.
        </p>
      </div>

      <div className="absolute bottom-6 right-6 bg-[#F3F4F6] text-gray-600 px-4 py-2.5 rounded-full flex items-center gap-2.5 text-[12px] font-bold tracking-wide shadow-sm border border-gray-100">
        <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"></div>
        HỆ THỐNG ỔN ĐỊNH
      </div>
    </div>
  );
};

export default Auth;
