import { useRef, useState } from 'react'
import { money, keepUnits, filterItems, type Offer, type Filter, type Item } from './order.ts'
import { Icon } from './Icon'
import { Fitting } from './Fitting'

function ProductRow({ item }: { item: Item }) {
  const matched = item.status === 'matched'
  return (
    <tr className={matched ? '' : 'pending'}>
      <td className="index">{item.id}</td>
      <td className="request">
        <div>
          <Fitting id={item.id} name={item.clientName} />
          <div>
            <span className="mobile">№{item.id} · Ваша заявка</span>
            {keepUnits(item.clientName)}
          </div>
        </div>
      </td>
      <td className="supplier">
        {matched ? (
          <>
            <span className="mobile">Предложение поставщика</span>
            {item.supplierName && keepUnits(item.supplierName)}
            <small>{item.supplierSku}</small>
          </>
        ) : (
          <span className="tag">
            <Icon name="clock" size={15} />
            Ожидает подбора
          </span>
        )}
      </td>
      <td className="qty">
        <span className="mobile">Количество</span>
        {item.quantity} {item.unit}
      </td>
      {matched && item.unitPriceKopecks !== null ? (
        <>
          <td className="price">
            <span className="mobile">Цена за шт.</span>
            {money(item.unitPriceKopecks)}
          </td>
          <td className="sum">
            <span className="mobile">Сумма</span>
            {money(item.quantity * item.unitPriceKopecks)}
          </td>
          <td className="eta">
            <span className="mobile">Отгрузка</span>
            {item.shippingEta ? (
              <span>
                {item.shippingEta.split(' после')[0].replace('-', '–')} <small>после оплаты</small>
              </span>
            ) : (
              'Срок уточняется'
            )}
          </td>
        </>
      ) : (
        <td className="unknown" colSpan={3}>
          Цена и срок отгрузки появятся после подбора
        </td>
      )}
    </tr>
  )
}

type ProductProps = { offer: Offer; onConfirm: () => void }

function OrderTotal({ offer, onConfirm }: ProductProps) {
  const { total, pending, count, stage } = offer
  if (total === null) return null
  return (
    <div className="order-total">
      <div>
        <div className="subtotal">
          {stage === 'accepted' ? 'Согласовано · ' : 'Итого за '}
          {count} позиций
          <strong>{money(total)}</strong>
        </div>
        <small>{pending === 1 ? '1 позиция ожидает подбора' : 'В подборе — ' + pending}</small>
      </div>
      {stage === 'review' ? (
        <button className="primary" onClick={onConfirm} aria-haspopup="dialog">
          Проверить и согласовать <Icon name="arrow" size={17} />
        </button>
      ) : (
        <a href="#root">К началу заявки ↑</a>
      )}
    </div>
  )
}

export function Products({ offer, onConfirm }: ProductProps) {
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const rows = filterItems(offer.items, filter, query)
  const filters = [
    ['all', 'Все', offer.items.length],
    ['matched', 'Подобраны', offer.count],
    ['pending', 'В подборе', offer.pending],
  ] as const
  return (
    <section id="products" aria-labelledby="items-title">
      <div className="tools">
        <h2 id="items-title">Состав заявки</h2>
        <div className="filters" role="group" aria-label="Фильтр по подбору">
          {filters.map(([key, label, count]) => (
            <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {label} <span>{count}</span>
            </button>
          ))}
        </div>
        <label className="search">
          <Icon name="search" size={20} />
          <input
            ref={search}
            type="search"
            placeholder="Название или артикул"
            aria-label="Поиск по названию или артикулу"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      <div className={query.trim() ? 'result-count' : 'sr'} role="status">
        Показано позиций — {rows.length}
      </div>
      <div className="sheet">
        <table aria-label="Сравнение заявки и предложения">
          <thead>
            <tr>
              <th className="index">№</th>
              <th className="request">Ваша заявка</th>
              <th className="supplier">Предложение поставщика</th>
              <th className="qty">Кол-во</th>
              <th className="price">Цена за шт.</th>
              <th className="sum">Сумма</th>
              <th className="eta">Отгрузка</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <ProductRow key={item.id} item={item} />
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <div className="empty">
            <strong>Нет подходящих позиций</strong>
            <button
              onClick={() => {
                setFilter('all')
                setQuery('')
                search.current?.focus()
              }}
            >
              Сбросить фильтры
            </button>
          </div>
        )}
      </div>
      <OrderTotal offer={offer} onConfirm={onConfirm} />
    </section>
  )
}
