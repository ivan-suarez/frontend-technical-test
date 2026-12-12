const apiUrl = 'https://itx-frontend-test.onrender.com/api'

const catalogUrl = `${apiUrl}/product`

const cacheLifetime = 60 * 60 * 1000

function readCache(key, isValid) {
  try {
    const entry = JSON.parse(localStorage.getItem(key))
    if (Number.isFinite(entry?.expiresAt) && entry.expiresAt > Date.now() && isValid(entry.data)) {
      return entry.data
    }
  } catch {
    // Invalid or unavailable storage falls back to the API.
  }
}

function writeCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ data, expiresAt: Date.now() + cacheLifetime }))
  } catch {
    // The response can still be displayed if storage is unavailable or full.
  }
}

async function getCached(url, isValid, signal) {
  signal.throwIfAborted()
  const key = `mobile-catalog.cache:${url}`
  const cached = readCache(key, isValid)
  if (cached !== undefined) return cached

  const requestSignal = AbortSignal.any([signal, AbortSignal.timeout(20_000)])
  const response = await fetch(url, { signal: requestSignal, cache: 'no-store' })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const data = await response.json()
  requestSignal.throwIfAborted()
  if (!isValid(data)) throw new Error('Invalid product response')

  writeCache(key, data)
  return data
}

function isProduct(product) {
  return typeof product?.id === 'string' &&
    typeof product.brand === 'string' &&
    typeof product.model === 'string' &&
    typeof product.price === 'string' &&
    typeof product.imgUrl === 'string'
}

export async function getCatalog(signal) {
  const products = await getCached(catalogUrl, (data) => Array.isArray(data) && data.every(isProduct), signal)
  if (products === null) throw new Error('Catalog not found')
  return products
}

export function getProduct(id, signal) {
  const productId = decodeURIComponent(id)
  const url = `${catalogUrl}/${encodeURIComponent(productId)}`
  return getCached(url, (product) => isProduct(product) && product.id === productId, signal)
}

export async function addToCart(selection) {
  const response = await fetch(`${apiUrl}/cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(selection),
    signal: AbortSignal.timeout(20_000),
  })

  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const result = await response.json()
  if (!Number.isSafeInteger(result?.count) || result.count < 0) {
    throw new Error('Invalid cart count')
  }
  return result.count
}
