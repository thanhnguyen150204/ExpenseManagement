export function BudgetStatusBlock({ data, loading }) {
  if (loading) return <div className="h-20 w-52 bg-gray-100 rounded-xl animate-pulse" />;

  const getStatusColor = (status) => {
    if (status === "exceeded") return "bg-red-500";
    if (status === "warning") return "bg-amber-400";
    return "bg-green-500";
  };

  return (
    <div className="bg-white/80 border border-indigo-200 rounded-xl px-3 py-2 shadow-sm w-fit">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs">💸</span>
        <span className="text-[11px] font-semibold text-indigo-500">Ngân sách</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {data.items?.slice(0, 4).map((item, i) => (
          <div key={i} className="bg-indigo-50 rounded-lg px-2.5 py-1.5 border border-indigo-200 min-w-[90px]">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[9px] text-gray-600 truncate max-w-[50px]">{item.category}</span>
              <span className={`text-[9px] px-1.5 py-0.5 rounded text-white ${getStatusColor(item.status)}`}>
                {item.percent}%
              </span>
            </div>
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full ${getStatusColor(item.status)} rounded-full`}
                style={{ width: `${Math.min(item.percent, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
