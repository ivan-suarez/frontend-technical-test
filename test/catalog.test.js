import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getCatalog, getProduct, addToCart } from '../src/catalogApi.js'
import { readCartCount, saveCartCount } from '../src/cartStorage.js'
import { filterProducts } from '../src/filterProducts.js'

const acer = { id: 'one', brand: 'Acer', model: 'Iconia Talk S', price: '', imgUrl: '/one.jpg' }
const samsung = { ...acer, id: 'two', brand: 'Samsung', model: 'Galaxy' }

function mockStorage(t) {
  const entries = new Map()
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => entries.get(key) ?? null,
      setItem: (key, value) => entries.set(key, value),
    },
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
}

test('search filters by brand or model and restores all results when cleared', () => {
  const products = [acer, samsung]
  assert.deepEqual(filterProducts(products, ' ACER '), [acer])
  assert.deepEqual(filterProducts(products, 'talk s'), [acer])
  assert.deepEqual(filterProducts(products, 'galaxy'), [samsung])
  assert.deepEqual(filterProducts(products, 'missing'), [])
  assert.deepEqual(filterProducts(products, ''), products)
})

test('catalog and product use separate entries that expire after one hour', async (t) => {
  mockStorage(t)
  let now = 1000
  t.mock.method(Date, 'now', () => now)
  const fetch = t.mock.method(globalThis, 'fetch', async (url) =>
    Response.json(url.endsWith('/one') ? acer : [acer, samsung]),
  )
  const { signal } = new AbortController()

  assert.deepEqual(await getCatalog(signal), [acer, samsung])
  assert.deepEqual(await getProduct('one', signal), acer)
  now += 3_599_999
  await getCatalog(signal)
  await getProduct('one', signal)
  assert.equal(fetch.mock.callCount(), 2)

  now++
  await getCatalog(signal)
  await getProduct('one', signal)
  assert.equal(fetch.mock.callCount(), 4)
})

test('invalid catalog responses can be retried', async (t) => {
  mockStorage(t)
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json([acer]))
  fetch.mock.mockImplementationOnce(async () => Response.json({}))
  const { signal } = new AbortController()
  await assert.rejects(getCatalog(signal), /Invalid product response/)
  assert.deepEqual(await getCatalog(signal), [acer])
  assert.equal(fetch.mock.callCount(), 2)
})

test('cart submits the selected codes and persists the server count', async (t) => {
  mockStorage(t)
  const selection = { id: 'one', colorCode: 1000, storageCode: 2001 }
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ count: 2 }))

  assert.equal(readCartCount(), 0)
  saveCartCount(await addToCart(selection))
  const [url, options] = fetch.mock.calls[0].arguments
  assert.ok(url.endsWith('/api/cart'))
  assert.equal(options.method, 'POST')
  assert.deepEqual(JSON.parse(options.body), selection)
  assert.equal(readCartCount(), 2)
})
