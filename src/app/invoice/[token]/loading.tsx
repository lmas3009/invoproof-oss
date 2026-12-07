export default function InvoiceTokenLoading() {
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-4 animate-pulse">
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="h-6 bg-gray-200 rounded w-40" />
              <div className="h-4 bg-gray-100 rounded w-28" />
            </div>
            <div className="h-4 bg-gray-100 rounded w-20" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="h-3 bg-gray-100 rounded w-16" />
              <div className="h-5 bg-gray-200 rounded w-32" />
              <div className="h-4 bg-gray-100 rounded w-44" />
            </div>
            <div className="text-right space-y-2">
              <div className="h-3 bg-gray-100 rounded w-16" />
              <div className="h-8 bg-gray-200 rounded w-24" />
            </div>
          </div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-4 py-2 border-b border-gray-50">
              <div className="h-4 bg-gray-100 rounded flex-1" />
              <div className="h-4 bg-gray-100 rounded w-8" />
              <div className="h-4 bg-gray-100 rounded w-16" />
              <div className="h-4 bg-gray-200 rounded w-16" />
            </div>
          ))}
        </div>
        <div className="h-10 bg-gray-200 rounded-lg" />
        <div className="h-14 bg-brand-light rounded-xl" />
      </div>
    </div>
  )
}
