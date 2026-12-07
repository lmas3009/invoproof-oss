export function currencySymbol(currency: string): string {
  return currency === 'INR' ? '₹' : '$'
}

export function formatMoney(amount: number, currency: string): string {
  return `${currencySymbol(currency)}${Number(amount).toFixed(2)}`
}
