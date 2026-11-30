import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/** Renders children inside a shadow root so the admin panel's own CSS never clashes with the site's CSS. */
export default function ShadowHost({ css, children }) {
  const ref = useRef(null)
  const [root, setRoot] = useState(null)
  useEffect(() => {
    const el = ref.current
    setRoot(el.shadowRoot || el.attachShadow({ mode: 'open' }))
  }, [])
  return (
    <div id="admhost" ref={ref}>
      {root && createPortal(<><style>{css}</style>{children}</>, root)}
    </div>
  )
}
