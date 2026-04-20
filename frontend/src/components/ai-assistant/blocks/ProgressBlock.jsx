export function ProgressBlock({ data, loading }) {
  if (loading) return <div className="h-20 w-52 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="bg-white/80 border border-indigo-200 rounded-xl px-3 py-2 shadow-sm w-fit">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-xs">🎯</span>
          <span className="text-[11px] font-semibold text-indigo-500">Tiến độ</span>
        </div>
        <span className="text-[11px] font-bold text-indigo-600">
          {data.percent}%
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-400 to-indigo-500 rounded-full"
          style={{ width: `${data.percent}%` }}
        />
      </div>
    </div>
  );
}
