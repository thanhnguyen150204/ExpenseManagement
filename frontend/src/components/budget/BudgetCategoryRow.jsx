import React from 'react';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { BiCategoryAlt } from 'react-icons/bi';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';

const BudgetCategoryRow = ({ item, categories, onEdit, onDelete }) => {
  const { category, limit, spent, remaining, percentage, status } = item;
  const isExceeded = status === 'exceeded';
  
  // Find category in the passed categories array
  const matchedCategory = categories?.find(c => c.name === category);
  
  const categoryStyles = matchedCategory 
    ? { icon: <span>{matchedCategory.icon}</span>, bg: `bg-opacity-20`, hexBg: matchedCategory.color, textHex: matchedCategory.color }
    : { icon: <BiCategoryAlt />, bg: 'bg-[#f2f0fe]', hexBg: '#f2f0fe', textHex: '#3626f4' };

  let progressColor = 'bg-[#2E7D32]';
  let textColor = 'text-[#2E7D32]';
  let statusText = `${percentage}%`;

  if (status === 'warning') {
    progressColor = 'bg-[#f57c00]';
    textColor = 'text-[#f57c00]';
  } else if (status === 'exceeded') {
    progressColor = 'bg-[#e63946]';
    textColor = 'text-[#e63946]';
    statusText = 'Vượt hạn mức';
  }

  return (
    <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_80px] gap-4 items-center py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors px-2 rounded-xl group">
      {/* Danh mục */}
      <div className="flex items-center gap-3">
        <div 
          className={`w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 ${matchedCategory ? 'bg-opacity-20' : categoryStyles.bg}`}
          style={matchedCategory ? { backgroundColor: `${categoryStyles.hexBg}33`, color: categoryStyles.textHex } : {}}
        >
          {categoryStyles.icon}
        </div>
        <span className="font-semibold text-[14px] text-gray-800 truncate">{category || 'Chưa phân loại'}</span>
      </div>

      {/* Ngân sách */}
      <div className="font-semibold text-gray-700 text-sm">{formatCurrency(limit)}</div>

      {/* Đã chi */}
      <div className={`font-bold text-sm ${isExceeded ? 'text-[#e63946]' : 'text-gray-800'}`}>
        {formatCurrency(spent)}
      </div>

      {/* Còn lại */}
      <div className={`font-bold text-sm ${textColor}`}>
        {formatCurrency(remaining)}
        {isExceeded && <span className="ml-1 text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">Vượt</span>}
      </div>

      {/* Tiến độ */}
      <div className="flex flex-col gap-1">
        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full ${progressColor} rounded-full transition-all duration-500`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <span className={`text-[11px] font-bold ${textColor}`}>{statusText}</span>
      </div>

      {/* Hành động - hiện khi hover */}
      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
        <button
          onClick={() => onEdit && onEdit(item)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-[#3626f4] hover:bg-[#3626f4]/10 transition-colors"
          title="Chỉnh sửa"
        >
          <FiEdit2 size={14} />
        </button>
        <button
          onClick={() => onDelete && onDelete(item.budget_id)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          title="Xóa"
        >
          <FiTrash2 size={14} />
        </button>
      </div>
    </div>
  );
};

export default BudgetCategoryRow;
