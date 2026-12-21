import { createRoot } from 'react-dom/client'
import { useRef, useState } from 'react'
import '@fontsource-variable/golos-text'
import '@fontsource-variable/manrope'
import './style.css'
import { order, stages, getOffer, money, type Stage } from './order.ts'
import { Icon } from './Icon'
import { Summary } from './Summary'
import { Products } from './Products'

function CopyNumber() {
  const [result, setResult] = useState('')
  const timeout = useRef<number>(0)
  async function copy() {
    try {
      await navigator.clipboard.writeText(order.number)
      setResult('Номер скопирован')
    } catch {
      setResult('Скопируйте вручную — ' + order.number)
    }
    clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => setResult(''), 2400)
  }
  return (
    <button
      className="copy"
      aria-label="Скопировать номер заявки"
      title="Скопировать номер заявки"
      onClick={copy}
    >
      <Icon name="copy" size={20} />
      <span role="status">{result}</span>
    </button>
  )
}

function Buyer() {
  const { name, inn, kpp, address, email, note } = order.payer
  return (
    <>
      <dl>
        {Object.entries({
          Организация: name,
          ИНН: inn,
          КПП: kpp,
          Адрес: address,
          'Эл. почта': email,
        }).map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>{note}</p>
    </>
  )
}

const demoDescriptions = [
  'Получили список из 10 позиций',
  'Есть цены для первых 7 позиций',
  'Исходные данные · 9 из 10 позиций и счёт',
  'Покупатель принял 9 позиций в демо',
]

function App() {
  const [stage, setStage] = useState<Stage>(2)
  const [panel, setPanel] = useState<'buyer' | 'demo' | 'confirm'>('buyer')
  const dialog = useRef<HTMLDialogElement>(null)
  const offer = getOffer(stage)
  const open = (name: typeof panel) => {
    setPanel(name)
    dialog.current?.showModal()
  }
  const select = (next: Stage) => {
    setStage(next)
    dialog.current?.close()
  }
  const title = {
    buyer: 'Покупатель и плательщик',
    demo: 'Демо-режим',
    confirm: 'Согласовать предложение?',
  }[panel]
  return (
    <>
      <a href="#products" className="skip">
        К составу заявки
      </a>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <img src="./mark.svg" alt="" width="36" height="36" />
            Гектор
          </div>
          <span className="subtitle">Кабинет покупателя</span>
          <button className="buyer" onClick={() => open('buyer')} aria-haspopup="dialog">
            <span className="building">
              <Icon name="building" size={20} />
            </span>
            <span>
              <strong>{order.payer.name}</strong>
              <span>Реквизиты</span>
            </span>
            <Icon name="down" size={16} />
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="heading">
          <h1>Заявка № {order.number}</h1>
          <CopyNumber />
          <button className="demo" onClick={() => open('demo')} aria-haspopup="dialog">
            <Icon name="settings" />
            <span>
              Демо<span className="long">-режим</span>
            </span>
            <Icon name="down" size={16} />
          </button>
        </div>
        <Summary offer={offer} stage={stage} onConfirm={() => open('confirm')} />
        <Products key={stage} offer={offer} />
      </main>
      <dialog
        ref={dialog}
        aria-labelledby="dialog-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close()
        }}
      >
        <div className="modal">
          <button className="close" aria-label="Закрыть" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
          <h2 id="dialog-title">{title}</h2>
          {panel === 'buyer' && <Buyer />}
          {panel === 'demo' && (
            <>
              <p>
                Выберите этап, чтобы посмотреть заявку глазами покупателя. После обновления страницы
                откроется исходное предложение.
              </p>
              {stages.map((label, i) => (
                <button
                  key={label}
                  className="option"
                  aria-pressed={stage === i}
                  onClick={() => select(i as Stage)}
                >
                  <span>
                    <strong>{label}</strong>
                    <small>{demoDescriptions[i]}</small>
                  </span>
                  {i === stage && <Icon name="check" />}
                </button>
              ))}
            </>
          )}
          {panel === 'confirm' && (
            <>
              <p>
                Вы согласуете {offer.count} позиций на{' '}
                <strong>{offer.total !== null && money(offer.total)}</strong>. Тройник DN160/110
                останется в подборе.
              </p>
              <ul className="review" tabIndex={0} aria-label="Согласуемые товары">
                {offer.items.map(
                  (item) =>
                    item.unitPriceKopecks !== null && (
                      <li key={item.id}>
                        <span>
                          {item.supplierName}
                          <small>
                            {item.quantity} {item.unit} × {money(item.unitPriceKopecks)}
                          </small>
                        </span>
                        <strong>{money(item.quantity * item.unitPriceKopecks)}</strong>
                      </li>
                    ),
                )}
              </ul>
              <p>
                Это демонстрация. Подтверждение изменит только эту страницу. Данные никуда не
                отправятся, деньги не спишутся.
              </p>
              <div className="actions">
                <button className="primary" onClick={() => select(3)}>
                  Подтвердить в демо
                </button>
                <button className="cancel" onClick={() => dialog.current?.close()}>
                  Отмена
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
