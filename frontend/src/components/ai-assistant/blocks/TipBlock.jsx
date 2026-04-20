export function TipBlock({ data, loading }) {
  if (loading) return <div className="h-20 w-52 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="bg-white/80 border border-indigo-200 rounded-xl px-3 py-2 shadow-sm w-fit">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs">💡</span>
        <span className="text-[11px] font-semibold text-indigo-600">{data.header || "Gợi ý"}</span>
      </div>
      <div className="flex flex-col gap-1.5">
        {data.tips?.slice(0, 3).map((tip, i) => (
          <div key={i} className="flex items-start gap-2">
            <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-600 text-[9px] font-bold flex items-center justify-center shrink-0">
              {i + 1}
            </span>
            <span className="text-[10px] text-gray-700 leading-relaxed">{tip}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
