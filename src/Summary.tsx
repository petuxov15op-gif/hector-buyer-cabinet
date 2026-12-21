import type { Ref } from 'react'
import { order, stages, money, type Offer } from './order.ts'
import { Icon } from './Icon'
import drawing from './pipes.svg'

function Progress({ offer }: { offer: Offer }) {
  const active = stages.findIndex((step) => step.id === offer.stage)
  return (
    <div className="timeline">
      <div className="timeline-title" id="timeline-title">
        Этапы предложения
      </div>
      <ol className="steps" aria-labelledby="timeline-title">
        {stages.map(({ id, label, short }, i) => (
          <li
            key={id}
            className={i < active ? 'done' : i === active ? 'current' : ''}
            aria-current={i === active ? 'step' : undefined}
          >
            <span className="node">
              {i < active || offer.stage === 'accepted' ? <Icon name="check" size={15} /> : i + 1}
            </span>
            {i < active && <span className="sr">Завершено. </span>}
            <span className="full-label">{label}</span>
            <span className="short-label">{short}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Bill({ offer }: { offer: Offer }) {
  const { total, count, hasInvoice } = offer
  return (
    <section className="bill" aria-label="Итог и счёт">
      <div className="estimate">
        <h2>Предварительный итог</h2>
        <div className="amount">
          {total === null ? (
            <strong className="missing">Ждём цены</strong>
          ) : (
            <>
              <strong className="total">{money(total)}</strong> за {count} позиций
            </>
          )}
        </div>
        <p>
          {hasInvoice
            ? 'Тройник DN160/110 пока без цены. После подбора сумма может измениться.'
            : 'Учитываем только позиции с известной ценой. Остальные добавим после подбора.'}
        </p>
      </div>
      {hasInvoice ? (
        <div className="invoice">
          <div className="bill-head">
            <span>Счёт № {order.invoice.number}</span>
            <span className="payment">
              {order.paymentStatus === 'unpaid' ? 'Не оплачен' : 'Оплачен'}
            </span>
          </div>
          <a
            className="primary"
            href={import.meta.env.BASE_URL + order.invoice.url.slice(1)}
            download={order.invoice.filename}
          >
            <Icon name="download" size={20} /> Скачать счёт <span>PDF</span>
          </a>
          <small>Учебный счёт. Не предназначен для оплаты.</small>
        </div>
      ) : (
        <div className="waiting">
          <Icon name="clock" />
          Счёт появится на этапе согласования
        </div>
      )}
    </section>
  )
}

const details = {
  received:
    'Проверим список и начнём искать товары у поставщиков. Пока от вас ничего не требуется.',
  matching:
    'Уточняем цены и сроки отгрузки. Когда предложение будет готово, вы сможете его проверить.',
  review: 'Проверьте товары и цены. Тройник DN160/110 согласуем отдельно.',
  accepted:
    'Тройник DN160/110 ещё подбираем. Когда появится предложение, вы сможете проверить его отдельно. Пока от вас ничего не требуется.',
}

export function Summary({
  offer,
  headingRef,
  onConfirm,
}: {
  offer: Offer
  headingRef: Ref<HTMLHeadingElement>
  onConfirm: () => void
}) {
  const { stage, items, count } = offer
  const heading = {
    received: 'Заявка принята',
    matching: 'Подбираем товары',
    review: 'Предложение готово',
    accepted: `Согласованы ${count} из ${items.length} позиций`,
  }[stage]
  return (
    <section className="summary" aria-label="Обработка заявки" aria-live="polite">
      <div className="progress">
        <img className="drawing" src={drawing} alt="" />
        <div className="status" key={stage}>
          <div className="indicator">
            {stage === 'accepted'
              ? 'Подбор продолжается'
              : `Подобрано ${count} из ${items.length} позиций`}
          </div>
          <h2 tabIndex={-1} ref={headingRef}>
            {heading}
          </h2>
          <p>{details[stage]}</p>
          {stage === 'review' && (
            <button className="agree" onClick={onConfirm} aria-haspopup="dialog">
              Согласовать {count} позиций <Icon name="arrow" size={17} />
            </button>
          )}
        </div>
        <Progress offer={offer} />
      </div>
      <Bill offer={offer} />
    </section>
  )
}
