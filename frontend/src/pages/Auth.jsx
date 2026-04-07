import React, { useState } from 'react';
import { MdEmail, MdLockOutline } from 'react-icons/md';
import { FcGoogle } from 'react-icons/fc';
import { FaWallet } from 'react-icons/fa';

const Auth = () => {
  const [activeTab, setActiveTab] = useState('login');

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-center items-center relative font-sans">
      {/* Main Card */}
      <div className="bg-white rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] w-full max-w-[480px] p-10 font-sans">
        
        {/* Header/Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-[#3B28CC] w-10 h-10 rounded-xl flex items-center justify-center">
              <FaWallet className="text-white text-xl" />
            </div>
            <h1 className="text-[28px] font-bold text-gray-900 tracking-tight">ExpenseAI</h1>
          </div>
          <p className="text-[#6B7280] text-[15px]">Quản lý tài chính cá nhân thông minh</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 mb-8 mt-2">
          <button
            className={`flex-1 pb-4 text-center text-[15px] font-semibold transition-colors duration-200 ${
              activeTab === 'login'
                ? 'text-[#3B28CC] border-b-2 border-[#3B28CC]'
                : 'text-gray-400 hover:text-gray-600'
            }`}
            onClick={() => setActiveTab('login')}
          >
            Đăng nhập
          </button>
          <button
            className={`flex-1 pb-4 text-center text-[15px] font-semibold transition-colors duration-200 ${
              activeTab === 'register'
                ? 'text-[#3B28CC] border-b-2 border-[#3B28CC]'
                : 'text-gray-400 hover:text-gray-600'
            }`}
            onClick={() => setActiveTab('register')}
          >
            Đăng ký
          </button>
        </div>

        {/* Form */}
        <form className="space-y-5">
          {/* Email Field */}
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
                className="w-full pl-11 pr-4 py-3.5 bg-[#F3F4F6] border border-transparent rounded-xl text-[15px] text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[#3B28CC] focus:ring-2 focus:ring-[#3B28CC]/20 outline-none transition-all duration-200"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[12px] font-bold text-gray-600 tracking-wide">
                MẶT KHẨU
              </label>
              {activeTab === 'login' && (
                <a href="#" className="text-[13px] text-[#3B28CC] font-semibold hover:text-blue-800 transition-colors">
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
                className="w-full pl-11 pr-4 py-3.5 bg-[#F3F4F6] border border-transparent rounded-xl text-[15px] text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[#3B28CC] focus:ring-2 focus:ring-[#3B28CC]/20 outline-none transition-all duration-200 tracking-[0.2em]"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="button"
            className="w-full bg-[#3B28CC] hover:bg-[#2e1ea8] text-white font-bold py-4 rounded-xl text-[15px] mt-2 transition-all duration-200 transform hover:-translate-y-[1px] shadow-[0_4px_12px_rgba(59,40,204,0.3)] hover:shadow-[0_6px_16px_rgba(59,40,204,0.4)]"
          >
            {activeTab === 'login' ? 'Đăng nhập' : 'Đăng ký'}
          </button>
        </form>

        {/* Terms */}
        <p className="mt-8 text-center text-[13px] text-gray-500 leading-relaxed px-4">
          Bằng cách tiếp tục, bạn đồng ý với{' '}
          <a href="#" className="font-semibold text-[#3B28CC] hover:underline">
            Điều khoản dịch vụ
          </a>{' '}
          và{' '}
          <a href="#" className="font-semibold text-[#3B28CC] hover:underline">
            Chính sách bảo mật
          </a>{' '}
          của chúng tôi.
        </p>
      </div>

      {/* System Status Badge */}
      <div className="absolute bottom-6 right-6 bg-[#F3F4F6] text-gray-600 px-4 py-2.5 rounded-full flex items-center gap-2.5 text-[12px] font-bold tracking-wide shadow-sm border border-gray-100">
        <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"></div>
        HỆ THỐNG ỔN ĐỊNH
      </div>
    </div>
  );
};

export default Auth;
