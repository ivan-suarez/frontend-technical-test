const apiUrl = 'https://itx-frontend-test.onrender.com/api'

export const catalogUrl = `${apiUrl}/product`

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
