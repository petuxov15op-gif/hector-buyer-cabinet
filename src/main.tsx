import { createRoot } from 'react-dom/client'
import { useLayoutEffect, useRef, useState } from 'react'
import '@fontsource-variable/golos-text'
import '@fontsource-variable/manrope'
import './style.css'
import { order, stages, getOffer, type Stage } from './order.ts'
import { Icon } from './Icon'
import { Review } from './Review'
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

type Panel = 'buyer' | 'demo' | 'confirm'

function App() {
  const [stage, setStage] = useState<Stage>('review')
  const [panel, setPanel] = useState<Panel | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const offer = getOffer(stage)

  useLayoutEffect(() => {
    const modal = dialog.current
    if (!panel || !modal) return
    modal.showModal()
    return () => modal.close()
  }, [panel])

  useLayoutEffect(() => {
    if (stage === 'accepted') {
      heading.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [stage])

  const close = () => {
    // Возвращаем фокус на вызвавшую кнопку до размонтирования диалога.
    dialog.current?.close()
    setPanel(null)
  }
  const select = (next: Stage) => {
    close()
    setStage(next)
  }
  const review = () => setPanel('confirm')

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
          <button className="buyer" onClick={() => setPanel('buyer')} aria-haspopup="dialog">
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
          <button className="demo" onClick={() => setPanel('demo')} aria-haspopup="dialog">
            <Icon name="settings" />
            <span>
              Демо<span className="long">-режим</span>
            </span>
            <Icon name="down" size={16} />
          </button>
        </div>
        <Summary offer={offer} headingRef={heading} onConfirm={review} />
        <Products key={stage} offer={offer} onConfirm={review} />
      </main>
      {panel && (
        <dialog
          ref={dialog}
          aria-labelledby="dialog-title"
          className={panel === 'confirm' ? 'confirmation' : undefined}
          onCancel={close}
          onClick={(event) => {
            if (event.target === event.currentTarget) close()
          }}
        >
          <div className="modal">
            <button className="close" aria-label="Закрыть" onClick={close}>
              <Icon name="close" />
            </button>
            {panel === 'buyer' && (
              <>
                <h2 id="dialog-title">Покупатель и плательщик</h2>
                <Buyer />
              </>
            )}
            {panel === 'demo' && (
              <>
                <h2 id="dialog-title">Демо-режим</h2>
                <p>
                  Выберите этап предложения. Обновите страницу, чтобы вернуться к исходной заявке.
                </p>
                {stages.map(({ id, label, description }) => (
                  <button
                    key={id}
                    className="option"
                    aria-pressed={stage === id}
                    onClick={() => select(id)}
                  >
                    <span>
                      <strong>{label}</strong>
                      <small>{description}</small>
                    </span>
                    {stage === id && <Icon name="check" />}
                  </button>
                ))}
              </>
            )}
            {panel === 'confirm' && (
              <Review offer={offer} onCancel={close} onAccept={() => select('accepted')} />
            )}
          </div>
        </dialog>
      )}
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
