import axiosClient from "../config/axiosClient";

const BudgetService = {
  // Lấy chi tiết Budget (Overview) theo period
  getBudgetStatus: async (period = "monthly") => {
    try {
      const response = await axiosClient.get(
        `/api/budgets/status?period=${period}`,
      );
      return response.data;
    } catch (error) {
      console.error("Lỗi khi lấy trạng thái ngân sách:", error);
      throw error;
    }
  },

  getAllBudgets: async () => {
    try {
      const response = await axiosClient.get("/api/budgets");
      return response.data;
    } catch (error) {
      console.error("Lỗi khi lấy danh sách ngân sách:", error);
      throw error;
    }
  },

  createBudget: async (budgetData) => {
    try {
      const response = await axiosClient.post("/api/budgets", budgetData);
      return response.data;
    } catch (error) {
      console.error("Lỗi khi tạo ngân sách:", error);
      throw error;
    }
  },

  updateBudget: async (id, budgetData) => {
    try {
      const response = await axiosClient.put(`/api/budgets/${id}`, budgetData);
      return response.data;
    } catch (error) {
      console.error("Lỗi khi cập nhật ngân sách:", error);
      throw error;
    }
  },

  deleteBudget: async (id) => {
    try {
      await axiosClient.delete(`/api/budgets/${id}`);
    } catch (error) {
      console.error("Lỗi khi xóa ngân sách:", error);
      throw error;
    }
  },
};

export default BudgetService;
