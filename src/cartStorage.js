const cartCountKey = 'mobile-catalog.cart-count'

export function readCartCount() {
  try {
    const count = Number(localStorage.getItem(cartCountKey))
    return Number.isSafeInteger(count) && count >= 0 ? count : 0
  } catch {
    return 0
  }
}

export function saveCartCount(count) {
  try {
    localStorage.setItem(cartCountKey, String(count))
  } catch {
    // Keep the count in memory if browser storage is unavailable.
  }
}
