import React from 'react';

const BudgetFooter = () => {
  return (
    <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100">
      <span className="text-[12px] font-medium text-gray-400">
        Dữ liệu cập nhật lúc: {new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}, {new Date().toLocaleDateString('vi-VN')}
      </span>
      <div className="flex gap-4">
        <button className="text-[12px] font-semibold text-gray-400 hover:text-gray-700 transition-colors">
          Xuất báo cáo PDF
        </button>
        <button className="text-[12px] font-semibold text-gray-400 hover:text-gray-700 transition-colors">
          Tải xuống CSV
        </button>
      </div>
    </div>
  );
};

export default BudgetFooter;
