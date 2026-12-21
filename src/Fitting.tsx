// Условные иллюстрации типов изделий. Геометрия не задаёт спецификацию.
export function Fitting({ id }: { id: number }) {
  const path = `tube-${id}`
  const body = `url(#${path})`
  const socket = (x: number, y: number, rotation: number) => (
    <g transform={`translate(${x} ${y}) rotate(${rotation})`}>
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
  return (
    <svg className="part" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={path} x1="0" y1="0" x2="0" y2="1">
          {['#bd5223', '#ffac6b', '#e97634', '#b84f21', '#89371c'].map((color, i) => (
            <stop key={color} offset={i / 4} stopColor={color} />
          ))}
        </linearGradient>
      </defs>
      <g transform={`translate(32 32) rotate(-32) scale(${id === 8 ? '1 1.25' : '1'})`}>
        {id === 3 || id === 4 ? (
          <>
            <path d="M-18 6h15q11 0 11-12v-6" fill="none" stroke={body} strokeWidth="18" />
            {socket(-18, 6, 0)}
            {socket(8, -14, 90)}
          </>
        ) : (
          <>
            <path
              fill={body}
              d={
                id === 6 || id === 7
                  ? 'M-12-9H12a5 9 0 0 1 0 18h-24Z'
                  : 'M-21-9H21a5 9 0 0 1 0 18h-42Z'
              }
            />
            {(id === 5 || id === 10) && socket(-8, -17, 58)}
            {id === 9 && (
              <rect x="-13" y="-16" rx="4" width="27" height="28" fill={body} stroke="#984622" />
            )}
            {socket(id === 6 || id === 7 ? -12 : -21, 0, 0)}
            {id === 7 && <ellipse cx="-12" rx="5" ry="10" fill={body} />}
          </>
        )}
      </g>
    </svg>
  )
}
