import { listClients, getSettings, nextInvoiceNumber } from '@/lib/data'
import { NewInvoiceForm } from '@/components/NewInvoiceForm'

export const metadata = { title: 'New invoice' }

export default function NewInvoicePage() {
  const clients = listClients()
  const settings = getSettings()

  return (
    <NewInvoiceForm
      clients={clients}
      defaultInvoiceNumber={nextInvoiceNumber()}
      defaultCurrency={settings.default_currency}
      defaultTemplate={settings.default_template}
      defaultTaxRate={settings.default_tax_rate}
    />
  )
}
