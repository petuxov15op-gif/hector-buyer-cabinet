import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getOffer, filterItems, keepUnits, order, money } from '../src/order.ts'

test('Заявка и расчёт каждой строки совпадают с исходными данными', () => {
  const offer = getOffer('review')
  assert.deepEqual(offer.items, order.items)
  assert.equal(offer.count, 9)
  assert.equal(offer.pending, 1)
  assert.equal(offer.items.length, order.totalCount)
  assert.equal(offer.count, order.processedCount)
  for (const item of offer.items) {
    if (item.status === 'pending') {
      for (const key of [
        'unitPriceKopecks',
        'lineTotalKopecks',
        'supplierName',
        'supplierSku',
        'shippingEta',
      ])
        assert.equal(item[key], null)
    } else {
      assert.ok(Number.isSafeInteger(item.unitPriceKopecks))
      assert.equal(item.quantity * item.unitPriceKopecks, item.lineTotalKopecks)
    }
  }
  assert.equal(offer.total, 13178600)
  assert.equal(offer.total, order.totalKopecks)
  assert.equal(money(offer.total).replaceAll(/\s/g, ''), '131786₽')
})

test('До согласования скрыты счёт и ещё не подобранные предложения', () => {
  const received = getOffer('received')
  assert.equal(received.total, null)
  assert.equal(received.hasInvoice, false)
  assert.equal(received.pending, 10)
  const matching = getOffer('matching')
  assert.equal(matching.count, 7)
  assert.equal(matching.hasInvoice, false)
  assert.equal(
    matching.total,
    matching.matched.reduce((sum, i) => sum + i.lineTotalKopecks, 0),
  )
  assert.equal(filterItems(matching.items, 'all', 'DEMO-009').length, 0)
})

test('Согласование не меняет счёт, подбор десятой строки или оплату', () => {
  assert.deepEqual(getOffer('accepted'), { ...getOffer('review'), stage: 'accepted' })
  assert.equal(getOffer('accepted').hasInvoice, true)
  assert.equal(order.paymentStatus, 'unpaid')
  assert.equal(order.invoice.isTraining, true)
  const file = readFileSync(new URL('../public' + order.invoice.url, import.meta.url))
  assert.equal(file.subarray(0, 5).toString(), '%PDF-')
})

test('Поиск по двум названиям и артикулу сохраняет связь с запросом', () => {
  const { items } = getOffer('review')
  for (const value of ['  sinikon ', 'DEMO-001', 'Ду110, 3 м'])
    assert.deepEqual(
      filterItems(items, 'matched', value).map((i) => i.id),
      [1],
    )
  assert.deepEqual(
    filterItems(items, 'pending', 'тройник').map((i) => i.id),
    [10],
  )
  assert.deepEqual(filterItems(items, 'matched', 'Несуществующий артикул'), [])
})

test('Перестановка строк не меняет состав раннего предложения', () => {
  const reversed = [...order.items].reverse()
  const offer = getOffer('matching', reversed)
  assert.deepEqual(
    offer.matched.map((i) => i.id),
    [7, 6, 5, 4, 3, 2, 1],
  )
  assert.equal(offer.total, 6584400)
  assert.equal(getOffer('review', reversed).total, order.totalKopecks)
  assert.deepEqual(
    offer.items.map((i) => i.id),
    reversed.map((i) => i.id),
  )
})

test('Пробелы и варианты дефиса не мешают поиску, фильтры работают совместно', () => {
  const { items } = getOffer('review')
  for (const q of ['DN110', 'dn 110', 'DN-110', 'DN 110']) {
    assert.equal(filterItems(items, 'all', q).length, 8)
  }
  for (const q of ['DEMO001', 'demo 001', 'DEMO–001', 'demo‑001']) {
    assert.deepEqual(
      filterItems(items, 'matched', q).map((i) => i.id),
      [1],
    )
    assert.equal(filterItems(items, 'pending', q).length, 0)
  }
  assert.deepEqual(
    filterItems(items, 'pending', 'DN 160 / 110').map((i) => i.id),
    [10],
  )
})

test('Нулевая цена отличается от неизвестной, копейки не теряются', () => {
  const row = { ...order.items[0], quantity: 3, unitPriceKopecks: 7 }
  assert.equal(getOffer('matching', [row]).total, 21)
  assert.equal(getOffer('matching', [{ ...row, unitPriceKopecks: 0 }]).total, 0)
  assert.throws(() => getOffer('matching', [{ ...row, unitPriceKopecks: null }]), /Нет цены/)
  assert.equal(getOffer('matching', []).total, null)
})

test('Единицы длины не отрываются от чисел', () => {
  assert.equal(keepUnits('3 м, 3000 мм'), '3\u00a0м, 3000\u00a0мм')
})
