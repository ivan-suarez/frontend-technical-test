import { useEffect, useState } from 'react'
import ProductDetail from './ProductDetail.jsx'
import './App.css'

import { catalogUrl } from './catalogApi.js'
import PageLink from './PageLink.jsx'

function ProductCard({ product, navigate }) {
  const { brand, model, imgUrl, price } = product

  return (
    <li className="product-card">
      <PageLink href={`/product/${encodeURIComponent(product.id)}`} navigate={navigate}>
        <img src={imgUrl} alt={`${brand} ${model}`} loading="lazy" />
        <div className="product-info">
          <p className="product-brand">{brand}</p>
          <h2>{model}</h2>
          <p className="product-price">{price.trim() || 'Precio no disponible'}</p>
        </div>
      </PageLink>
    </li>
  )
}

function Catalog({ navigate }) {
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
              {products.map((product) => <ProductCard key={product.id} product={product} navigate={navigate} />)}
            </ul>
          ) : (
            <p>{search ? 'No hay productos que coincidan con tu búsqueda.' : 'El catálogo está vacío.'}</p>
          )}
        </>
      )}
    </main>
  )
}

const cartCountKey = 'mobile-catalog.cart-count'

function readCartCount() {
  try {
    const count = Number(localStorage.getItem(cartCountKey))
    return Number.isSafeInteger(count) && count >= 0 ? count : 0
  } catch {
    return 0
  }
}

export default function App() {
  const [cartCount, setCartCount] = useState(readCartCount)

  function updateCartCount(count) {
    setCartCount(count)
    try {
      localStorage.setItem(cartCountKey, String(count))
    } catch {
      // Keep the count in memory if browser storage is unavailable.
    }
  }

  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  function navigate(href) {
    if (path === href) return
    window.history.pushState(null, '', href)
    setPath(href)
    window.scrollTo(0, 0)
  }

  const product = path.match(/^\/product\/([^/]+)\/?$/)

  return (
    <>
      <header className="site-header">
        <div className="page-width header-content">
          <PageLink href="/" navigate={navigate}>Catálogo móvil</PageLink>
          <span role="status">Cesta ({cartCount})</span>
        </div>
      </header>
      {product ? (
        <ProductDetail key={product[1]} id={product[1]} navigate={navigate} onCartChange={updateCartCount} />
      ) : path === '/' ? (
        <Catalog navigate={navigate} />
      ) : (
        <main className="page-width catalog">
          <h1>Página no encontrada</h1>
          <PageLink href="/" navigate={navigate}>Volver al catálogo</PageLink>
        </main>
      )}
    </>
  )
}
