import { THEMES } from '../../data/games'

export function ThemeCards({ value, onChange, id }) {
  return (
    <div className="tcards" id={id}>
      {THEMES.map((t, i) => (
        <button key={t[0]} type="button" className={'tcard' + (i === value ? ' on' : '')} style={{ '--c1': t[1], '--c2': t[2] }} onClick={() => onChange(i)}>
          <i /><b>{t[0]}</b>
        </button>
      ))}
    </div>
  )
}

export const Tiles = ({ items, id, className = 'stats' }) => (
  <div className={className} id={id}>
    {items.map((s) => <div className="stat glass" key={s[0]}><b>{s[1]}</b><span>{s[0]}</span></div>)}
  </div>
)

export const Msg = ({ m }) => <div className={'msg' + (m && m.ok ? ' ok' : '')}>{m ? m.text : ''}</div>
