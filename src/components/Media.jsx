import { useState } from 'react'

/** Game cover: image or looping video, with gradient + initials as the fallback. */
export default function Media({ g, full = false }) {
  const [bad, setBad] = useState(null)
  const s = g.src
  if (s && /\.mp4$/i.test(s)) return <video src={s} autoPlay muted loop playsInline />
  if (s && bad !== s) return <img src={s} alt="" style={{ objectPosition: g.f || '50% 50%' }} onError={() => setBad(s)} />
  return full ? null : <span>{g.n.slice(0, 2).toUpperCase()}</span>
}
