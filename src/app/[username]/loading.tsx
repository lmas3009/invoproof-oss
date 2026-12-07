export default function PublicProfileLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse">
        <div className="mb-10 space-y-3">
          <div className="h-9 bg-gray-200 rounded w-56" />
          <div className="h-5 bg-gray-100 rounded w-40" />
          <div className="h-4 bg-gray-100 rounded w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-3 gap-4 mb-10">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 text-center">
              <div className="h-9 bg-gray-200 rounded w-10 mx-auto mb-2" />
              <div className="h-4 bg-gray-100 rounded w-28 mx-auto" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
              <div className="flex items-start justify-between">
                <div className="h-6 bg-gray-200 rounded-full w-28" />
                <div className="h-4 bg-gray-100 rounded w-20" />
              </div>
              <div className="h-4 bg-gray-100 rounded w-full" />
              <div className="h-4 bg-gray-100 rounded w-5/6" />
              <div className="h-16 bg-gray-50 rounded-lg" />
              <div className="h-3 bg-gray-100 rounded w-32" />
              <div className="h-5 bg-emerald-50 rounded-full w-44" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
