export default function ReviewTokenLoading() {
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-xl mx-auto space-y-4 animate-pulse">
        <div className="space-y-2 mb-6">
          <div className="h-7 bg-gray-200 rounded w-64" />
          <div className="h-4 bg-gray-100 rounded w-80" />
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
          <div className="space-y-2">
            <div className="h-4 bg-gray-100 rounded w-24" />
            <div className="flex gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-8 w-8 bg-gray-200 rounded" />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-100 rounded w-40" />
            <div className="h-20 bg-gray-100 rounded-lg" />
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-100 rounded w-56" />
            <div className="h-20 bg-gray-100 rounded-lg" />
          </div>
          <div className="h-11 bg-brand-light rounded-xl" />
        </div>
      </div>
    </div>
  )
}
