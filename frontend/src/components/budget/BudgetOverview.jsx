import React from 'react';

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
};

const BudgetOverview = ({ totalLimit, totalSpent, percentage, period }) => {
  const getPeriodLabel = () => {
    switch(period) {
      case 'weekly': return 'Tuần này';
      case 'yearly': return `Năm ${new Date().getFullYear()}`;
      default: return `Tháng ${new Date().getMonth() + 1}`;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex-1">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-semibold text-gray-800 text-[15px]">Tổng quan ngân sách</h3>
        <div className="bg-[#f2f0fe] text-[#3626f4] px-3 py-1 rounded-full text-xs font-bold">
          {getPeriodLabel()}
        </div>
      </div>

      <div className="flex gap-16 mb-8">
        <div>
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
            TỔNG NGÂN SÁCH
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-gray-900">{formatCurrency(totalLimit).replace(' ₫', '')}</span>
            <span className="text-gray-400 font-semibold text-lg">₫</span>
          </div>
        </div>
        
        <div>
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
            ĐÃ CHI TIÊU
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-[#e63946]">{formatCurrency(totalSpent).replace(' ₫', '')}</span>
            <span className="text-gray-400 font-semibold text-lg">₫</span>
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-semibold text-gray-700">Tiến độ chi tiêu</span>
          <span className="text-sm font-bold text-[#3626f4]">{percentage}%</span>
        </div>
        <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden mb-2">
          <div 
            className="h-full bg-linear-to-r from-[#4f3eff] to-[#7f74ff] rounded-full transition-all duration-500 ease-out"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 font-medium">
          <span>0 ₫</span>
          <span>{formatCurrency(totalLimit)}</span>
        </div>
      </div>
    </div>
  );
};

export default BudgetOverview;
