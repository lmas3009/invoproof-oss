import { getSettings } from '@/lib/data'
import { SettingsForm } from '@/components/SettingsForm'

export const metadata = { title: 'Settings' }

export default function SettingsPage() {
  const settings = getSettings()

  return (
    <div className="p-4 sm:p-8 max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1 text-sm">Your details and defaults for new invoices.</p>
      </div>
      <SettingsForm initial={settings} />
      <p className="text-xs text-gray-400">
        All data is stored locally in <code className="bg-gray-100 px-1 rounded">data/invoproof.db</code>. Copy that file to back it up.
      </p>
    </div>
  )
}
