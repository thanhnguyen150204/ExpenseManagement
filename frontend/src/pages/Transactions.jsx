import { useState, useEffect } from "react";
import {
  AiOutlinePlus,
  AiOutlineArrowUp,
  AiOutlineArrowDown,
} from "react-icons/ai";
import { BiFilter } from "react-icons/bi";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { BsGraphUpArrow } from "react-icons/bs";
import { CiSearch } from "react-icons/ci";

import transactionService from "../config/transactionService";
import { getIcon, getCategoryStyles } from "../utils/iconMap";

const filterTabs = ["Tất cả", "Thu nhập", "Chi tiêu"];

const formatFullVND = (amount) =>
  Math.abs(amount).toLocaleString("vi-VN") + "đ";

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "short" });
};

const Transactions = () => {
  const [activeFilter, setActiveFilter] = useState("Tất cả");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);
  const [modalType, setModalType] = useState("expense");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const [transactions, setTransactions] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [summary, setSummary] = useState({
    income: 0,
    expense: 0,
    balance: 0,
    transactionCount: 0,
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    date: "",
    category_id: "",
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchData();
  }, [activeFilter, search, currentPage]);

  const fetchCategories = async () => {
    try {
      const res = await transactionService.getCategories();
      if (res.success) setCategories(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      let typeFilter = "";
      if (activeFilter === "Thu nhập") typeFilter = "income";
      if (activeFilter === "Chi tiêu") typeFilter = "expense";

      const params = {
        limit: pageSize,
        offset: (currentPage - 1) * pageSize,
      };
      if (typeFilter) params.type = typeFilter;
      if (search) params.search = search;

      const [txRes, balRes] = await Promise.all([
        transactionService.getTransactions(params),
        transactionService.getBalance(),
      ]);

      if (txRes.success) {
        setTransactions(txRes.data || []);
        setTotalCount(txRes.pagination?.total || 0);
      }
      if (balRes.success) {
        setSummary({
          income: balRes.data.income || 0,
          expense: balRes.data.expense || 0,
          balance: balRes.data.balance || 0,
          transactionCount: txRes.pagination?.total || 0,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const currentItems = transactions;
  const totalPages = Math.ceil(totalCount / pageSize) || 1;
  const startIndex = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, totalCount);

  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="grid grid-cols-4 gap-4">
        <div className="col-span-1 bg-gradient-to-br from-[#4F6EF7] to-[#7B95FF] rounded-[16px] p-5 shadow-[0_4px_6px_rgba(79,110,247,0.2),_0_12px_32px_rgba(79,110,247,0.25)] text-white flex flex-col justify-between min-h-[118px]">
          <p className="text-[12px] font-semibold uppercase tracking-widest text-white/70">
            Số dư hiện tại
          </p>
          <div>
            <p className="text-[26px] font-bold leading-tight">
              {formatFullVND(summary.balance)}
            </p>
            <p className="text-[12px] text-white/60 mt-0.5">
              {summary.transactionCount} giao dịch tháng này
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[16px] p-5 shadow-[0_2px_4px_rgba(0,0,0,0.04),_0_8px_28px_rgba(0,0,0,0.08)] border border-gray-100/60 flex flex-col justify-between min-h-[118px]">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-bold text-gray-400 uppercase tracking-wide">
              Tổng thu
            </p>
            <div className="w-9 h-9 rounded-[10px] bg-green-50 flex items-center justify-center">
              <AiOutlineArrowDown className="text-green-500 text-lg" />
            </div>
          </div>
          <div>
            <p className="text-[22px] font-bold text-gray-900">
              {formatFullVND(summary.income)}
            </p>
            <p className="text-[12px] text-green-500 font-semibold mt-0.5">
              ↑ +12.4% so với tháng trước
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[16px] p-5 shadow-[0_2px_4px_rgba(0,0,0,0.04),_0_8px_28px_rgba(0,0,0,0.08)] border border-gray-100/60 flex flex-col justify-between min-h-[118px]">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-bold text-gray-400 uppercase tracking-wide">
              Tổng chi
            </p>
            <div className="w-9 h-9 rounded-[10px] bg-red-50 flex items-center justify-center">
              <AiOutlineArrowUp className="text-red-400 text-lg" />
            </div>
          </div>
          <div>
            <p className="text-[22px] font-bold text-gray-900">
              {formatFullVND(summary.expense)}
            </p>
            <p className="text-[12px] text-red-400 font-semibold mt-0.5">
              ↑ +3.1% so với tháng trước
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[16px] p-5 shadow-[0_2px_4px_rgba(0,0,0,0.04),_0_8px_28px_rgba(0,0,0,0.08)] border border-gray-100/60 flex flex-col justify-between min-h-[118px]">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-bold text-gray-400 uppercase tracking-wide">
              Trung bình/ngày
            </p>
            <div className="w-9 h-9 rounded-[10px] bg-purple-50 flex items-center justify-center">
              <BsGraphUpArrow className="text-purple-400 text-base" />
            </div>
          </div>
          <div>
            <p className="text-[22px] font-bold text-gray-900">
              {formatFullVND(Math.round(summary.expense / 30))}
            </p>
            <p className="text-[12px] text-gray-400 font-semibold mt-0.5">
              Tháng 4 / 2026
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-[20px] shadow-[0_2px_4px_rgba(0,0,0,0.04),_0_8px_28px_rgba(0,0,0,0.08)] border border-gray-100/60 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="text-[17px] font-bold text-gray-900">
              Lịch sử giao dịch
            </h2>
            <p className="text-[13px] text-gray-400 mt-0.5">
              {totalCount} giao dịch
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <CiSearch className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Tìm giao dịch..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 bg-[#EEEEF4] border-0 rounded-full text-[13px] w-[200px] text-gray-700 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F6EF7]/20 transition-all duration-200"
              />
            </div>

            <div
              className="relative flex bg-[#EEEEF4] rounded-full p-1"
              style={{ width: "260px" }}
            >
              <div
                className="absolute top-1 bottom-1 w-[calc(33.333333%-2.666px)] bg-white rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-transform duration-300 ease-out"
                style={{
                  left: "4px",
                  transform: `translateX(${filterTabs.indexOf(activeFilter) * 100}%)`,
                }}
              />
              {filterTabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveFilter(tab)}
                  className={`relative z-10 flex-1 py-1.5 rounded-full text-[13px] font-semibold transition-colors duration-300 ${
                    activeFilter === tab
                      ? "text-gray-800"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#4F6EF7] hover:bg-[#3d5ce5] text-white text-[13px] font-semibold shadow-[0_4px_12px_rgba(79,110,247,0.35)] hover:shadow-[0_6px_18px_rgba(79,110,247,0.45)] transition-all duration-200 hover:-translate-y-[1px]"
            >
              <AiOutlinePlus className="w-4 h-4" />
              Thêm mới
            </button>
          </div>
        </div>
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr] px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-gray-400 border-b border-gray-50 shrink-0">
          <span className="pl-[52px]">Giao dịch</span>
          <span>Danh mục</span>
          <span>Ngày</span>
          <span className="text-right">Số tiền</span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {currentItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-16 text-gray-400">
              <BiFilter className="w-10 h-10 mb-3 opacity-40" />
              <p className="text-[14px] font-medium">
                Không tìm thấy giao dịch nào
              </p>
            </div>
          ) : (
            currentItems.map((tx) => (
              <div
                key={tx.id}
                onClick={() => setSelectedTx(tx)}
                className="grid grid-cols-[2fr_1fr_1fr_1fr] items-center px-6 py-3.5 hover:bg-[#F8F9FF] transition-colors duration-150 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-[12px] ${getCategoryStyles(tx.category?.color).bg} flex items-center justify-center text-[18px] ${getCategoryStyles(tx.category?.color).text} shrink-0 shadow-sm`}
                  >
                    {getIcon(tx.category?.icon, tx.type)}
                  </div>
                  <span className="text-[14px] font-semibold text-gray-800 group-hover:text-[#4F6EF7] transition-colors truncate">
                    {tx.description}
                  </span>
                </div>

                <span className="text-[13px] text-gray-500">
                  {tx.category?.name || "Khác"}
                </span>

                <span className="text-[13px] text-gray-400">
                  {formatDate(
                    tx.transaction_date || tx.createdAt || new Date(),
                  )}
                </span>

                <div className="text-right">
                  <span
                    className={`text-[15px] font-bold ${
                      tx.type === "income" ? "text-green-500" : "text-gray-900"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {formatFullVND(tx.amount)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-center shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className={`w-8 h-8 rounded-[8px] flex items-center justify-center transition-colors ${
                currentPage === 1
                  ? "bg-gray-100 text-gray-300 cursor-default"
                  : "bg-gray-150 text-gray-600 hover:bg-gray-200 hover:text-gray-800 cursor-pointer"
              }`}
            >
              <MdKeyboardArrowLeft className="text-xl" />
            </button>
            <span className="text-[13px] font-semibold text-gray-800 tracking-wide">
              {startIndex}–{endIndex} of {totalCount}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className={`w-8 h-8 rounded-[8px] flex items-center justify-center transition-colors ${
                currentPage === totalPages || totalCount === 0
                  ? "bg-gray-100 text-gray-300 cursor-default"
                  : "bg-gray-150 text-gray-600 hover:bg-gray-200 hover:text-gray-800 cursor-pointer"
              }`}
            >
              <MdKeyboardArrowRight className="text-xl" />
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-[24px] shadow-[0_8px_40px_rgba(0,0,0,0.16)] w-full max-w-[440px] p-8 mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[18px] font-bold text-gray-900 mb-1">
              Thêm giao dịch mới
            </h3>
            <p className="text-[13px] text-gray-400 mb-6">
              Nhập thông tin giao dịch bên dưới
            </p>

            <div className="relative flex bg-[#F5F5F8] rounded-full p-1 mb-5">
              <div
                className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] bg-white rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-transform duration-300 ease-out"
                style={{
                  transform:
                    modalType === "expense"
                      ? "translateX(0)"
                      : "translateX(100%)",
                }}
              />

              <button
                onClick={() => setModalType("expense")}
                className={`relative z-10 flex-1 py-1.5 rounded-full text-[13px] font-bold transition-colors duration-300 ${
                  modalType === "expense"
                    ? "text-gray-900"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Chi tiêu
              </button>
              <button
                onClick={() => setModalType("income")}
                className={`relative z-10 flex-1 py-1.5 rounded-full text-[13px] font-bold transition-colors duration-300 ${
                  modalType === "income"
                    ? "text-gray-900"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Thu nhập
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                  Tên giao dịch
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Ví dụ: Tiền điện tháng 4"
                  className="w-full px-4 py-3 bg-[#F8F9FA] border border-gray-100 rounded-[12px] text-[14px] text-gray-800 placeholder:text-gray-400 focus:bg-white focus:border-[#4F6EF7] focus:outline-none focus:ring-4 focus:ring-[#4F6EF7]/10 transition-all shadow-[inset_0_1px_3px_rgba(0,0,0,0.02)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    Số tiền (đ)
                  </label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    placeholder="0"
                    className="w-full px-4 py-3 bg-[#F8F9FA] border border-gray-100 rounded-[12px] text-[14px] text-gray-800 placeholder:text-gray-400 focus:bg-white focus:border-[#4F6EF7] focus:outline-none focus:ring-4 focus:ring-[#4F6EF7]/10 transition-all shadow-[inset_0_1px_3px_rgba(0,0,0,0.02)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    Ngày
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-[#F8F9FA] border border-gray-100 rounded-[12px] text-[14px] text-gray-700 focus:bg-white focus:border-[#4F6EF7] focus:outline-none focus:ring-4 focus:ring-[#4F6EF7]/10 transition-all shadow-[inset_0_1px_3px_rgba(0,0,0,0.02)]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                  Danh mục
                </label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={(e) =>
                    setFormData({ ...formData, category_id: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-[#F8F9FA] border border-gray-100 rounded-[12px] text-[14px] text-gray-700 focus:bg-white focus:border-[#4F6EF7] focus:outline-none focus:ring-4 focus:ring-[#4F6EF7]/10 transition-all shadow-[inset_0_1px_3px_rgba(0,0,0,0.02)] appearance-none"
                >
                  <option value="">Chọn danh mục...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-3 rounded-[12px] border border-gray-200 text-[14px] font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Huỷ
              </button>
              <button
                onClick={async () => {
                  try {
                    const payload = {
                      description: formData.title,
                      amount: Number(formData.amount),
                      transaction_date: formData.date,
                      category_id: formData.category_id,
                      type: modalType,
                    };
                    const res =
                      await transactionService.createTransaction(payload);
                    if (res.success) {
                      setShowModal(false);
                      setFormData({
                        title: "",
                        amount: "",
                        date: "",
                        category_id: "",
                      });
                      fetchData();
                    }
                  } catch (err) {
                    console.error(err);
                  }
                }}
                className="flex-1 py-3 rounded-[12px] bg-[#4F6EF7] hover:bg-[#3d5ce5] text-white text-[14px] font-bold shadow-[0_4px_14px_rgba(79,110,247,0.4)] hover:shadow-[0_6px_20px_rgba(79,110,247,0.5)] transition-all hover:-translate-y-[1px]"
              >
                Lưu giao dịch
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
          onClick={() => setSelectedTx(null)}
        >
          <div
            className="bg-white rounded-[24px] shadow-[0_8px_40px_rgba(0,0,0,0.16)] w-full max-w-[400px] p-8 mx-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 cursor-pointer text-gray-500 transition-colors"
              onClick={() => setSelectedTx(null)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>

            <div className="flex flex-col items-center text-center mt-2">
              <div
                className={`w-16 h-16 rounded-[16px] ${getCategoryStyles(selectedTx.category?.color).bg} flex items-center justify-center text-[28px] ${getCategoryStyles(selectedTx.category?.color).text} shadow-sm mb-4`}
              >
                {getIcon(selectedTx.category?.icon, selectedTx.type)}
              </div>
              <h3 className="text-[20px] font-bold text-gray-900 leading-tight">
                {selectedTx.description}
              </h3>
              <p className="text-[14px] text-gray-500 mt-1">
                {selectedTx.category?.name || "Khác"}
              </p>

              <div
                className={`mt-6 text-[32px] tracking-tight font-bold ${selectedTx.type === "income" ? "text-green-500" : "text-gray-900"}`}
              >
                {selectedTx.type === "income" ? "+" : "-"}
                {formatFullVND(selectedTx.amount)}
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex justify-between items-center py-3 border-t border-gray-100">
                <span className="text-[14px] text-gray-400 font-semibold">
                  Ngày giao dịch
                </span>
                <span className="text-[14px] font-bold text-gray-800">
                  {formatDate(
                    selectedTx.transaction_date ||
                      selectedTx.createdAt ||
                      new Date(),
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center py-3 border-t border-gray-100">
                <span className="text-[14px] text-gray-400 font-semibold">
                  Loại
                </span>
                <span className="text-[14px] font-bold text-gray-800">
                  {selectedTx.type === "income" ? "Thu nhập" : "Chi tiêu"}
                </span>
              </div>
              <div className="flex justify-between items-center py-3 border-t border-gray-100">
                <span className="text-[14px] text-gray-400 font-semibold">
                  Trạng thái
                </span>
                <span className="text-[12px] font-bold text-green-600 bg-green-50 px-3 py-1.5 rounded-lg">
                  Thành công
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
