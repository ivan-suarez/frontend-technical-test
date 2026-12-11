import { useEffect, useState } from 'react'
import './App.css'

const catalogUrl = 'https://itx-frontend-test.onrender.com/api/product'

function ProductCard({ product }) {
  const { brand, model, imgUrl, price } = product

  return (
    <li className="product-card">
      <img src={imgUrl} alt={`${brand} ${model}`} loading="lazy" />
      <div className="product-info">
        <p className="product-brand">{brand}</p>
        <h2>{model}</h2>
        <p className="product-price">{price.trim() || 'Precio no disponible'}</p>
      </div>
    </li>
  )
}

export default function App() {
  const [query, setQuery] = useState('')
  const [catalog, setCatalog] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadCatalog() {
      try {
        const response = await fetch(catalogUrl, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]),
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)

        const products = await response.json()
        if (!Array.isArray(products)) throw new Error('Invalid catalog response')
        if (!controller.signal.aborted) setCatalog({ status: 'ready', products })
      } catch {
        if (!controller.signal.aborted) setCatalog({ status: 'error' })
      }
    }

    loadCatalog()
    return () => controller.abort()
  }, [attempt])

  const search = query.trim().toLowerCase()
  const products = catalog.products?.filter(({ brand, model }) =>
    `${brand} ${model}`.toLowerCase().includes(search),
  )

  function retry() {
    setCatalog({ status: 'loading' })
    setAttempt((previous) => previous + 1)
  }

  return (
    <>
      <header className="site-header">
        <div className="page-width">
          <a href="/">Catálogo móvil</a>
        </div>
      </header>

      <main className="page-width catalog">
        <div className="catalog-heading">
          <h1>Dispositivos móviles</h1>
          <label className="catalog-search">
            Buscar por marca o modelo
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
        </div>

        {catalog.status === 'loading' && <p role="status">Cargando catálogo…</p>}
        {catalog.status === 'error' && (
          <div className="catalog-error">
            <p role="alert">No se pudo cargar el catálogo.</p>
            <button type="button" onClick={retry}>Volver a intentar</button>
          </div>
        )}
        {products && (
          <>
            <p className="result-count" role="status">
              {products.length === 1 ? '1 producto' : `${products.length} productos`}
            </p>
            {products.length ? (
              <ul className="product-grid">
                {products.map((product) => <ProductCard key={product.id} product={product} />)}
              </ul>
            ) : (
              <p>{search ? 'No hay productos que coincidan con tu búsqueda.' : 'El catálogo está vacío.'}</p>
            )}
          </>
        )}
      </main>
    </>
  )
}
