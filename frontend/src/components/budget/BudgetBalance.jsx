import React from 'react';
import { PiPiggyBankDuotone } from 'react-icons/pi';

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
};

const BudgetBalance = ({ remaining, percentage, period }) => {
  const isExceeded = remaining < 0;
  
  const getRemainingDaysText = () => {
    const now = new Date();
    if (period === 'weekly') {
      const dayOfWeek = now.getDay(); // 0 is Sunday, 1 is Monday
      const daysLeft = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
      return `${daysLeft} ngày tới`;
    } 
    if (period === 'yearly') {
      const endOfYear = new Date(now.getFullYear(), 11, 31);
      const diffTime = Math.abs(endOfYear - now);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return `${diffDays} ngày tới`;
    }
    // monthly default
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const diffTime = Math.abs(endOfMonth - now);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} ngày tới`;
  };
  
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 w-full lg:w-[300px] shrink-0 flex flex-col relative overflow-hidden">
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-[#E8F5E9] rounded-full opacity-50 blur-2xl"></div>
      
      <div className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center mb-6 z-10">
        <PiPiggyBankDuotone size={24} />
      </div>
      
      <div className="mb-auto z-10">
        <h3 className="font-bold text-gray-700 mb-2">Số dư còn lại</h3>
        <div className={`text-2xl font-bold flex flex-wrap gap-1 ${isExceeded ? 'text-[#e63946]' : 'text-[#2E7D32]'}`}>
          <span>{formatCurrency(remaining)}</span>
          {isExceeded && <span className="text-sm self-center font-medium bg-[#ffebee] px-2 py-0.5 rounded-full text-[#e63946]">Vượt quá</span>}
        </div>
      </div>
      
      <div className="text-[13px] text-gray-500 mt-6 leading-relaxed z-10">
        <p>Bạn còn <span className="font-bold text-gray-700">{Math.max(0, 100 - (percentage || 0))}%</span> ngân sách cho {getRemainingDaysText()}. Gợi ý: {isExceeded ? 'Cần cắt giảm chi tiêu ngay lập tức.' : 'Tiếp tục duy trì tiến độ.'}</p>
      </div>
    </div>
  );
};

export default BudgetBalance;
