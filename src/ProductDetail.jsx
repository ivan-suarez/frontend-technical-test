import { useEffect, useState } from 'react'
import { catalogUrl } from './catalogApi.js'
import ProductActions from './ProductActions.jsx'
import PageLink from './PageLink.jsx'

function formatValue(value, unit = '') {
  const parts = Array.isArray(value) ? value : [value]
  const text = parts.map((part) => String(part ?? '').trim()).filter(Boolean).join(', ')
  return text ? text + unit : 'No disponible'
}

export default function ProductDetail({ id, navigate, onCartChange }) {
  const [detail, setDetail] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDetail() {
      try {
        const response = await fetch(`${catalogUrl}/${encodeURIComponent(decodeURIComponent(id))}`, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]),
        })
        if (response.status === 404) {
          if (!controller.signal.aborted) setDetail({ status: 'missing' })
          return
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`)

        const product = await response.json()
        if (!product?.id || !product.model) throw new Error('Invalid product response')
        if (!controller.signal.aborted) setDetail({ status: 'ready', product })
      } catch {
        if (!controller.signal.aborted) setDetail({ status: 'error' })
      }
    }

    loadDetail()
    return () => controller.abort()
  }, [id, attempt])

  function retry() {
    setDetail({ status: 'loading' })
    setAttempt((previous) => previous + 1)
  }

  const product = detail.product

  return (
    <main className="page-width catalog">
      <nav className="breadcrumbs" aria-label="Migas de pan">
        <PageLink href="/" navigate={navigate}>Dispositivos móviles</PageLink>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{product?.model ?? 'Ficha de producto'}</span>
      </nav>

      {detail.status === 'loading' && <p role="status">Cargando producto…</p>}
      {detail.status === 'missing' && <h1>Producto no encontrado</h1>}
      {detail.status === 'error' && (
        <div className="catalog-error">
          <p role="alert">No se pudo cargar el producto.</p>
          <button type="button" onClick={retry}>Volver a intentar</button>
        </div>
      )}
      {product && <ProductSpecifications product={product} onCartChange={onCartChange} />}
      <div className="detail-back">
        <PageLink href="/" navigate={navigate}>Volver al catálogo</PageLink>
      </div>
    </main>
  )
}

function ProductSpecifications({ product, onCartChange }) {
  const specifications = [
    ['Marca', product.brand],
    ['Modelo', product.model],
    ['Precio', product.price],
    ['CPU', product.cpu],
    ['RAM', product.ram],
    ['Sistema operativo', product.os],
    ['Resolución de pantalla', product.displaySize],
    ['Batería', product.battery],
    ['Cámara principal', product.primaryCamera],
    ['Cámara frontal', product.secondaryCmera],
    ['Dimensiones', product.dimentions],
    ['Peso', product.weight, ' g'],
  ]

  return (
    <div className="product-detail">
      <div className="detail-photo">
        <img src={product.imgUrl} alt={`${product.brand} ${product.model}`} />
      </div>
      <section>
        <h1>{product.brand} {product.model}</h1>
        <dl className="detail-specs">
          {specifications.map(([label, value, unit]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{formatValue(value, unit)}</dd>
            </div>
          ))}
        </dl>
        <ProductActions product={product} onCartChange={onCartChange} />
      </section>
    </div>
  )
}
