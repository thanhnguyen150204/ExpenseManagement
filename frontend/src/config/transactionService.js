import axiosClient from "./axiosClient";

const transactionService = {
  getTransactions: async (params = {}) => {
    const { data } = await axiosClient.get("/api/transactions", { params });
    return data;
  },

  getBalance: async (params = {}) => {
    const { data } = await axiosClient.get("/api/transactions/balance", { params });
    return data;
  },

  createTransaction: async (transactionData) => {
    const { data } = await axiosClient.post("/api/transactions", transactionData);
    return data;
  },

  getCategories: async () => {
    const { data } = await axiosClient.get("/api/categories");
    return data;
  },
};

export default transactionService;
