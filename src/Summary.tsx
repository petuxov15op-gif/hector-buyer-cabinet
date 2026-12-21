import { order, stages, money, type Offer, type Stage } from './order.ts'
import { Icon } from './Icon'
import drawing from './pipes.svg'

const details = [
  'Проверим список и начнём искать товары у поставщиков. Пока от вас ничего не требуется.',
  'Уточняем цены и сроки отгрузки. Когда предложение будет готово, вы сможете его проверить.',
  'Проверьте товары и цены. Последнюю позицию согласуем отдельно.',
  'Продолжаем подбор тройника DN160/110. Следующий шаг — проверить его, когда появится предложение.',
]

export function Summary({
  stage,
  offer,
  onConfirm,
}: {
  stage: Stage
  offer: Offer
  onConfirm: () => void
}) {
  const { items, count, total, hasInvoice } = offer
  const heading = [
    'Заявка принята',
    'Подбираем товары',
    'Предложение готово',
    'Предложение согласовано',
  ][stage]
  return (
    <section className="summary" aria-label="Обработка заявки" aria-live="polite">
      <div className="progress">
        <img className="drawing" src={drawing} alt="" />
        <div className="status" key={stage}>
          <div className="indicator">
            {stage === 3 ? 'Согласовано' : 'Подобрано'} {count} из {items.length} позиций
          </div>
          <h2>{heading}</h2>
          <p>{details[stage]}</p>
          {stage === 2 && (
            <button className="agree" onClick={onConfirm} aria-haspopup="dialog">
              Согласовать {count} позиций <Icon name="arrow" size={17} />
            </button>
          )}
        </div>
        <ol className="steps" aria-label="Этапы обработки">
          {stages.map((label, i) => (
            <li
              key={label}
              className={i < stage ? 'done' : i === stage ? 'current' : ''}
              aria-current={i === stage ? 'step' : undefined}
            >
              <span className="node">
                {i < stage || stage === 3 ? <Icon name="check" size={15} /> : i + 1}
              </span>
              {i < stage && <span className="sr">Завершено. </span>}
              <span className="full-label">{label}</span>
              <span className="short-label">
                {['Приём', 'Подбор', 'Проверка', 'Согласовано'][i]}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <section className="bill" aria-label="Итог и счёт">
        <div className="bill-head">
          <h2>Предварительный итог</h2>
          {hasInvoice && (
            <span className="payment">
              Счёт {order.paymentStatus === 'unpaid' ? 'не оплачен' : 'оплачен'}
            </span>
          )}
        </div>
        <strong className={total === null ? 'missing' : 'total'}>
          {total === null ? 'Ждём цены' : money(total)}
        </strong>
        <p>
          {hasInvoice
            ? 'Тройник DN160/110 пока без цены. После подбора сумма может измениться.'
            : 'Учитываем только позиции с известной ценой. Остальные добавим после подбора.'}
        </p>
        {hasInvoice ? (
          <>
            <a
              className="primary"
              href={import.meta.env.BASE_URL + order.invoice.url.slice(1)}
              download={order.invoice.filename}
              title={'Счёт №' + order.invoice.number}
            >
              <Icon name="download" size={20} /> Скачать счёт <span>PDF</span>
            </a>
            <small>Учебный счёт. Не предназначен для оплаты.</small>
          </>
        ) : (
          <div className="waiting">
            <Icon name="clock" /> Счёт появится на этапе согласования
          </div>
        )}
      </section>
    </section>
  )
}
