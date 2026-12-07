export default function DashboardLoading() {
  return (
    <div className="p-4 sm:p-8 max-w-5xl animate-pulse">
      <div className="flex items-start justify-between mb-8">
        <div className="space-y-2">
          <div className="h-7 bg-gray-200 rounded w-56" />
          <div className="h-4 bg-gray-100 rounded w-72" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 bg-gray-200 rounded-lg" />
          <div className="h-9 w-28 bg-gray-100 rounded-lg" />
          <div className="h-9 w-36 bg-gray-100 rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="h-4 bg-gray-100 rounded w-24 mb-3" />
            <div className="h-9 bg-gray-200 rounded w-12" />
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="h-4 bg-gray-100 rounded w-32" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-6 px-6 py-4 border-b border-gray-50">
            <div className="h-4 bg-gray-200 rounded w-28" />
            <div className="h-4 bg-gray-100 rounded w-36" />
            <div className="h-5 bg-gray-100 rounded-full w-20" />
            <div className="h-4 bg-gray-200 rounded w-16 ml-auto" />
          </div>
        ))}
      </div>
    </div>
  )
}
