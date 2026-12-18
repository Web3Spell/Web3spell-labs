const attributionKey = 'w3s-growth-attribution'
const utmFields = ['utm_source', 'utm_medium', 'utm_campaign']

export function captureGrowthAttribution() {
  const search = new URLSearchParams(window.location.search)
  const fields = Object.fromEntries(utmFields.flatMap((key) => {
    const value = search.get(key)?.trim()
    return value ? [[key, value.slice(0, 120)]] : []
  }))

  try {
    if (Object.keys(fields).length) {
      sessionStorage.setItem(attributionKey, JSON.stringify(fields))
      return fields
    }

    const stored = JSON.parse(sessionStorage.getItem(attributionKey) || '{}')
    return Object.fromEntries(utmFields.flatMap((key) =>
      typeof stored[key] === 'string' ? [[key, stored[key].slice(0, 120)]] : []
    ))
  } catch {
    return fields
  }
}
