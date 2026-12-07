export default function InvoiceDetailLoading() {
  return (
    <div className="p-4 sm:p-8 max-w-4xl animate-pulse">
      <div className="h-4 bg-gray-100 rounded w-20 mb-6" />
      <div className="flex items-start justify-between mb-8">
        <div className="space-y-2">
          <div className="h-7 bg-gray-200 rounded w-44" />
          <div className="h-4 bg-gray-100 rounded w-32" />
        </div>
        <div className="flex gap-3">
          <div className="h-9 w-28 bg-gray-100 rounded-lg" />
          <div className="h-9 w-28 bg-gray-200 rounded-lg" />
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="h-4 bg-gray-100 rounded w-28 mb-5" />
        <div className="flex gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-gray-200" />
              <div className="h-3 bg-gray-100 rounded w-12" />
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex gap-8 mb-6">
          <div className="space-y-1">
            <div className="h-3 bg-gray-100 rounded w-16" />
            <div className="h-4 bg-gray-200 rounded w-24" />
          </div>
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-4 py-3 border-b border-gray-50">
            <div className="h-4 bg-gray-100 rounded flex-1" />
            <div className="h-4 bg-gray-100 rounded w-8" />
            <div className="h-4 bg-gray-100 rounded w-16" />
            <div className="h-4 bg-gray-200 rounded w-16" />
          </div>
        ))}
      </div>
    </div>
  )
}
