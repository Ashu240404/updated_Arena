import { AD, useStore } from '../../data/store'

/** Scrolling activity strip in the home footer: latest joins + a few static messages. */
export default function Ticker() {
  useStore()
  const L = AD.regs().slice().sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 8)
    .map((x) => `${x.user} joined ${x.game} (${x.mode})`)
    .concat(['Welcome to Arena: your first tournament is one click away', 'New games are added by the admin all the time', 'Solo, Duo and Squad tournaments every week'])
  const spans = L.map((s, i) => <span key={i}>{s}</span>)
  return (
    <div className="tk">
      <div className="tk-in" id="tk">{spans}{L.map((s, i) => <span key={'b' + i}>{s}</span>)}</div>
    </div>
  )
}
