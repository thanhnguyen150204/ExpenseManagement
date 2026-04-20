export function TopTransactionsBlock({ data, loading }) {
  if (loading) return <div className="h-20 w-52 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="bg-white/80 border border-indigo-200 rounded-xl px-3 py-2 shadow-sm w-fit">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs">📋</span>
        <span className="text-[11px] font-semibold text-indigo-500">Top giao dịch</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {data.items?.slice(0, 5).map((item, i) => (
          <div
            key={i}
            className={`rounded-lg px-2.5 py-1.5 text-center ${
              item.type === "income"
                ? "bg-indigo-50 border border-indigo-200"
                : "bg-red-50 border border-red-200"
            }`}
          >
            <p className="text-[11px] font-bold text-gray-800 whitespace-nowrap">{item.amount}</p>
            <p className="text-[9px] text-gray-500">{item.category}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
