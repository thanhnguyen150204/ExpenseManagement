import React, { useState } from 'react';
import { IoCloseOutline } from 'react-icons/io5';

const BudgetModal = ({ isOpen, onClose, onSave, editData, categories = [], currentPeriod = 'monthly' }) => {

  const initialData = editData
    ? {
        id: editData.id || editData.budget_id || '',
        amountLimit: editData.limit || editData.amountLimit || '',
        period: editData.period || currentPeriod,
        alertThreshold: editData.alertThreshold || 80,
        categoryId: editData.categoryId || (categories?.find(c => c.name === editData.category)?.id) || '',
        isRecurring: editData.isRecurring !== undefined ? editData.isRecurring : true,
      }
    : { id: '', amountLimit: '', period: currentPeriod, alertThreshold: 80, categoryId: '', isRecurring: true };

  const [form, setForm] = useState(initialData);
  const [categoryError, setCategoryError] = useState('');

  React.useLayoutEffect(() => {
    const data = editData
      ? {
          id: editData.id || editData.budget_id || '',
          amountLimit: editData.limit || editData.amountLimit || '',
          period: editData.period || currentPeriod,
          alertThreshold: editData.alertThreshold || 80,
          categoryId: editData.categoryId || (categories?.find(c => c.name === editData.category)?.id) || '',
          isRecurring: editData.isRecurring !== undefined ? editData.isRecurring : true,
        }
      : { id: '', amountLimit: '', period: currentPeriod, alertThreshold: 80, categoryId: '', isRecurring: true };
    setForm(data);
    setCategoryError('');
  }, [editData, isOpen, currentPeriod, categories]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Bắt buộc chọn danh mục
    if (!form.categoryId) {
      setCategoryError('Vui lòng chọn danh mục cho ngân sách');
      return;
    }
    setCategoryError('');
    
    onSave({
      id: form.id,
      amountLimit: parseFloat(String(form.amountLimit).replace(/,/g, '').replace(/\./g, '')),
      period: currentPeriod,
      alertThreshold: parseInt(form.alertThreshold),
      categoryId: form.categoryId,
      isRecurring: form.isRecurring,
    });
  };

  const isEdit = !!form.id;

  const periodLabels = {
    weekly: 'Hàng tuần',
    monthly: 'Hàng tháng',
    yearly: 'Hàng năm'
  };

  return (
    <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[24px] w-full max-w-[460px] shadow-2xl animate-[fadeSlideDown_0.2s_ease-out] flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100 shrink-0">
          <h2 className="text-[18px] font-bold text-gray-900">
            {isEdit ? 'Chỉnh sửa Ngân sách' : 'Thêm Ngân sách mới'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 p-1.5 rounded-full hover:bg-gray-100 transition-colors">
            <IoCloseOutline size={24} />
          </button>
        </div>

        <div className="overflow-y-auto px-7 py-6 custom-scrollbar">
          <form id="budget-form" onSubmit={handleSubmit} className="space-y-8">
            {/* Hạn mức */}
            <div className="pb-2">
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                SỐ TIỀN
              </label>
              <div className="flex items-center">
                <span className="text-3xl font-bold text-gray-800 mr-2">₫</span>
                <input
                  type="number"
                  required
                  min="1"
                  className="w-full bg-transparent focus:outline-none text-[40px] font-bold text-gray-900 placeholder:text-gray-200"
                  value={form.amountLimit}
                  onChange={(e) => setForm({ ...form, amountLimit: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>

            {/* Danh mục — bắt buộc chọn */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-4">
                DANH MỤC <span className="text-red-400">*</span>
              </label>
              {categoryError && (
                <p className="text-red-500 text-xs font-semibold mb-3 -mt-1">{categoryError}</p>
              )}
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-y-5 gap-x-2">
                {categories.map((cat) => {
                  const isSelected = form.categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => { setForm({ ...form, categoryId: cat.id }); setCategoryError(''); }}
                      className="flex flex-col items-center justify-start group"
                    >
                      <div 
                        className={`w-[52px] h-[52px] rounded-full flex items-center justify-center text-[22px] mb-2 transition-all
                          ${isSelected ? 'text-white shadow-lg scale-105' : 'bg-gray-50 text-gray-500 group-hover:bg-gray-100'}`}
                        style={isSelected ? { backgroundColor: cat.color || '#5440ff', boxShadow: `0 10px 15px -3px ${(cat.color || '#5440ff')}40` } : {}}
                      >
                       <span style={{ opacity: isSelected ? 1 : 0.6 }}>{cat.icon || '📦'}</span> 
                      </div>
                      <span className={`text-[11px] font-bold text-center w-full truncate px-1 transition-colors
                        ${isSelected ? '' : 'text-gray-500 group-hover:text-gray-700'}`}
                        style={isSelected ? { color: cat.color || '#5440ff' } : {}}
                      >
                        {cat.name}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Chu kỳ */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">CHU KỲ</label>
              <div className="flex items-center justify-between px-4 py-3.5 bg-gray-50/50 rounded-xl">
                <div>
                  <span className="text-[14px] font-bold text-gray-800">{periodLabels[currentPeriod] || currentPeriod}</span>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    {form.isRecurring ? 'Tự động gia hạn vào kỳ tiếp theo' : 'Chỉ áp dụng một lần'}
                  </p>
                </div>
                {/* Toggle Switch */}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, isRecurring: !form.isRecurring })}
                  className={`relative inline-flex h-[26px] w-[46px] items-center rounded-full transition-colors duration-300 focus:outline-none shrink-0 ${
                    form.isRecurring ? 'bg-[#5440ff]' : 'bg-gray-200'
                  }`}
                  aria-label="Tự động lặp lại"
                >
                  <span
                    className={`inline-block h-[20px] w-[20px] transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
                      form.isRecurring ? 'translate-x-[23px]' : 'translate-x-[3px]'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Cảnh báo */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">
                CẢNH BÁO VƯỢT MỨC (%)
              </label>
              <div className="flex items-center gap-4 px-1">
                <input
                  type="range"
                  min="1"
                  max="100"
                  className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#5440ff]"
                  value={form.alertThreshold}
                  onChange={(e) => setForm({ ...form, alertThreshold: e.target.value })}
                />
                <span className="text-[#5440ff] font-bold text-[15px] w-10 text-right">{form.alertThreshold}%</span>
              </div>
            </div>
          </form>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4 px-7 py-5 shrink-0 bg-white rounded-b-[24px]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3.5 text-gray-500 font-bold hover:text-gray-800 transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="budget-form"
            className="flex-1 px-4 py-3.5 rounded-xl bg-[#5440ff] text-white font-bold hover:bg-[#4330ea] transition-all shadow-md shadow-[#5440ff]/20 flex items-center justify-center"
          >
            {isEdit ? 'Lưu thay đổi' : 'Lưu ngân sách'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BudgetModal;
