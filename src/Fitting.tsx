// Миниатюра показывает тип изделия. Точные размеры указаны в названии.
function kindOf(name: string) {
  if (name.startsWith('Отвод')) return name.includes('45°') ? 'bend45' : 'bend87'
  if (name.startsWith('Муфта')) return 'coupling'
  if (name.startsWith('Заглушка')) return 'cap'
  if (name.startsWith('Клапан')) return 'valve'
  if (name.startsWith('Тройник')) return 'tee'
  return 'pipe'
}

export function Fitting({ id, name }: { id: number; name: string }) {
  const kind = kindOf(name)
  const path = `tube-${id}`
  const body = `url(#${path})`
  const socket = (x: number, y: number, angle = 0, scale = 1) => (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path fill={body} d="M0-11h11l4 2v18l-4 2H0z" />
      <path
        fill="none"
        stroke="#803619"
        strokeWidth=".7"
        d="M3-11a5 11 0 0 1 0 22m7-22a5 11 0 0 1 0 22"
      />
      <ellipse rx="6" ry="11" fill="#f58f48" />
      <ellipse rx="5" ry="9.6" fill="#71301d" />
      <path d="M-2-9Q4-3 1 9C7 5 6-8-2-9" fill="#a14720" />
    </g>
  )
  const wide = name.includes('DN160')
  return (
    <svg className="part" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={path} x1="0" y1="0" x2="0" y2="1">
          {['#ad491d', '#ffb374', '#ea7736', '#b84f21', '#89371c'].map((color, i) => (
            <stop key={color} offset={i / 4} stopColor={color} />
          ))}
        </linearGradient>
      </defs>
      {kind === 'bend45' ? (
        <g transform="translate(32 32) rotate(-12)">
          <path d="M-19 7H-1Q6 7 10 3L21-8" fill="none" stroke={body} strokeWidth="18" />
          {socket(19, -7, 135)}
          {socket(-20, 7)}
        </g>
      ) : kind === 'bend87' ? (
        <g transform="translate(32 32) rotate(15)">
          <path d="M-19 12H0Q11 12 11 1L12-16" fill="none" stroke={body} strokeWidth="18" />
          {socket(12, -16, 93)}
          {socket(-18, 12)}
        </g>
      ) : (
        <g transform={`translate(32 32) rotate(-31) scale(1 ${wide ? 1.17 : 1})`}>
          {kind === 'cap' ? (
            <>
              <path fill={body} d="M-7-15H0V-10H10a5 10 0 0 1 0 20H0v5H-7Z" />
              <ellipse cx="-7" rx="9" ry="15" fill="#ee843d" stroke="#b85623" />
              <ellipse cx="-7" rx="6.5" ry="12" fill="#d76a2d" stroke="#ffaf73" />
            </>
          ) : (
            <>
              <path
                fill={body}
                d={
                  kind === 'coupling'
                    ? 'M-14-10H14a5 10 0 0 1 0 20h-28Z'
                    : 'M-21-9H21a5 9 0 0 1 0 18h-42Z'
                }
              />
              {kind === 'coupling' && (
                <path d="M1-10a5 10 0 0 1 0 20m3-20a5 10 0 0 1 0 20" stroke="#8e421c" fill="none" />
              )}
              {kind === 'tee' && (
                <>
                  <path d="M-5-1L12-18" stroke="#d96d31" strokeWidth={wide ? 13 : 17} />
                  {socket(12, -18, 135, wide ? 0.74 : 0.94)}
                </>
              )}
              {kind === 'valve' && (
                <>
                  <rect
                    x="-12"
                    y="-15"
                    rx="4"
                    width="27"
                    height="28"
                    fill={body}
                    stroke="#984622"
                  />
                  <path d="M-13-15H15" stroke="#633621" strokeWidth="5" />
                  <path d="M-6-18H7" stroke="#dd6632" strokeWidth="4" />
                  <circle cx="-9" cy="-15" r="1.3" fill="#f7ba85" />
                  <circle cx="11" cy="-15" r="1.3" fill="#f7ba85" />
                </>
              )}
              {socket(kind === 'coupling' ? -14 : -21, 0)}
            </>
          )}
        </g>
      )}
    </svg>
  )
}
