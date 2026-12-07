export default function ClientsLoading() {
  return (
    <div className="p-4 sm:p-8 max-w-4xl animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div className="h-7 bg-gray-200 rounded w-24" />
        <div className="h-9 w-28 bg-gray-200 rounded-lg" />
      </div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex gap-8 px-6 py-3 border-b border-gray-100 bg-gray-50">
          {['w-16', 'w-28', 'w-20'].map((w, i) => (
            <div key={i} className={`h-3 bg-gray-200 rounded ${w}`} />
          ))}
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-8 px-6 py-4 border-b border-gray-50">
            <div className="h-4 bg-gray-200 rounded w-32" />
            <div className="h-4 bg-gray-100 rounded w-44" />
            <div className="h-4 bg-gray-100 rounded w-28" />
          </div>
        ))}
      </div>
    </div>
  )
}
