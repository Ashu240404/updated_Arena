// The Arena "A" mark: a triangle whose lower edges form the letter A (filled with the shared gold gradients).
const PATH = 'M12 1.5 23 22.5h-5.2L12 11.2 6.2 22.5H1z'

/** Hidden SVG that defines the gold gradients used by every <GoldenA/> and the About art. */
export function GoldDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="goldG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6c4" />
          <stop offset=".3" stopColor="#f7d96e" />
          <stop offset=".65" stopColor="#c9951a" />
          <stop offset="1" stopColor="#ffe9a3" />
        </linearGradient>
        <linearGradient id="goldShine" gradientUnits="userSpaceOnUse" x1="-6" y1="0" x2="4" y2="24">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
          <animateTransform attributeName="gradientTransform" type="translate" values="-8 0;30 0" dur="3.2s" repeatCount="indefinite" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export default function GoldenA({ className = '' }) {
  return (
    <svg className={`gA ${className}`} viewBox="1 1.5 22 21" aria-hidden="true">
      <path d={PATH} fill="url(#goldG)" />
      <path d={PATH} fill="url(#goldShine)" />
    </svg>
  )
}

export function LogoMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={PATH} />
    </svg>
  )
}
