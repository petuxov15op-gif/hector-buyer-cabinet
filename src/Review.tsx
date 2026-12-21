import { keepUnits, money, type Offer } from './order.ts'

export function Review({
  offer,
  onCancel,
  onAccept,
}: {
  offer: Offer
  onCancel: () => void
  onAccept: () => void
}) {
  return (
    <>
      <div className="review-head">
        <h2 id="dialog-title">Проверка предложения</h2>
        <p>Сверьте {offer.count} позиций. Тройник DN160/110 останется в подборе.</p>
      </div>
      <ol className="review" tabIndex={0} aria-label="Согласуемые товары">
        {offer.matched.map((item) => (
          <li key={item.id}>
            <span className="line-number">№{item.id}</span>
            <div>
              {keepUnits(item.supplierName ?? item.clientName)}
              <small>
                {item.quantity} {item.unit} × {money(item.unitPriceKopecks)}
              </small>
            </div>
            <strong>{money(item.quantity * item.unitPriceKopecks)}</strong>
          </li>
        ))}
      </ol>
      <div className="review-foot">
        <div>
          Итого за {offer.count} позиций{' '}
          <strong>{offer.total !== null && money(offer.total)}</strong>
        </div>
        <p>Демо без отправки данных и оплаты.</p>
        <div className="actions">
          <button className="cancel" onClick={onCancel}>
            Отмена
          </button>
          <button className="primary" onClick={onAccept}>
            Подтвердить в демо
          </button>
        </div>
      </div>
    </>
  )
}
