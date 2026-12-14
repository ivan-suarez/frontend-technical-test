export function filterProducts(products, query) {
  const search = query.trim().toLowerCase()
  return products.filter(({ brand, model }) =>
    `${brand} ${model}`.toLowerCase().includes(search),
  )
}
