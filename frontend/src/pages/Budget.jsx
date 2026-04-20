import React, { useState, useEffect } from 'react';
import BudgetOverview from '../components/budget/BudgetOverview';
import BudgetBalance from '../components/budget/BudgetBalance';
import BudgetCategoryTable from '../components/budget/BudgetCategoryTable';
import BudgetFooter from '../components/budget/BudgetFooter';
import BudgetModal from '../components/budget/BudgetModal';
import CategoryService from '../services/categoryService';
import BudgetService from '../services/budgetService';
import authService from '../config/authService';
import ConfirmDialog from '../components/budget/ConfirmDialog';
import { PiEmptyDuotone } from 'react-icons/pi';

const Budget = () => {
  const user = authService.getUser();
  const token = localStorage.getItem('accessToken');
  const [loading, setLoading] = useState(true);
  const [budgetData, setBudgetData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [period, setPeriod] = useState('monthly');
  const [editBudget, setEditBudget] = useState(null);

  const fetchBudgets = React.useCallback(async () => {
    try {
      setLoading(true);
      const [statuses, cats] = await Promise.all([
        BudgetService.getBudgetStatus(period).catch(() => []),
        CategoryService.getAll().catch(() => [])
      ]);
      
      setCategories(cats || []);
      
      if (statuses && statuses.length > 0) {
        // Chỉ lấy budget có danh mục cụ thể, bỏ qua record "Tổng Ngân Sách" (category_id = null)
        const detailBudgets = statuses.filter(
          b => b.category !== null && b.category !== 'Tổng Ngân Sách'
        );

        if (detailBudgets.length === 0) {
          setBudgetData(null);
          return;
        }
        
        // LUÔN tính tổng = aggregate từ các budget danh mục
        let calculatedTotalLimit = 0;
        let calculatedTotalSpent = 0;
        detailBudgets.forEach(b => {
          calculatedTotalLimit += Number(b.limit) || 0;
          calculatedTotalSpent += Number(b.spent) || 0;
        });
        
        let percentage = 0;
        if (calculatedTotalLimit > 0) {
          percentage = Math.round((calculatedTotalSpent * 100) / calculatedTotalLimit);
        }

        setBudgetData({
          totalLimit: calculatedTotalLimit,
          totalSpent: calculatedTotalSpent,
          percentage: percentage,
          remaining: calculatedTotalLimit - calculatedTotalSpent,
          details: detailBudgets,
        });
      } else {
        setBudgetData(null);
      }
    } catch (error) {
      console.error("Lỗi API:", error);
      setBudgetData(null);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    if (!token) return;
    fetchBudgets();
  }, [token, fetchBudgets]);

  const handleSaveBudget = async (newBudget) => {
    try {
      if (!user) return;
      
      const payload = {
        amount_limit: newBudget.amountLimit,
        period: newBudget.period,
        alert_threshold: newBudget.alertThreshold,
        category_id: newBudget.categoryId,
        user_id: user.id,
        is_active: true,
        is_recurring: newBudget.isRecurring !== undefined ? newBudget.isRecurring : true,
      };
      
      if (newBudget.id) {
        await BudgetService.updateBudget(newBudget.id, payload);
      } else {
        await BudgetService.createBudget(payload);
      }
      
      setIsModalOpen(false);
      setEditBudget(null);
      await fetchBudgets(); // Reload để tổng tự cập nhật
    } catch (e) {
      alert("Cập nhật thất bại. Vui lòng thử lại.");
      console.error("Save Budget Error:", e);
    }
  };

  const handleDeleteBudget = async (budgetId) => {
    setDeleteId(budgetId);
  };
  
  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await BudgetService.deleteBudget(deleteId);
      setDeleteId(null);
      await fetchBudgets(); // Reload để tổng tự cập nhật
    } catch (e) {
      alert("Xóa thất bại.");
      console.error("Delete Budget Error:", e);
    }
  };

  const openEditModal = (budget) => {
    setEditBudget(budget);
    setIsModalOpen(true);
  };

  if (loading) {
    return <div className="p-8 flex justify-center"><div className="w-8 h-8 border-4 border-[#3626f4]/30 border-t-[#3626f4] rounded-full animate-spin"></div></div>;
  }

  // --- RENDERING EMPTY STATE ---
  if (!budgetData) {
    return (
      <div className="flex flex-col animate-[fadeSlideDown_0.3s_ease-out]">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Ngân sách</h1>
        </div>
        
        <div className="bg-white rounded-2xl border border-gray-100 flex flex-col items-center justify-center py-20 px-4 mt-6">
          <div className="w-24 h-24 bg-[#f2f0fe] rounded-full flex items-center justify-center text-[#3626f4] mb-6">
            <PiEmptyDuotone size={48} />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Chưa có ngân sách nào</h3>
          <p className="text-sm text-gray-500 mb-8 max-w-sm text-center">Thiết lập ngân sách giúp bạn kiểm soát chi tiêu tốt hơn và không bị "vung tay quá trán".</p>
          <button 
            onClick={() => {
              setEditBudget(null);
              setIsModalOpen(true);
            }}
            className="bg-[#3626f4] text-white px-8 py-3.5 rounded-xl font-bold hover:bg-[#210ff2] transition-colors shadow-lg shadow-[#3626f4]/20"
          >
            + Tạo ngân sách đầu tiên
          </button>
        </div>

        <BudgetModal 
          isOpen={isModalOpen} 
          onClose={() => { setIsModalOpen(false); setEditBudget(null); }} 
          onSave={handleSaveBudget} 
          editData={editBudget}
          categories={categories}
          currentPeriod={period}
        />
      </div>
    );
  }

  const data = budgetData;

  return (
    <div className="flex flex-col animate-[fadeSlideDown_0.3s_ease-out]">
      {/* Header & Period selector */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Ngân sách</h1>
          <select 
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 text-sm font-semibold transition-colors bg-transparent border-none focus:outline-none cursor-pointer appearance-none px-0"
          >
            <option value="weekly">Hàng tuần</option>
            <option value="monthly">Hàng tháng (Tháng {new Date().getMonth() + 1})</option>
            <option value="yearly">Hàng năm ({new Date().getFullYear()})</option>
          </select>
        </div>
      </div>

      {/* Main content grid */}
      <div className="flex flex-col lg:flex-row gap-6 mb-6">
        <BudgetOverview 
          totalLimit={data.totalLimit} 
          totalSpent={data.totalSpent} 
          percentage={data.percentage} 
          period={period}
        />
        <BudgetBalance 
          remaining={data.remaining} 
          percentage={data.percentage} 
          period={period}
        />
      </div>

      {/* Table block */}
      <div className="flex-1 mb-6">
        <BudgetCategoryTable 
          categoryBudgets={data.details} 
          categories={categories}
          onEdit={openEditModal} 
          onDelete={handleDeleteBudget} 
          onAdd={() => {
            setEditBudget(null);
            setIsModalOpen(true);
          }}
        />
      </div>

      <BudgetFooter />

      <BudgetModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditBudget(null); }} 
        onSave={handleSaveBudget} 
        editData={editBudget}
        categories={categories}
        currentPeriod={period}
      />

      <ConfirmDialog 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Xóa ngân sách"
        message="Bạn có chắc chắn muốn xóa ngân sách này? Hành động này không thể hoàn tác."
      />
    </div>
  );
};

export default Budget;
