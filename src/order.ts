import data from './order.json' with { type: 'json' }

export const order = data
export type Item = (typeof data.items)[number]
export const stages = ['Заявка принята', 'Подбор товаров', 'Согласование', 'Согласовано'] as const
export type Stage = 0 | 1 | 2 | 3
export type Filter = 'all' | 'matched' | 'pending'

export function getOffer(stage: Stage) {
  // Ранние снимки скрывают предложение, но сохраняют исходный запрос.
  const items = order.items.map((item) =>
    stage === 0 || (stage === 1 && item.id > 7)
      ? {
          ...item,
          supplierName: null,
          supplierSku: null,
          unitPriceKopecks: null,
          lineTotalKopecks: null,
          shippingEta: null,
          status: 'pending',
        }
      : item,
  )
  const matched = items.filter((item) => item.status === 'matched')
  const total = matched.reduce((sum, item) => {
    if (item.unitPriceKopecks === null) throw new Error('Нет цены в предложении')
    return sum + item.unitPriceKopecks * item.quantity
  }, 0)
  return {
    items,
    count: matched.length,
    pending: items.length - matched.length,
    total: matched.length ? total : null,
    hasInvoice: stage >= 2,
  }
}

export type Offer = ReturnType<typeof getOffer>

export function filterItems(items: Item[], filter: Filter, query: string) {
  const term = query.trim().toLowerCase()
  return items.filter(
    (item) =>
      (filter === 'all' || item.status === filter) &&
      [item.clientName, item.supplierName, item.supplierSku].some((name) =>
        name?.toLowerCase().includes(term),
      ),
  )
}

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: order.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})
export const money = (kopecks: number) => rubles.format(kopecks / 100)
