import React, { useState } from 'react';
import BudgetCategoryRow from './BudgetCategoryRow';

const BudgetCategoryTable = ({ categoryBudgets, categories, onEdit, onDelete, onAdd }) => {
  const [showAll, setShowAll] = useState(false);

  const hasItems = categoryBudgets && categoryBudgets.length > 0;
  const itemsToDisplay = showAll ? categoryBudgets : categoryBudgets?.slice(0, 4);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mt-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-semibold text-gray-800 text-[15px]">Chi tiết theo danh mục</h3>
        <div className="flex gap-4 items-center">
          <button 
            onClick={onAdd}
            className="bg-[#3626f4]/10 text-[#3626f4] px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-[#3626f4]/20 transition-colors"
          >
            + Thêm mới
          </button>
          {categoryBudgets && categoryBudgets.length > 4 && (
            <button 
              onClick={() => setShowAll(!showAll)}
              className="text-[#3626f4] text-sm font-semibold hover:underline"
            >
              {showAll ? 'Thu gọn' : 'Xem tất cả'}
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[750px]">
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_80px] gap-4 mb-4 px-2">
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">DANH MỤC</div>
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">NGÂN SÁCH</div>
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">ĐÃ CHI</div>
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">CÒN LẠI</div>
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">TIẾN ĐỘ</div>
            <div></div>
          </div>

          <div className="flex flex-col">
            {hasItems ? (
              itemsToDisplay.map((item, index) => (
                <BudgetCategoryRow
                  key={item.budget_id || index}
                  item={item}
                  categories={categories}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                Chưa có dữ liệu ngân sách theo danh mục.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetCategoryTable;
