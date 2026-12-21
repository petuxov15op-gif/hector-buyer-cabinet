import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getOffer, filterItems, order, money } from '../src/order.ts'

test('Заявка и расчёт каждой строки совпадают с исходными данными', () => {
  const offer = getOffer(2)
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
  const received = getOffer(0)
  assert.equal(received.total, null)
  assert.equal(received.hasInvoice, false)
  assert.equal(received.pending, 10)
  const matching = getOffer(1)
  assert.equal(matching.count, 7)
  assert.equal(matching.hasInvoice, false)
  assert.equal(
    matching.total,
    order.items.slice(0, 7).reduce((sum, i) => sum + i.lineTotalKopecks, 0),
  )
  assert.equal(filterItems(matching.items, 'all', 'DEMO-009').length, 0)
})

test('Согласование не меняет счёт, подбор десятой строки или оплату', () => {
  assert.deepEqual(getOffer(2), getOffer(3))
  assert.equal(getOffer(3).hasInvoice, true)
  assert.equal(order.paymentStatus, 'unpaid')
  assert.equal(order.invoice.isTraining, true)
  const file = readFileSync(new URL('../public' + order.invoice.url, import.meta.url))
  assert.equal(file.subarray(0, 5).toString(), '%PDF-')
})

test('Поиск по двум названиям и артикулу сохраняет связь с запросом', () => {
  const { items } = getOffer(2)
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
