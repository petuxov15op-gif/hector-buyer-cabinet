import data from './order.json' with { type: 'json' }

export const order = data
export type Item = (typeof data.items)[number]
export type Filter = 'all' | 'matched' | 'pending'

// Снимок раннего подбора привязан к выбранным строкам учебной заявки.
const earlySelection = new Set([1, 2, 3, 4, 5, 6, 7])
export const stages = [
  {
    id: 'received',
    label: 'Заявка принята',
    short: 'Приём',
    description: 'Получили список покупателя',
  },
  {
    id: 'matching',
    label: 'Подбор товаров',
    short: 'Подбор',
    description: 'Часть цен уже известна',
  },
  {
    id: 'review',
    label: 'Согласование',
    short: 'Проверка',
    description: 'Исходная заявка и учебный счёт',
  },
  {
    id: 'accepted',
    label: 'Согласовано',
    short: 'Согласовано',
    description: 'Покупатель принял предложенные товары',
  },
] as const
export type Stage = (typeof stages)[number]['id']

type PricedItem = Item & { unitPriceKopecks: number }
function isPriced(item: Item): item is PricedItem {
  if (item.status !== 'matched') return false
  if (item.unitPriceKopecks === null) throw new Error('Нет цены в предложении')
  return true
}

export function getOffer(stage: Stage, source: readonly Item[] = order.items) {
  const items = source.map((item) =>
    stage === 'received' || (stage === 'matching' && !earlySelection.has(item.id))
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
  const matched = items.filter(isPriced)
  const total = matched.reduce((sum, item) => sum + item.unitPriceKopecks * item.quantity, 0)
  return {
    stage,
    items,
    matched,
    count: matched.length,
    pending: items.length - matched.length,
    total: matched.length ? total : null,
    hasInvoice: stage === 'review' || stage === 'accepted',
  }
}

export type Offer = ReturnType<typeof getOffer>

function normalize(value: string) {
  return value.toLowerCase().replace(/[\s\u2010-\u2015-]+/gu, '')
}

export function filterItems(items: readonly Item[], filter: Filter, query: string) {
  const term = normalize(query)
  return items.filter(
    (item) =>
      (filter === 'all' || item.status === filter) &&
      [item.clientName, item.supplierName, item.supplierSku].some(
        (name) => name && normalize(name).includes(term),
      ),
  )
}

export function keepUnits(name: string) {
  return name.replace(/(\d) (мм|м|шт\.)(?=,|\s|$)/g, '$1\u00a0$2')
}

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: order.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})
export const money = (kopecks: number) => rubles.format(kopecks / 100)
