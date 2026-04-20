export function HighlightBlock({ data, loading }) {
  if (loading) return <div className="h-20 w-52 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="bg-white/80 border border-red-200 rounded-xl px-3 py-2 shadow-sm w-fit">
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-xs">🏆</span>
        <span className="text-[11px] font-semibold text-red-500">
          {data.label || "Khoản chi lớn nhất"}
        </span>
        {data.percentOfAvg && (
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-100 text-red-500 font-semibold">
            {data.percentOfAvg}%
          </span>
        )}
      </div>
      <p className="text-[15px] font-bold text-gray-900">{data.amount}</p>
      <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-500">
        {data.date && <span>📅 {data.date}</span>}
        {data.category && (
          <span className="px-1.5 py-0.5 bg-red-50 text-red-600 rounded-full">
            {data.category}
          </span>
        )}
      </div>
      {data.percentOfAvg && (
        <div className="mt-2">
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-400 to-orange-400 rounded-full"
              style={{ width: `${Math.min(data.percentOfAvg, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
