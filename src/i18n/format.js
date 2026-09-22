export function formatDistance(meters, lang = 'en') {
  if (meters < 1000) {
    return lang === 'si' ? `මී. ${Math.round(meters)}` : `${Math.round(meters)} m`
  }
  const km = (meters / 1000).toFixed(1)
  return lang === 'si' ? `කි.මී. ${km}` : `${km} km`
}

export function formatCurrency(amount, lang = 'en') {
  const prefix = lang === 'si' ? 'රු.' : 'Rs.'
  return `${prefix} ${Math.round(amount)}`
}
