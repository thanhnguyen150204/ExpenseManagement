import { useState, useRef, useEffect } from "react";
import {
  BsRobot,
  BsChatLeftText,
  BsBarChartLine,
  BsLightbulb,
  BsTag,
  BsSend,
  BsArrowRepeat,
  BsCalendar3,
  BsGraphUpArrow,
  BsCheckCircle,
  BsStars,
  BsWallet,
  BsPiggyBank,
} from "react-icons/bs";
import aiService from "../config/aiService";
import authService from "../config/authService";
import { MarkdownText, BlockRenderer } from "../components/ai-assistant";

const getUserId = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return user.id || user.userId || user.user_id || "";
  } catch {
    return "";
  }
};

const formatVND = (n) => Number(n).toLocaleString("vi-VN") + "đ";

const now = new Date();
const THIS_MONTH = now.getMonth() + 1;
const THIS_YEAR = now.getFullYear();

const TABS = [
  {
    key: "chat",
    label: "Hỏi AI",
    icon: BsChatLeftText,
    color: "#4F6EF7",
    bg: "bg-indigo-50",
    text: "text-indigo-600",
    desc: "Chat tự do với trợ lý tài chính thông minh",
  },
  {
    key: "analyze",
    label: "Phân tích tháng",
    icon: BsBarChartLine,
    color: "#4F6EF7",
    bg: "bg-indigo-50",
    text: "text-indigo-600",
    desc: "AI phân tích thu chi và đưa ra nhận xét chi tiết",
  },
  {
    key: "predict",
    label: "Dự đoán chi tiêu",
    icon: BsGraphUpArrow,
    color: "#4F6EF7",
    bg: "bg-indigo-50",
    text: "text-indigo-600",
    desc: "Dự báo chi tiêu tháng tới dựa trên xu hướng",
  },
  {
    key: "categorize",
    label: "Phân loại giao dịch",
    icon: BsTag,
    color: "#4F6EF7",
    bg: "bg-indigo-50",
    text: "text-indigo-600",
    desc: "Tự động xác định danh mục cho một giao dịch",
  },
];

// Quick suggestion prompts
const QUICK_PROMPTS = [
  "Khoản chi lớn nhất của tôi là gì?",
  "Tổng thu và chi tháng này?",
  "Top 3 giao dịch lớn nhất?",
  "Tình trạng ngân sách thế nào?",
];

// Chat Tab
function ChatTab() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Xin chào! Tôi là trợ lý tài chính AI của bạn 👋\nBạn có thể hỏi tôi bất cứ điều gì về thu chi, ngân sách, hay giao dịch của bạn.",
      blocks: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    const loadHistory = async () => {
      const userId = getUserId();
      if (!userId) return;
      try {
        const res = await aiService.getHistory(userId);
        if (res?.success && res?.data?.messages?.length > 0) {
          setMessages(res.data.messages);
        }
      } catch {
        /* ignore */
      }
    };
    loadHistory();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (prompt) => {
    const msg = prompt || input.trim();
    if (!msg || loading) return;
    setIsTyping(false);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: msg, blocks: [] }]);
    setLoading(true);
    try {
      const userId = getUserId();
      const res = await aiService.chat(userId, msg);
      const reply = res?.data?.reply || "Không nhận được phản hồi.";
      const blocks = res?.data?.blocks || [];
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: reply, blocks },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Có lỗi xảy ra, vui lòng thử lại.",
          blocks: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3">
        {messages.map((m, i) => (
          <div key={i} style={{ animation: "fadeSlideDown 0.2s ease-out" }}>
            <div
              className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center shadow-sm overflow-hidden ${m.role === "assistant" ? "bg-gradient-to-br from-[#4F6EF7] to-[#7B95FF]" : "bg-gray-200"}`}
              >
                {m.role === "assistant" ? (
                  <BsRobot className="w-5 h-5 text-white" />
                ) : (
                  <img
                    src={
                      authService.getUser()?.avatar ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(authService.getUser()?.name || "U")}&background=4F6EF7&color=fff`
                    }
                    alt="avatar"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div
                className={`max-w-[75%] px-4 py-3 rounded-2xl text-[14px] leading-relaxed shadow-sm ${m.role === "user" ? "bg-[#4F6EF7] text-white rounded-tr-sm" : "bg-gray-50 text-gray-800 border border-gray-100 rounded-tl-sm"}`}
              >
                <MarkdownText text={m.text} />
              </div>
            </div>
            {m.role === "assistant" && m.blocks?.length > 0 && (
              <div className="mt-2 ml-12 flex flex-row flex-wrap gap-2">
                {m.blocks.map((block, j) => (
                  <BlockRenderer key={j} data={block} loading={false} />
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#4F6EF7] to-[#7B95FF] flex items-center justify-center shadow-sm">
              <BsRobot className="w-5 h-5 text-white" />
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="px-6 pb-5 pt-3 border-t border-gray-100 shrink-0">
        <div className="mb-3">
          {!(isTyping || loading) && (
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(prompt);
                    setTimeout(() => send(prompt), 100);
                  }}
                  className="text-[12px] px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex gap-2 items-end">
          <textarea
            rows={1}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setIsTyping(e.target.value.length > 0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Hỏi về chi tiêu, ngân sách, giao dịch..."
            className="flex-1 resize-none rounded-[14px] border border-gray-200 bg-gray-50 px-4 py-3 text-[14px] text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4F6EF7]/25 focus:bg-white transition-all"
            style={{ maxHeight: "120px" }}
          />
          <button
            onClick={send}
            disabled={!input.trim() || loading}
            className="w-11 h-11 rounded-full bg-[#4F6EF7] hover:bg-[#3d5ce5] disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shadow-[0_4px_12px_rgba(79,110,247,0.35)] hover:shadow-[0_6px_18px_rgba(79,110,247,0.45)] transition-all hover:-translate-y-[1px]"
          >
            <BsSend className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[11px] text-gray-400 mt-2 text-center">
          AI có thể đọc dữ liệu thực từ tài khoản của bạn
        </p>
      </div>
    </div>
  );
}

// Analyze Tab
function AnalyzeTab() {
  const [month, setMonth] = useState(THIS_MONTH);
  const [year, setYear] = useState(THIS_YEAR);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    setLoading(true);
    setResult(null);
    setError("");
    try {
      const userId = getUserId();
      const res = await aiService.analyze(userId, month, year);
      if (res.success) setResult(res.data);
      else setError("Phân tích thất bại, thử lại nhé!");
    } catch {
      setError("Không kết nối được AI service.");
    } finally {
      setLoading(false);
    }
  };

  // Extract numbers (VND format with dots as thousands separator) from summary text
  const extractNumbers = (text) => {
    if (!text || typeof text !== "string") return [];
    const matches = text.match(/\d{1,3}(?:\.\d{3})+/g) || [];
    return matches.map((m) => parseInt(m.replace(/\./g, ""), 10));
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-5 gap-5">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-[12px] px-4 py-2.5">
          <BsCalendar3 className="text-gray-400 w-4 h-4" />
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="bg-transparent text-[14px] text-gray-700 font-semibold outline-none cursor-pointer"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                Tháng {i + 1}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-[12px] px-4 py-2.5">
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="bg-transparent text-[14px] text-gray-700 font-semibold outline-none cursor-pointer"
          >
            {[2024, 2025, 2026].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={run}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white text-[14px] font-semibold shadow-[0_4px_12px_rgba(79,110,247,0.35)] hover:shadow-[0_6px_18px_rgba(79,110,247,0.45)] transition-all hover:-translate-y-[1px] cursor-pointer"
        >
          {loading ? (
            <BsArrowRepeat className="w-4 h-4 animate-spin" />
          ) : (
            <BsStars className="w-4 h-4" />
          )}
          {loading ? "Đang phân tích..." : "Phân tích ngay"}
        </button>
      </div>

      {!loading && !result && !error && (
        <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 gap-3 py-12">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center">
            <BsBarChartLine className="w-8 h-8 text-indigo-400" />
          </div>
          <p className="text-[15px] font-semibold text-gray-500">
            Chọn tháng và bấm phân tích
          </p>
          <p className="text-[13px] max-w-[280px]">
            AI sẽ đọc toàn bộ giao dịch của bạn và đưa ra nhận xét chi tiết
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-[14px] text-red-600 text-[14px]">
          {error}
        </div>
      )}

      {result && (
        <div
          className="flex flex-col gap-4"
          style={{ animation: "fadeSlideDown 0.3s ease-out" }}
        >
          {/* Summary Cards — extract VND numbers from summary text */}
          {(() => {
            const nums = extractNumbers(result.summary);
            return (
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                  <div className="flex items-center gap-2 mb-2">
                    <BsPiggyBank className="w-4 h-4 text-green-500" />
                    <span className="text-[11px] font-semibold text-green-600">
                      Tổng thu
                    </span>
                  </div>
                  <p className="text-[18px] font-bold text-green-600">
                    {nums[0] ? nums[0].toLocaleString("vi-VN") + "đ" : "-"}
                  </p>
                </div>
                <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                  <div className="flex items-center gap-2 mb-2">
                    <BsWallet className="w-4 h-4 text-red-500" />
                    <span className="text-[11px] font-semibold text-red-600">
                      Tổng chi
                    </span>
                  </div>
                  <p className="text-[18px] font-bold text-red-500">
                    {nums[1] ? nums[1].toLocaleString("vi-VN") + "đ" : "-"}
                  </p>
                </div>
                <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
                  <div className="flex items-center gap-2 mb-2">
                    <BsStars className="w-4 h-4 text-indigo-500" />
                    <span className="text-[11px] font-semibold text-indigo-600">
                      Số dư
                    </span>
                  </div>
                  <p className="text-[18px] font-bold text-indigo-600">
                    {nums[2] ? nums[2].toLocaleString("vi-VN") + "đ" : "-"}
                  </p>
                </div>
              </div>
            );
          })()}

          {/* AI Summary */}
          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl p-4 border border-indigo-100">
            <div className="flex items-center gap-2 mb-3">
              <BsStars className="w-4 h-4 text-indigo-500" />
              <span className="text-[13px] font-bold text-indigo-700">
                Nhận xét từ AI
              </span>
            </div>
            <p className="text-[13px] text-gray-700 leading-relaxed">
              {result.summary}
            </p>
          </div>

          {/* Highlights */}
          {Array.isArray(result.highlights) && result.highlights.length > 0 && (
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <BsLightbulb className="w-4 h-4 text-amber-500" />
                <span className="text-[13px] font-bold text-gray-700">
                  Điểm nổi bật
                </span>
              </div>
              <ul className="flex flex-col gap-2">
                {result.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-[12px] text-gray-600 leading-relaxed">
                      {h}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Suggestions */}
          {Array.isArray(result.suggestions) &&
            result.suggestions.length > 0 && (
              <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <BsCheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-[13px] font-bold text-gray-700">
                    Gợi ý cải thiện
                  </span>
                </div>
                <ul className="flex flex-col gap-2">
                  {result.suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <p className="text-[12px] text-gray-600 leading-relaxed">
                        {s}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </div>
      )}
    </div>
  );
}

// Predict Tab
function PredictTab() {
  const [months, setMonths] = useState(3);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const nextMonth = THIS_MONTH === 12 ? 1 : THIS_MONTH + 1;
  const nextYear = THIS_MONTH === 12 ? THIS_YEAR + 1 : THIS_YEAR;

  const run = async () => {
    setLoading(true);
    setResult(null);
    setError("");
    try {
      const userId = getUserId();
      const res = await aiService.predict(userId, months);
      if (res.success) setResult(res.data);
      else setError("Dự đoán thất bại, thử lại nhé!");
    } catch {
      setError("Không kết nối được AI service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-5 gap-5">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-[12px] px-4 py-2.5">
          <BsCalendar3 className="text-gray-400 w-4 h-4" />
          <span className="text-[13px] text-gray-500">Dựa trên</span>
          <select
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="bg-transparent text-[14px] text-gray-700 font-semibold outline-none cursor-pointer"
          >
            {[1, 2, 3, 6].map((m) => (
              <option key={m} value={m}>
                {m} tháng qua
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={run}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white text-[14px] font-semibold shadow-[0_4px_12px_rgba(79,110,247,0.35)] hover:shadow-[0_6px_18px_rgba(79,110,247,0.45)] transition-all hover:-translate-y-[1px] cursor-pointer"
        >
          {loading ? (
            <BsArrowRepeat className="w-4 h-4 animate-spin" />
          ) : (
            <BsGraphUpArrow className="w-4 h-4" />
          )}
          {loading
            ? "Đang dự đoán..."
            : `Dự đoán tháng ${nextMonth}/${nextYear}`}
        </button>
      </div>

      {!loading && !result && !error && (
        <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 gap-3 py-12">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center">
            <BsGraphUpArrow className="w-8 h-8 text-indigo-400" />
          </div>
          <p className="text-[15px] font-semibold text-gray-500">
            Dự báo tài chính tháng tới
          </p>
          <p className="text-[13px] max-w-[280px]">
            AI sẽ phân tích lịch sử chi tiêu và đưa ra con số dự báo chính xác
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-[14px] text-red-600 text-[14px]">
          {error}
        </div>
      )}

      {result && (
        <div
          className="flex flex-col gap-4"
          style={{ animation: "fadeSlideDown 0.3s ease-out" }}
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-[16px] p-5 border border-indigo-100">
              <p className="text-[12px] font-bold text-indigo-600 uppercase tracking-wide mb-2">
                Dự báo chi tiêu
              </p>
              <p className="text-[26px] font-bold text-gray-900">
                {formatVND(result.predicted_expense || 0)}
              </p>
            </div>
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-[16px] p-5 border border-indigo-100">
              <p className="text-[12px] font-bold text-indigo-600 uppercase tracking-wide mb-2">
                Dự báo thu nhập
              </p>
              <p className="text-[26px] font-bold text-gray-900">
                {formatVND(result.predicted_income || 0)}
              </p>
            </div>
          </div>
          {result.by_category?.length > 0 && (
            <div className="bg-white rounded-[16px] p-5 border border-gray-100 shadow-sm">
              <p className="text-[13px] font-bold text-gray-500 uppercase tracking-wide mb-4">
                📊 Dự báo theo danh mục
              </p>
              <div className="flex flex-col gap-3">
                {result.by_category.map((c, i) => {
                  const max = Math.max(
                    ...result.by_category.map((x) => x.predicted),
                  );
                  const pct = max > 0 ? (c.predicted / max) * 100 : 0;
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[14px] font-medium text-gray-700">
                          {c.category}
                        </span>
                        <span className="text-[14px] font-bold text-gray-900">
                          {formatVND(c.predicted)}
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-400 to-indigo-500 rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {result.note && (
            <div className="bg-blue-50 rounded-[14px] p-4 border border-blue-100">
              <p className="text-[13px] font-bold text-blue-600 mb-1">
                📝 Ghi chú từ AI
              </p>
              <p className="text-[14px] text-gray-700 leading-relaxed">
                {result.note}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CategorizeTab() {
  const [desc, setDesc] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const examples = [
    "Mua cà phê Highlands sáng nay",
    "Thanh toán hóa đơn điện tháng 4",
    "Đặt pizza giao về nhà",
    "Nạp tiền điện thoại Viettel",
    "Mua sách kỹ năng lập trình",
    "Gym tháng này",
  ];

  const run = async (text) => {
    const query = text || desc.trim();
    if (!query) return;
    setLoading(true);
    setResult(null);
    setError("");
    try {
      const res = await aiService.categorize(query);
      if (res.success) setResult(res.data);
      else setError("Phân loại thất bại!");
    } catch {
      setError("Không kết nối được AI service.");
    } finally {
      setLoading(false);
    }
  };

  const confidenceColor =
    result?.confidence >= 0.8
      ? "text-indigo-600 bg-indigo-50 border-indigo-200"
      : result?.confidence >= 0.5
        ? "text-indigo-600 bg-indigo-50 border-indigo-200"
        : "text-red-600 bg-red-50 border-red-200";

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-5 gap-5">
      <div>
        <label className="block text-[13px] font-bold text-gray-600 mb-2">
          Mô tả giao dịch
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && run()}
            placeholder="VD: Mua cà phê buổi sáng..."
            className="flex-1 border border-gray-200 bg-gray-50 rounded-[12px] px-4 py-3 text-[14px] text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/25 focus:bg-white transition-all"
          />
          <button
            onClick={() => run()}
            disabled={loading || !desc.trim()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white text-[14px] font-semibold shadow-[0_4px_12px_rgba(168,85,247,0.3)] transition-all hover:-translate-y-[1px] cursor-pointer"
          >
            {loading ? (
              <BsArrowRepeat className="w-4 h-4 animate-spin" />
            ) : (
              <BsTag className="w-4 h-4" />
            )}
            Phân loại
          </button>
        </div>
      </div>
      <div>
        <p className="text-[12px] font-bold text-gray-400 uppercase tracking-wide mb-2">
          Thử ngay với ví dụ
        </p>
        <div className="flex flex-wrap gap-2">
          {examples.map((ex) => (
            <button
              key={ex}
              onClick={() => {
                setDesc(ex);
                run(ex);
              }}
              className="px-3.5 py-1.5 rounded-full bg-gray-50 border border-gray-200 text-[13px] text-gray-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition-all cursor-pointer font-medium"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-[14px] text-red-600 text-[14px]">
          {error}
        </div>
      )}
      {result && (
        <div
          className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-[20px] p-6 border border-indigo-100 flex flex-col gap-4"
          style={{ animation: "fadeSlideDown 0.3s ease-out" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[12px] font-bold text-indigo-500 uppercase tracking-wide mb-1">
                Danh mục gợi ý
              </p>
              <p className="text-[24px] font-bold text-gray-900">
                {result.display_category}
              </p>
              <p className="text-[13px] text-gray-500 mt-0.5">
                Mã: {result.suggested_category}
              </p>
            </div>
            <span
              className={`px-3 py-1.5 rounded-full text-[13px] font-bold border ${confidenceColor}`}
            >
              {Math.round((result.confidence || 0) * 100)}% confident
            </span>
          </div>
          <div className="bg-white/60 rounded-[12px] p-3 border border-indigo-100/80">
            <div className="h-2 bg-indigo-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-400 to-indigo-500 rounded-full transition-all duration-700"
                style={{ width: `${(result.confidence || 0) * 100}%` }}
              />
            </div>
            <div className="flex justify-between mt-1.5">
              <span className="text-[11px] text-indigo-400">0%</span>
              <span className="text-[11px] text-indigo-400">100%</span>
            </div>
          </div>
        </div>
      )}
      {!loading && !result && !error && (
        <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 gap-3 py-8">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center">
            <BsTag className="w-8 h-8 text-indigo-400" />
          </div>
          <p className="text-[15px] font-semibold text-gray-500">
            Phân loại giao dịch tự động
          </p>
          <p className="text-[13px] max-w-[280px]">
            Nhập mô tả giao dịch và AI sẽ xác định đúng danh mục cho bạn
          </p>
        </div>
      )}
    </div>
  );
}

const AiAssistant = () => {
  const [activeTab, setActiveTab] = useState("chat");
  const tabIndex = TABS.findIndex((t) => t.key === activeTab);
  const activeTabDef = TABS.find((t) => t.key === activeTab);

  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#4F6EF7] to-[#7B95FF] flex items-center justify-center shadow-[0_4px_12px_rgba(79,110,247,0.3)]">
          <BsRobot className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-[22px] font-bold text-gray-900 tracking-tight">
            Trợ lý AI
          </h1>
          <p className="text-[13px] font-medium text-gray-400 mt-0.5">
            {activeTabDef?.desc}
          </p>
        </div>
      </div>
      <div className="flex-1 bg-white rounded-[20px] shadow-[0_2px_4px_rgba(0,0,0,0.04),_0_8px_28px_rgba(0,0,0,0.08)] border border-gray-100/60 flex flex-col overflow-hidden">
        <div className="flex border-b border-gray-100 shrink-0 relative px-1 pt-1.5">
          <div
            className="absolute bottom-0 h-[2.5px] rounded-full bg-[#4F6EF7] transition-all duration-300 ease-out"
            style={{
              width: `calc(${100 / TABS.length}% - 8px)`,
              left: `calc(${(tabIndex * 100) / TABS.length}% + 4px)`,
            }}
          />
          {TABS.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-[13px] font-semibold transition-all duration-200 cursor-pointer rounded-t-[10px] ${isActive ? "text-[#4F6EF7]" : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"}`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
        <div className="flex-1 overflow-hidden">
          {activeTab === "chat" && <ChatTab />}
          {activeTab === "analyze" && <AnalyzeTab />}
          {activeTab === "predict" && <PredictTab />}
          {activeTab === "categorize" && <CategorizeTab />}
        </div>
      </div>
    </div>
  );
};

export default AiAssistant;
