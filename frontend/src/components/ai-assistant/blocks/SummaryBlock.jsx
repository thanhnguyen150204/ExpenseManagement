export function SummaryBlock({ data, loading }) {
  if (loading) return <div className="h-20 w-52 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="bg-white/80 border border-blue-200 rounded-xl px-3 py-2 shadow-sm w-fit">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs">📊</span>
        <span className="text-[11px] font-semibold text-blue-500">Tổng quan</span>
      </div>
      <div className="flex gap-2">
        {data.income && (
          <div className="bg-indigo-50 rounded-lg px-2.5 py-1.5 border border-indigo-200">
            <p className="text-[10px] text-indigo-600 font-medium">Thu</p>
            <p className="text-[12px] font-bold text-indigo-700">{data.income}</p>
          </div>
        )}
        {data.expense && (
          <div className="bg-red-50 rounded-lg px-2.5 py-1.5 border border-red-200">
            <p className="text-[10px] text-red-600 font-medium">Chi</p>
            <p className="text-[12px] font-bold text-red-700">{data.expense}</p>
          </div>
        )}
        {data.balance && (
          <div className="bg-blue-50 rounded-lg px-2.5 py-1.5 border border-blue-200">
            <p className="text-[10px] text-blue-600 font-medium">Dư</p>
            <p className="text-[12px] font-bold text-blue-700">{data.balance}</p>
          </div>
        )}
      </div>
    </div>
  );
}