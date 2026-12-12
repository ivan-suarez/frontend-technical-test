import { useState } from 'react'
import { addToCart } from './catalogApi.js'

function OptionSelect({ name, label, options }) {
  return (
    <label>
      {label}
      <select name={name} defaultValue={options.length === 1 ? options[0].code : ''} required>
        <option value="" disabled>{options.length ? 'Selecciona una opción' : 'No disponible'}</option>
        {options.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
      </select>
    </label>
  )
}

export default function ProductActions({ product, onCartChange }) {
  const [status, setStatus] = useState('idle')
  const colors = product.options?.colors ?? []
  const storages = product.options?.storages ?? []

  async function submit(event) {
    event.preventDefault()
    if (status === 'pending') return

    const formData = new FormData(event.currentTarget)
    const color = colors.find(({ code }) => String(code) === formData.get('color'))
    const storage = storages.find(({ code }) => String(code) === formData.get('storage'))
    if (!color || !storage) return

    setStatus('pending')
    try {
      const count = await addToCart({
        id: product.id,
        colorCode: color.code,
        storageCode: storage.code,
      })
      onCartChange(count)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className="product-actions" onSubmit={submit}>
      <fieldset disabled={status === 'pending'}>
        <legend>Configura tu dispositivo</legend>
        <OptionSelect name="color" label="Color" options={colors} />
        <OptionSelect name="storage" label="Almacenamiento" options={storages} />
        <button type="submit" disabled={!colors.length || !storages.length}>
          {status === 'pending' ? 'Añadiendo…' : 'Añadir a la cesta'}
        </button>
      </fieldset>
      {status === 'success' && <p role="status">Producto añadido a la cesta.</p>}
      {status === 'error' && <p role="alert">No se pudo añadir el producto a la cesta.</p>}
    </form>
  )
}
