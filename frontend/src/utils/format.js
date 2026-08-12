export function formatPKR(amount) {
  if (amount === null || amount === undefined) return ''
  return 'Rs ' + Number(amount).toLocaleString('en-PK', { maximumFractionDigits: 0 })
}

export function discountPercent(price, oldPrice) {
  if (!oldPrice || oldPrice <= price) return 0
  return Math.round(((oldPrice - price) / oldPrice) * 100)
}
